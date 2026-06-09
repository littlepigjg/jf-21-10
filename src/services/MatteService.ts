import type { MatteConfig, MatteWorkerResponse } from '@/types';
import { generateId } from '@/utils/imageUtils';

type ProgressCallback = (progress: number) => void;
type ResultCallback = (imageData: ImageData) => void;
type ErrorCallback = (error: string) => void;

interface PendingRequest {
  onProgress?: ProgressCallback;
  onResult: ResultCallback;
  onError: ErrorCallback;
}

class MatteService {
  private worker: Worker | null = null;
  private pendingRequests = new Map<string, PendingRequest>();
  private isModelLoading = false;
  private modelLoaded = false;

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL('../workers/matteWorker.ts', import.meta.url),
        { type: 'module' }
      );
      this.worker.addEventListener('message', this.handleMessage.bind(this));
    }
    return this.worker;
  }

  private handleMessage(e: MessageEvent<MatteWorkerResponse>) {
    const { type, progress, imageData, error, requestId } = e.data;

    if (type === 'loaded') {
      this.isModelLoading = false;
      this.modelLoaded = true;
      return;
    }

    if (!requestId) return;

    const request = this.pendingRequests.get(requestId);
    if (!request) return;

    switch (type) {
      case 'progress':
        if (progress !== undefined) {
          request.onProgress?.(progress);
        }
        break;
      case 'result':
        if (imageData) {
          request.onResult(imageData);
        }
        this.pendingRequests.delete(requestId);
        break;
      case 'error':
        request.onError(error || 'Unknown error');
        this.pendingRequests.delete(requestId);
        break;
      case 'canceled':
        request.onError('Processing canceled');
        this.pendingRequests.delete(requestId);
        break;
    }
  }

  async preloadModel(): Promise<void> {
    if (this.modelLoaded) return;
    if (this.isModelLoading) return;

    this.isModelLoading = true;
    const worker = this.ensureWorker();

    return new Promise((resolve, reject) => {
      const requestId = generateId();
      const timeout = setTimeout(() => {
        this.isModelLoading = false;
        reject(new Error('Model loading timeout'));
      }, 60000);

      this.pendingRequests.set(requestId, {
        onResult: () => {
          clearTimeout(timeout);
          resolve();
        },
        onError: (err) => {
          clearTimeout(timeout);
          this.isModelLoading = false;
          reject(new Error(err));
        },
      });

      worker.postMessage({ type: 'load', requestId });
    });
  }

  processImage(
    imageData: ImageData,
    config: MatteConfig,
    onProgress?: ProgressCallback
  ): Promise<ImageData> {
    const worker = this.ensureWorker();
    const requestId = generateId();

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(requestId, {
        onProgress,
        onResult: resolve,
        onError: (err) => reject(new Error(err)),
      });

      const transferData = new ImageData(
        new Uint8ClampedArray(imageData.data),
        imageData.width,
        imageData.height
      );

      worker.postMessage(
        {
          type: 'process',
          imageData: transferData,
          config,
          requestId,
        },
        [transferData.data.buffer]
      );
    });
  }

  cancelProcessing(): void {
    if (this.worker) {
      this.worker.postMessage({ type: 'cancel' });
    }
  }

  isModelReady(): boolean {
    return this.modelLoaded;
  }

  dispose(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.pendingRequests.clear();
  }
}

export const matteService = new MatteService();
