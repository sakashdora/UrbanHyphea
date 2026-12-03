import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_IMAGES } from '../data/assets';
import { createWoodlandFrames, woodlandFrameHeight, woodlandFrameWidth } from '../utils/woodlandFrames';
import './landing-intro.css';

gsap.registerPlugin(ScrollTrigger);

const poster = `${import.meta.env.BASE_URL}woodland-intro-poster.webp`;

interface LandingIntroProps {
  onEnter: () => void;
  onNavVisibilityChange: (visible: boolean) => void;
}

export function LandingIntro({ onEnter, onNavVisibilityChange }: LandingIntroProps) {
  const trackRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [framesFailed, setFramesFailed] = useState(false);
  const staticView = reducedMotion || framesFailed;

  useLayoutEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const scene = sceneRef.current;
    const visual = visualRef.current;
    const copy = copyRef.current;
    const canvas = canvasRef.current;
    const heroExperience = track?.nextElementSibling;
    const heroCopy = heroExperience?.querySelector('.material-hero-home .material-hero-copy');
    const heroCopyItems = heroCopy ? Array.from(heroCopy.children) as HTMLElement[] : [];
    const heroStageInner = heroExperience?.querySelector('.home-specimen-stage-inner') as HTMLElement | null;
    if (!track || !scene || !visual || !copy) return;

    if (staticView) {
      onNavVisibilityChange(true);
    }

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'bottom 52%',
      end: 'max',
      onEnter: () => onNavVisibilityChange(true),
      onLeaveBack: () => onNavVisibilityChange(false),
      onRefresh: (self) => onNavVisibilityChange(staticView || self.scroll() >= self.start),
    });
    const frames = canvas && createWoodlandFrames(canvas, () => setFramesFailed(true));
    if (!staticView && !frames) setFramesFailed(true);

    const animation = gsap.context(() => {
      if (!frames) return;

      const playhead = { progress: 0 };
      const start = () => window.scrollY + track.getBoundingClientRect().top;
      const travel = () => track.offsetHeight - scene.offsetHeight;
      const end = () => start() + travel();

      frames.seek(0);
      gsap.to(playhead, {
        progress: 1,
        ease: 'none',
        onUpdate: () => frames.seek(playhead.progress),
        scrollTrigger: { trigger: track, start, end, scrub: true, invalidateOnRefresh: true },
      });

      gsap.to(copy, {
        autoAlpha: 0,
        y: -24,
        scale: 0.97,
        ease: 'none',
        scrollTrigger: {
          trigger: track,
          start: () => start() + travel() * 0.30,
          end: () => start() + travel() * 0.72,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      heroCopyItems.forEach((item, index) => {
        const startOffset = 0.08 + index * 0.05;
        const endOffset = 0.48 + index * 0.075;
        const yFrom = index === 1 ? 26 : 16;
        gsap.fromTo(
          item,
          { y: yFrom, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: track,
              start: () => end() + scene.offsetHeight * startOffset,
              end: () => end() + scene.offsetHeight * endOffset,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      if (heroStageInner) {
        gsap.fromTo(
          heroStageInner,
          { scale: 0.96, opacity: 0.35 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: track,
              start: () => end() + scene.offsetHeight * 0.12,
              end: () => end() + scene.offsetHeight * 0.56,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      gsap.to(visual, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: track,
          start: () => end() - scene.offsetHeight * 0.06,
          end: () => end() + scene.offsetHeight * 0.66,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, track);

    ScrollTrigger.refresh();
    return () => {
      trigger.kill();
      animation.revert();
      frames?.destroy();
    };
  }, [staticView, onNavVisibilityChange]);

  return (
    <section className="landing-intro" ref={trackRef} data-static={staticView} aria-labelledby="landing-title">
      <div className="landing-intro-scene" ref={sceneRef}>
        <div className="landing-intro-visual" ref={visualRef} aria-hidden="true">
          <img src={poster} alt="" width={1280} height={720} fetchPriority="high" />
          {!staticView && <canvas ref={canvasRef} width={woodlandFrameWidth} height={woodlandFrameHeight} />}
        </div>

        <div className="landing-intro-copy" ref={copyRef}>
          <div className="landing-intro-brand">
            <img src={SITE_IMAGES.logoUrbanHyphae} alt="" width={48} height={48} />
            <p>Urban Hyphae Bioscience</p>
          </div>
          <p className="landing-intro-title" id="landing-title">
            <span>Mycelium materials</span>{' '}<span>from crop residue</span>
          </p>
          <button type="button" className="btn btn-primary" onClick={onEnter}>
            Enter site <ArrowDown aria-hidden="true" />
          </button>
          {!staticView && <p className="landing-intro-hint">Scroll to explore</p>}
        </div>
      </div>
    </section>
  );
}
