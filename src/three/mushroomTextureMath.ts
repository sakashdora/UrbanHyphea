function hash2d(x: number, y: number): number {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

function smoothNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2d(xi, yi);
  const b = hash2d(xi + 1, yi);
  const c = hash2d(xi, yi + 1);
  const d = hash2d(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += smoothNoise(x * freq, y * freq) * amp;
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface CapTextureBuffers {
  size: number;
  albedo: Uint8ClampedArray;
  bump: Uint8ClampedArray;
  roughness: Uint8ClampedArray;
}

export interface StipeTextureBuffers {
  size: number;
  albedo: Uint8ClampedArray;
  bump: Uint8ClampedArray;
}

export interface BarkTextureBuffers {
  size: number;
  albedo: Uint8ClampedArray;
  bump: Uint8ClampedArray;
}

export interface SpecimenTextureBuffers {
  cap: CapTextureBuffers;
  stipe: StipeTextureBuffers;
  bark: BarkTextureBuffers;
}

export function generateOysterCapBuffers(size = 384): CapTextureBuffers {
  const len = size * size * 4;
  const albedo = new Uint8ClampedArray(len);
  const bump = new Uint8ClampedArray(len);
  const roughness = new Uint8ClampedArray(len);
  const scale = 512 / size;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px / size - 0.5) * 2.0;
      const ny = (py / size - 0.36) * 1.85;
      const r = Math.min(1.15, Math.hypot(nx, ny));
      const angle = Math.atan2(ny, nx);
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const radialFibril = fbm(cosA * 10 + r * 2.2, sinA * 10 + r * 2.2, 4);
      const microGrain = fbm(px * 0.11 * scale, py * 0.11 * scale, 3);
      const ring = 0.5 + 0.5 * Math.sin(r * 24 + radialFibril * 4.2);

      const umberCrown = Math.pow(Math.max(0, 1 - r * 0.92), 1.45);
      const streakMod = (radialFibril - 0.5) * 34 + (ring - 0.5) * 14;
      const grainShift = (microGrain - 0.5);

      const baseR = 236 - umberCrown * 76 + streakMod + grainShift * 14;
      const baseG = 221 - umberCrown * 88 + streakMod * 0.88 + grainShift * 12;
      const baseB = 192 - umberCrown * 96 + streakMod * 0.74 + grainShift * 10;

      const idx = (py * size + px) * 4;
      albedo[idx] = clamp(Math.round(baseR), 0, 255);
      albedo[idx + 1] = clamp(Math.round(baseG), 0, 255);
      albedo[idx + 2] = clamp(Math.round(baseB), 0, 255);
      albedo[idx + 3] = 255;

      const bumpVal = clamp(
        Math.round(128 + (radialFibril - 0.5) * 110 + grainShift * 80 + (ring - 0.5) * 36),
        0,
        255,
      );
      bump[idx] = bumpVal;
      bump[idx + 1] = bumpVal;
      bump[idx + 2] = bumpVal;
      bump[idx + 3] = 255;

      const roughVal = clamp(
        Math.round(145 + r * 42 + grainShift * 44),
        105,
        235,
      );
      roughness[idx] = roughVal;
      roughness[idx + 1] = roughVal;
      roughness[idx + 2] = roughVal;
      roughness[idx + 3] = 255;
    }
  }

  return { size, albedo, bump, roughness };
}

export function generateStipeBuffers(size = 256): StipeTextureBuffers {
  const len = size * size * 4;
  const albedo = new Uint8ClampedArray(len);
  const bump = new Uint8ClampedArray(len);

  for (let py = 0; py < size; py++) {
    const vNorm = py / size;
    const baseWarmth = Math.exp(-vNorm * 3.5);
    for (let px = 0; px < size; px++) {
      const fiber = fbm(px * 0.28, py * 0.032, 4);
      const fuzz = fbm(px * 0.16 + 12, py * 0.16 + 4, 3);
      const vShift = (fiber - 0.5) * 28 + (fuzz - 0.5) * 16;
      const idx = (py * size + px) * 4;

      albedo[idx] = clamp(Math.round(230 - baseWarmth * 24 + vShift), 0, 255);
      albedo[idx + 1] = clamp(Math.round(218 - baseWarmth * 30 + vShift), 0, 255);
      albedo[idx + 2] = clamp(Math.round(196 - baseWarmth * 38 + vShift * 0.85), 0, 255);
      albedo[idx + 3] = 255;

      const bVal = clamp(Math.round(128 + (fiber - 0.5) * 155), 0, 255);
      bump[idx] = bVal;
      bump[idx + 1] = bVal;
      bump[idx + 2] = bVal;
      bump[idx + 3] = 255;
    }
  }

  return { size, albedo, bump };
}

export function generateBarkBuffers(size = 384): BarkTextureBuffers {
  const len = size * size * 4;
  const albedo = new Uint8ClampedArray(len);
  const bump = new Uint8ClampedArray(len);
  const scale = 512 / size;

  for (let py = 0; py < size; py++) {
    const y = py * scale;
    for (let px = 0; px < size; px++) {
      const x = px * scale;
      const ridge = fbm(x * 0.048, y * 0.018, 4);
      const grain = fbm(x * 0.14, y * 0.09, 3);
      const crack = Math.pow(Math.abs(Math.sin(x * 0.065 + ridge * 5.6)), 0.6);
      const mossPatch = Math.max(0, fbm(x * 0.02 + 20, y * 0.02 + 8, 3) - 0.56) * 2.5;
      const mossClamp = clamp(mossPatch, 0, 0.82);

      const barkR = 44 * crack + 14 + (grain - 0.5) * 14;
      const barkG = 33 * crack + 11 + (grain - 0.5) * 11;
      const barkB = 24 * crack + 8 + (grain - 0.5) * 9;

      const mossR = 30 + (grain - 0.5) * 12;
      const mossG = 52 + (grain - 0.5) * 16;
      const mossB = 24 + (grain - 0.5) * 10;

      const idx = (py * size + px) * 4;
      albedo[idx] = clamp(Math.round(lerp(barkR, mossR, mossClamp)), 0, 255);
      albedo[idx + 1] = clamp(Math.round(lerp(barkG, mossG, mossClamp)), 0, 255);
      albedo[idx + 2] = clamp(Math.round(lerp(barkB, mossB, mossClamp)), 0, 255);
      albedo[idx + 3] = 255;

      const bVal = clamp(Math.round(crack * 195 + ridge * 40 + (grain - 0.5) * 35), 0, 255);
      bump[idx] = bVal;
      bump[idx + 1] = bVal;
      bump[idx + 2] = bVal;
      bump[idx + 3] = 255;
    }
  }

  return { size, albedo, bump };
}
