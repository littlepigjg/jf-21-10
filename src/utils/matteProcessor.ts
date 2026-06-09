import type { MatteConfig } from '@/types';

export function applyFeathering(
  mask: Float32Array,
  width: number,
  height: number,
  featherRadius: number
): Float32Array {
  if (featherRadius <= 0) return mask;

  const result = new Float32Array(mask.length);
  const radius = Math.ceil(featherRadius);
  const kernelSize = radius * 2 + 1;
  const kernel = new Float32Array(kernelSize);
  const sigma = featherRadius / 2;

  for (let i = -radius; i <= radius; i++) {
    kernel[i + radius] = Math.exp(-(i * i) / (2 * sigma * sigma));
  }

  const kernelSum = kernel.reduce((a, b) => a + b, 0);
  for (let i = 0; i < kernelSize; i++) {
    kernel[i] /= kernelSum;
  }

  const temp = new Float32Array(mask.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = Math.max(0, Math.min(width - 1, x + k));
        sum += mask[y * width + xx] * kernel[k + radius];
      }
      temp[y * width + x] = sum;
    }
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = Math.max(0, Math.min(height - 1, y + k));
        sum += temp[yy * width + x] * kernel[k + radius];
      }
      result[y * width + x] = sum;
    }
  }

  return result;
}

export function applyHairDetail(
  mask: Float32Array,
  originalImage: ImageData,
  hairDetail: number
): Float32Array {
  if (hairDetail <= 0) return mask;

  const { width, height, data } = originalImage;
  const result = new Float32Array(mask.length);
  const intensity = hairDetail * 0.01;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const pixelIdx = idx * 4;

      const r = data[pixelIdx];
      const g = data[pixelIdx + 1];
      const b = data[pixelIdx + 2];

      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

      let gx = 0;
      let gy = 0;
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const xx = Math.max(0, Math.min(width - 1, x + kx));
          const yy = Math.max(0, Math.min(height - 1, y + ky));
          const nIdx = (yy * width + xx) * 4;
          const l = 0.299 * data[nIdx] + 0.587 * data[nIdx + 1] + 0.114 * data[nIdx + 2];
          gx += l * (kx === -1 ? -1 : kx === 1 ? 1 : 0) * (ky === 0 ? 2 : 1);
          gy += l * (ky === -1 ? -1 : ky === 1 ? 1 : 0) * (kx === 0 ? 2 : 1);
        }
      }

      const edge = Math.sqrt(gx * gx + gy * gy) / (255 * 8);
      const detailBoost = 1 + edge * intensity * 3;

      let adjusted = mask[idx] * detailBoost;
      if (luminance < 60 && mask[idx] > 0.3 && mask[idx] < 0.95) {
        adjusted = Math.min(1, adjusted + intensity * 0.15);
      }

      result[idx] = Math.max(0, Math.min(1, adjusted));
    }
  }

  return result;
}

export function applyThreshold(
  mask: Float32Array,
  threshold: number
): Float32Array {
  const result = new Float32Array(mask.length);
  const t = threshold / 100;
  const softRange = 0.15;

  for (let i = 0; i < mask.length; i++) {
    const val = mask[i];
    if (val < t - softRange) {
      result[i] = 0;
    } else if (val > t + softRange) {
      result[i] = val;
    } else {
      result[i] = ((val - (t - softRange)) / (softRange * 2)) * val;
    }
  }

  return result;
}

export function applySmoothing(
  mask: Float32Array,
  width: number,
  height: number,
  smoothing: number
): Float32Array {
  if (smoothing <= 0) return mask;

  const result = new Float32Array(mask.length);
  const iterations = Math.min(5, Math.ceil(smoothing / 20));
  let current = new Float32Array(mask);

  for (let iter = 0; iter < iterations; iter++) {
    const temp = new Float32Array(current.length);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        let sum = 0;
        let count = 0;

        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const xx = Math.max(0, Math.min(width - 1, x + kx));
            const yy = Math.max(0, Math.min(height - 1, y + ky));
            sum += current[yy * width + xx];
            count++;
          }
        }

        temp[idx] = sum / count;
      }
    }
    current = temp;
  }

  for (let i = 0; i < mask.length; i++) {
    result[i] = mask[i] * (1 - smoothing / 100) + current[i] * (smoothing / 100);
  }

  return result;
}

export function applyMaskToImage(
  imageData: ImageData,
  mask: Float32Array
): ImageData {
  const { width, height, data } = imageData;
  const result = new ImageData(width, height);
  const resultData = result.data;

  for (let i = 0; i < mask.length; i++) {
    const pixelIdx = i * 4;
    const alpha = mask[i];
    resultData[pixelIdx] = data[pixelIdx];
    resultData[pixelIdx + 1] = data[pixelIdx + 1];
    resultData[pixelIdx + 2] = data[pixelIdx + 2];
    resultData[pixelIdx + 3] = Math.round(data[pixelIdx + 3] * alpha);
  }

  return result;
}

export function processMattePipeline(
  mask: Float32Array,
  imageData: ImageData,
  config: MatteConfig
): Float32Array {
  let result = mask;
  const { width, height } = imageData;

  result = applyThreshold(result, config.threshold);
  result = applyHairDetail(result, imageData, config.hairDetail);
  result = applySmoothing(result, width, height, config.smoothing);
  result = applyFeathering(result, width, height, config.edgeFeathering);

  return result;
}

export function segmentationToMask(
  segmentation: Uint8Array | Int32Array | Float32Array,
  width: number,
  height: number
): Float32Array {
  const mask = new Float32Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    mask[i] = segmentation[i] > 0 ? 1 : 0;
  }
  return mask;
}
