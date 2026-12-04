import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ArrowDown } from 'lucide-react';
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionStyle } from 'motion/react';
import { SITE_IMAGES } from '../data/assets';
import { createWoodlandFrames, woodlandFrameHeight, woodlandFrameWidth } from '../utils/woodlandFrames';
import { EDITORIAL_EASE } from './MotionPrimitives';
import './landing-intro.css';

const poster = `${import.meta.env.BASE_URL}woodland-intro-poster.webp`;

interface LandingIntroProps {
  compact: boolean;
  reducedMotion: boolean;
  onEnter: () => void;
  onNavVisibilityChange: (visible: boolean) => void;
}

interface IntroSceneProps {
  onEnter: () => void;
  reducedMotion?: boolean;
  copyStyle?: MotionStyle;
  canvas?: ReactNode;
}

function IntroScene({ onEnter, reducedMotion, copyStyle, canvas }: IntroSceneProps) {
  return (
    <div className="landing-intro-scene">
      <div className="landing-intro-visual" aria-hidden="true">
        <img src={poster} alt="" width={1280} height={720} fetchPriority="high" />
        {canvas}
      </div>

      <motion.div className="landing-intro-copy" style={copyStyle}>
        <motion.div
          className="landing-intro-heading"
          initial={reducedMotion ? false : { opacity: 0.65, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
        >
          <div className="landing-intro-brand">
            <img src={SITE_IMAGES.logoUrbanHyphae} alt="" width={48} height={48} />
            <p>Urban Hyphae Bioscience</p>
          </div>
          <p className="landing-intro-title" id="landing-title">
            <span>Mycelium materials</span>{' '}<span>from crop residue</span>
          </p>
        </motion.div>
        <button type="button" className="btn btn-primary" onClick={onEnter}>
          Enter site <ArrowDown aria-hidden="true" />
        </button>
        {canvas && <p className="landing-intro-hint">Scroll to explore</p>}
      </motion.div>
    </div>
  );
}

function WoodlandIntro({
  track, onEnter, onNavVisibilityChange, onFramesUnavailable,
}: {
  track: RefObject<HTMLElement | null>;
  onEnter: () => void;
  onNavVisibilityChange: (visible: boolean) => void;
  onFramesUnavailable: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<ReturnType<typeof createWoodlandFrames>>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const { scrollYProgress: navProgress } = useScroll({ target: track, offset: ['end 52%', 'end 51%'] });
  const copyOpacity = useTransform(scrollYProgress, [0.58, 0.94], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0.58, 0.94], [0, -16]);
  const copyPointerEvents = useTransform(() => scrollYProgress.get() >= 0.94 ? 'none' : 'auto');
  const copyStyle = {
    y: copyY,
    '--intro-copy-opacity': copyOpacity,
    '--intro-copy-pointer-events': copyPointerEvents,
  };

  useMotionValueEvent(scrollYProgress, 'change', (progress) => framesRef.current?.seek(progress));
  useMotionValueEvent(navProgress, 'change', (progress) => onNavVisibilityChange(progress >= 0.5));

  useLayoutEffect(() => {
    onNavVisibilityChange(navProgress.get() >= 0.5);
  }, [navProgress, onNavVisibilityChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const frames = createWoodlandFrames(canvas, onFramesUnavailable);
    if (!frames) {
      onFramesUnavailable();
      return;
    }

    framesRef.current = frames;
    frames.seek(scrollYProgress.get());
    return () => {
      framesRef.current = null;
      frames.destroy();
    };
  }, [onFramesUnavailable, scrollYProgress]);

  return (
    <IntroScene
      onEnter={onEnter}
      copyStyle={copyStyle}
      canvas={<canvas ref={canvasRef} width={woodlandFrameWidth} height={woodlandFrameHeight} />}
    />
  );
}

export function LandingIntro({ compact, reducedMotion, onEnter, onNavVisibilityChange }: LandingIntroProps) {
  const track = useRef<HTMLElement>(null);
  const [framesFailed, setFramesFailed] = useState(false);
  const staticView = compact || reducedMotion || framesFailed;
  const usePoster = useCallback(() => setFramesFailed(true), []);

  useLayoutEffect(() => {
    if (staticView) onNavVisibilityChange(true);
  }, [staticView, onNavVisibilityChange]);

  return (
    <section className="landing-intro" ref={track} data-static={staticView} aria-labelledby="landing-title">
      {staticView ? (
        <IntroScene onEnter={onEnter} reducedMotion={reducedMotion} />
      ) : (
        <WoodlandIntro
          track={track}
          onEnter={onEnter}
          onNavVisibilityChange={onNavVisibilityChange}
          onFramesUnavailable={usePoster}
        />
      )}
    </section>
  );
}
