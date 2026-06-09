import '@tensorflow/tfjs';
import * as bodyPix from '@tensorflow-models/body-pix';
import type { MatteConfig, MatteWorkerMessage, MatteWorkerResponse } from '@/types';
import {
  segmentationToMask,
  processMattePipeline,
  applyMaskToImage,
} from '@/utils/matteProcessor';

let model: bodyPix.BodyPix | null = null;
let isCancelled = false;

async function loadModel(): Promise<bodyPix.BodyPix> {
  if (model) return model;

  postMessage({ type: 'progress', progress: 5 } as MatteWorkerResponse);

  const netConfig = {
    architecture: 'MobileNetV1' as const,
    outputStride: 16 as const,
    multiplier: 0.75 as const,
    quantBytes: 2 as const,
  };

  model = await bodyPix.load(netConfig);
  postMessage({ type: 'progress', progress: 30 } as MatteWorkerResponse);
  return model;
}

function imageDataToHTMLImageElement(imageData: ImageData): HTMLImageElement {
  const canvas = new OffscreenCanvas(imageData.width, imageData.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');
  ctx.putImageData(imageData, 0, 0);
  return canvas as unknown as HTMLImageElement;
}

async function processSingleFrame(
  imageData: ImageData,
  config: MatteConfig,
  net: bodyPix.BodyPix
): Promise<ImageData> {
  const segmentationConfig = {
    flipHorizontal: false,
    internalResolution: 'medium' as const,
    segmentationThreshold: 0.4,
  };

  const input = imageDataToHTMLImageElement(imageData);
  const segmentation = await net.segmentPerson(input, segmentationConfig);

  postMessage({ type: 'progress', progress: 60 } as MatteWorkerResponse);

  if (isCancelled) throw new Error('Cancelled');

  let mask = segmentationToMask(
    segmentation.data,
    imageData.width,
    imageData.height
  );

  mask = processMattePipeline(mask, imageData, config);

  postMessage({ type: 'progress', progress: 85 } as MatteWorkerResponse);

  if (isCancelled) throw new Error('Cancelled');

  const result = applyMaskToImage(imageData, mask);

  postMessage({ type: 'progress', progress: 95 } as MatteWorkerResponse);

  return result;
}

async function handleProcess(
  imageData: ImageData,
  config: MatteConfig,
  requestId: string
) {
  try {
    isCancelled = false;
    const net = await loadModel();

    if (isCancelled) {
      postMessage({ type: 'canceled', requestId } as MatteWorkerResponse);
      return;
    }

    const result = await processSingleFrame(imageData, config, net);

    postMessage({
      type: 'result',
      imageData: result,
      requestId,
      progress: 100,
    } as MatteWorkerResponse);
  } catch (error) {
    if ((error as Error).message === 'Cancelled') {
      postMessage({ type: 'canceled', requestId } as MatteWorkerResponse);
    } else {
      postMessage({
        type: 'error',
        error: (error as Error).message,
        requestId,
      } as MatteWorkerResponse);
    }
  }
}

self.addEventListener('message', async (e: MessageEvent<MatteWorkerMessage>) => {
  const { type, imageData, config, requestId } = e.data;

  switch (type) {
    case 'load':
      try {
        await loadModel();
        postMessage({ type: 'loaded', progress: 100 } as MatteWorkerResponse);
      } catch (error) {
        postMessage({
          type: 'error',
          error: (error as Error).message,
        } as MatteWorkerResponse);
      }
      break;

    case 'process':
      if (!imageData || !config || !requestId) {
        postMessage({
          type: 'error',
          error: 'Missing required parameters',
          requestId,
        } as MatteWorkerResponse);
        return;
      }
      handleProcess(imageData, config, requestId);
      break;

    case 'cancel':
      isCancelled = true;
      break;
  }
});
