const framesPath = `${import.meta.env.BASE_URL}woodland-frames`;
export const woodlandFrameWidth = 1280;
export const woodlandFrameHeight = 720;
const frameCount = 190;

interface StripLayout {
  tier: 'detail' | 'motion';
  width: number;
  height: number;
  columns: number;
  frames: number;
  maxCached: number;
}

const detailLayout: StripLayout = {
  tier: 'detail',
  width: 1280,
  height: 720,
  columns: 2,
  frames: 6,
  maxCached: 22,
};

const motionLayout: StripLayout = {
  tier: 'motion',
  width: 640,
  height: 360,
  columns: 5,
  frames: 20,
  maxCached: 10,
};

type DecodedStrip = ImageBitmap | HTMLImageElement;

function isImageBitmap(source: DecodedStrip): source is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap;
}

function closeStrip(source: DecodedStrip) {
  if (isImageBitmap(source)) source.close();
}

function createTier(layout: StripLayout, maxCached = layout.maxCached) {
  return {
    layout: { ...layout, maxCached },
    count: Math.ceil(frameCount / layout.frames),
    decoded: new Map<number, DecodedStrip>(),
    pending: new Set<number>(),
    failed: new Set<number>(),
    controllers: new Map<number, AbortController>(),
  };
}

type FrameTier = ReturnType<typeof createTier>;

export function createWoodlandFrames(canvas: HTMLCanvasElement, onUnavailable: () => void) {
  const compact = window.matchMedia('(max-width: 640px)').matches;
  if (canvas.width !== woodlandFrameWidth) canvas.width = woodlandFrameWidth;
  if (canvas.height !== woodlandFrameHeight) canvas.height = woodlandFrameHeight;

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return null;
  context.imageSmoothingQuality = 'high';

  const detail = createTier(detailLayout, compact ? 8 : 22);
  const motion = createTier(motionLayout, 10);
  const maxConcurrentDecodes = compact ? 2 : 3;

  let wanted = 0;
  let painted = -1;
  let paintedSource: DecodedStrip | undefined;
  let direction = 1;
  let activeDecodes = 0;
  let disposed = false;

  const stripFor = (tier: FrameTier, frame = wanted) => Math.floor(frame / tier.layout.frames);

  const touchCache = (tier: FrameTier, index: number, source: DecodedStrip) => {
    tier.decoded.delete(index);
    tier.decoded.set(index, source);
    while (tier.decoded.size > tier.layout.maxCached) {
      const oldestKey = tier.decoded.keys().next().value;
      if (oldestKey === undefined || oldestKey === index) break;
      const oldest = tier.decoded.get(oldestKey);
      tier.decoded.delete(oldestKey);
      if (oldest) closeStrip(oldest);
    }
  };

  const paint = () => {
    if (wanted < 0 || disposed) return;

    const sharp = detail.decoded.get(stripFor(detail));
    const image = sharp ?? motion.decoded.get(stripFor(motion));
    if (!image || (wanted === 0 && !sharp && painted < 0) || (wanted === painted && image === paintedSource)) return;

    const layout = sharp ? detail.layout : motion.layout;
    const cell = wanted % layout.frames;
    context.drawImage(
      image,
      (cell % layout.columns) * layout.width,
      Math.floor(cell / layout.columns) * layout.height,
      layout.width,
      layout.height,
      0,
      0,
      woodlandFrameWidth,
      woodlandFrameHeight,
    );
    painted = wanted;
    paintedSource = image;
    canvas.dataset.frame = String(painted);
    canvas.dataset.quality = layout.tier;
  };

  const fallbackIfUnavailable = () => {
    if (!disposed && painted < 0 && detail.failed.has(stripFor(detail)) && motion.failed.has(stripFor(motion))) {
      onUnavailable();
    }
  };

  function abortOutOfRange() {
    const mCenter = stripFor(motion);
    for (const [idx, controller] of motion.controllers) {
      if (Math.abs(idx - mCenter) > 3) {
        controller.abort();
      }
    }
    const dCenter = stripFor(detail);
    for (const [idx, controller] of detail.controllers) {
      if (Math.abs(idx - dCenter) > 4) {
        controller.abort();
      }
    }
  }

  async function decodeStrip(tier: FrameTier, index: number): Promise<void> {
    const controller = new AbortController();
    tier.controllers.set(index, controller);
    const url = `${framesPath}/${tier.layout.tier}-${String(index).padStart(2, '0')}.avif`;

    try {
      if (typeof createImageBitmap === 'function') {
        const isCurrent = tier === detail
          ? Math.abs(index - stripFor(detail)) <= 2
          : Math.abs(index - stripFor(motion)) <= 1;
        const response = await fetch(url, {
          signal: controller.signal,
          priority: isCurrent ? 'high' : 'low',
        } as RequestInit);
        if (!response.ok) throw new Error('Failed strip fetch');
        const blob = await response.blob();
        if (disposed || controller.signal.aborted) return;
        const bitmap = await createImageBitmap(blob);
        if (disposed || controller.signal.aborted) {
          bitmap.close();
          return;
        }
        touchCache(tier, index, bitmap);
        paint();
        return;
      }

      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onerror = () => reject(new Error('Image error'));
        img.onload = () => {
          void img.decode().then(() => {
            if (!disposed) {
              touchCache(tier, index, img);
              paint();
            }
            resolve();
          }, reject);
        };
        img.src = url;
      });
    } catch (error) {
      if (!disposed && !(error instanceof DOMException && error.name === 'AbortError')) {
        tier.failed.add(index);
        fallbackIfUnavailable();
      }
    } finally {
      tier.controllers.delete(index);
      tier.pending.delete(index);
    }
  }

  function nextQueuedJob(): { tier: FrameTier; index: number } | null {
    const dCenter = stripFor(detail);
    const mCenter = stripFor(motion);

    // 1. Always decode crisp 1280x720 detail for current and immediate next strip first.
    const immediateDetail = [dCenter, dCenter + direction];
    for (const idx of immediateDetail) {
      if (idx >= 0 && idx < detail.count && !detail.decoded.has(idx) && !detail.pending.has(idx) && !detail.failed.has(idx)) {
        return { tier: detail, index: idx };
      }
    }

    // 2. Keep current + next motion strip ready as instant safety net for ultra-fast flicks.
    const immediateMotion = [mCenter, mCenter + direction];
    for (const idx of immediateMotion) {
      if (idx >= 0 && idx < motion.count && !motion.decoded.has(idx) && !motion.pending.has(idx) && !motion.failed.has(idx)) {
        return { tier: motion, index: idx };
      }
    }

    // 3. Look ahead 2-4 crisp detail strips in the active scroll direction + 1 behind.
    const lookaheadDetail = [dCenter + 2 * direction, dCenter - direction, dCenter + 3 * direction, dCenter + 4 * direction];
    for (const idx of lookaheadDetail) {
      if (idx >= 0 && idx < detail.count && !detail.decoded.has(idx) && !detail.pending.has(idx) && !detail.failed.has(idx)) {
        return { tier: detail, index: idx };
      }
    }

    // 4. Warm remaining motion strips sequentially for instant scrub anywhere.
    for (let idx = 0; idx < motion.count; idx++) {
      if (!motion.decoded.has(idx) && !motion.pending.has(idx) && !motion.failed.has(idx)) {
        return { tier: motion, index: idx };
      }
    }

    return null;
  }

  function pumpQueue() {
    if (disposed) return;
    while (activeDecodes < maxConcurrentDecodes) {
      const job = nextQueuedJob();
      if (!job) break;
      job.tier.pending.add(job.index);
      activeDecodes++;
      void decodeStrip(job.tier, job.index).finally(() => {
        activeDecodes--;
        pumpQueue();
      });
    }
  }

  // Immediately pre-decode opening detail + motion strips on mount.
  pumpQueue();

  return {
    seek(progress: number) {
      const next = Math.round(Math.max(0, Math.min(1, progress)) * (frameCount - 1));
      if (next === wanted) return;
      direction = next < wanted ? -1 : 1;
      wanted = next;

      abortOutOfRange();
      paint();
      pumpQueue();
      fallbackIfUnavailable();
    },
    destroy() {
      disposed = true;
      for (const tier of [motion, detail]) {
        for (const controller of tier.controllers.values()) controller.abort();
        tier.controllers.clear();
        tier.pending.clear();
        for (const source of tier.decoded.values()) closeStrip(source);
        tier.decoded.clear();
      }
    },
  };
}
