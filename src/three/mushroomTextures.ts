import * as THREE from 'three';
import {
  generateBarkBuffers,
  generateOysterCapBuffers,
  generateStipeBuffers,
  type SpecimenTextureBuffers,
} from './mushroomTextureMath';

export interface ProceduralMaterialTextureSet {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
}

export interface SpecimenTextureBundle {
  cap: ProceduralMaterialTextureSet;
  stipe: { albedo: THREE.CanvasTexture; bump: THREE.CanvasTexture };
  bark: { albedo: THREE.CanvasTexture; bump: THREE.CanvasTexture };
}

function bufferToCanvasTexture(
  data: Uint8ClampedArray,
  size: number,
  options: { srgb?: boolean; repeat?: boolean; anisotropy: number },
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const copy = new Uint8ClampedArray(data);
  ctx.putImageData(new ImageData(copy, size, size), 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  if (options.srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (options.repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = options.anisotropy;
  return tex;
}

const cachedBuffers = new Map<string, Promise<SpecimenTextureBuffers>>();

function generateSynchronously(capSize: number, stipeSize: number, barkSize: number): SpecimenTextureBuffers {
  return {
    cap: generateOysterCapBuffers(capSize),
    stipe: generateStipeBuffers(stipeSize),
    bark: generateBarkBuffers(barkSize),
  };
}

/**
 * Computes and caches raw procedural texture pixel buffers off the main thread using a Web Worker,
 * with a synchronous fallback when Workers are unavailable.
 */
export function prewarmSpecimenTextures(
  capSize = 384,
  barkSize = 384,
  stipeSize = 256,
): Promise<SpecimenTextureBuffers> {
  const key = `${capSize}:${stipeSize}:${barkSize}`;
  const existing = cachedBuffers.get(key);
  if (existing) return existing;

  const task = new Promise<SpecimenTextureBuffers>((resolve) => {
    if (typeof Worker === 'undefined') {
      resolve(generateSynchronously(capSize, stipeSize, barkSize));
      return;
    }

    try {
      const worker = new Worker(new URL('./mushroomTextureWorker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (event: MessageEvent<SpecimenTextureBuffers>) => {
        worker.terminate();
        resolve(event.data);
      };
      worker.onerror = () => {
        worker.terminate();
        resolve(generateSynchronously(capSize, stipeSize, barkSize));
      };
      worker.postMessage({ capSize, stipeSize, barkSize });
    } catch {
      resolve(generateSynchronously(capSize, stipeSize, barkSize));
    }
  });

  cachedBuffers.set(key, task);
  return task;
}

/**
 * Builds fresh Three.js CanvasTextures from cached off-thread pixel buffers.
 */
export async function createSpecimenTextureBundle(
  anisotropy: number,
  capSize = 384,
  barkSize = 384,
): Promise<SpecimenTextureBundle> {
  const buffers = await prewarmSpecimenTextures(capSize, barkSize, 256);
  return {
    cap: {
      albedo: bufferToCanvasTexture(buffers.cap.albedo, buffers.cap.size, { srgb: true, anisotropy }),
      bump: bufferToCanvasTexture(buffers.cap.bump, buffers.cap.size, { anisotropy }),
      roughness: bufferToCanvasTexture(buffers.cap.roughness, buffers.cap.size, { anisotropy }),
    },
    stipe: {
      albedo: bufferToCanvasTexture(buffers.stipe.albedo, buffers.stipe.size, { srgb: true, repeat: true, anisotropy }),
      bump: bufferToCanvasTexture(buffers.stipe.bump, buffers.stipe.size, { repeat: true, anisotropy }),
    },
    bark: {
      albedo: bufferToCanvasTexture(buffers.bark.albedo, buffers.bark.size, { srgb: true, repeat: true, anisotropy }),
      bump: bufferToCanvasTexture(buffers.bark.bump, buffers.bark.size, { repeat: true, anisotropy }),
    },
  };
}

/**
 * Generates realistic Pleurotus oyster cap textures synchronously.
 */
export function createOysterCapTextures(anisotropy: number, size = 512): ProceduralMaterialTextureSet {
  const buf = generateOysterCapBuffers(size);
  return {
    albedo: bufferToCanvasTexture(buf.albedo, size, { srgb: true, anisotropy }),
    bump: bufferToCanvasTexture(buf.bump, size, { anisotropy }),
    roughness: bufferToCanvasTexture(buf.roughness, size, { anisotropy }),
  };
}

/**
 * Generates vertical fibrous striations & basal mycelial fuzz for mushroom stipes.
 */
export function createStipeTextures(anisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const buf = generateStipeBuffers(size);
  return {
    albedo: bufferToCanvasTexture(buf.albedo, size, { srgb: true, repeat: true, anisotropy }),
    bump: bufferToCanvasTexture(buf.bump, size, { repeat: true, anisotropy }),
  };
}

/**
 * Generates dark weathered forest deadwood bark texture with rich crevice shadows and deep woodland moss.
 */
export function createBarkTextures(anisotropy: number, size = 512): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const buf = generateBarkBuffers(size);
  return {
    albedo: bufferToCanvasTexture(buf.albedo, size, { srgb: true, repeat: true, anisotropy }),
    bump: bufferToCanvasTexture(buf.bump, size, { repeat: true, anisotropy }),
  };
}

/**
 * Generates a soft radial contact shadow disc texture for grounding the bark substrate.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(3, 8, 5, 0.92)');
  grad.addColorStop(0.55, 'rgba(5, 12, 8, 0.48)');
  grad.addColorStop(1, 'rgba(11, 22, 15, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
