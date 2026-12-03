import {
  generateBarkBuffers,
  generateOysterCapBuffers,
  generateStipeBuffers,
  type SpecimenTextureBuffers,
} from './mushroomTextureMath';

interface WorkerRequest {
  capSize: number;
  stipeSize: number;
  barkSize: number;
}

interface WorkerScope {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: SpecimenTextureBuffers, transfer: Transferable[]) => void;
}

const workerScope = self as unknown as WorkerScope;

workerScope.onmessage = (event) => {
  const { capSize, stipeSize, barkSize } = event.data;
  const cap = generateOysterCapBuffers(capSize);
  const stipe = generateStipeBuffers(stipeSize);
  const bark = generateBarkBuffers(barkSize);

  const payload: SpecimenTextureBuffers = { cap, stipe, bark };
  workerScope.postMessage(payload, [
    cap.albedo.buffer,
    cap.bump.buffer,
    cap.roughness.buffer,
    stipe.albedo.buffer,
    stipe.bump.buffer,
    bark.albedo.buffer,
    bark.bump.buffer,
  ]);
};
