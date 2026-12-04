import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function useHomeScroll(enabled: boolean, reducedMotion: boolean) {
  const driver = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
    });
    driver.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      driver.current = null;
    };
  }, [enabled]);

  const reveal = useCallback((headingId: string, sectionId = headingId) => {
    const heading = document.getElementById(headingId);
    const section = document.getElementById(sectionId);
    heading?.focus({ preventScroll: true });
    if (!section) return;

    if (driver.current) {
      const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 0;
      driver.current.scrollTo(section, {
        offset: -headerHeight - 16,
        duration: 1.2,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    } else {
      section.scrollIntoView();
    }
  }, []);

  const toTop = useCallback((smooth = false) => {
    if (driver.current) {
      if (smooth) {
        driver.current.scrollTo(0, {
          duration: 1.0,
          easing: (t) => 1 - Math.pow(1 - t, 4),
        });
      } else {
        driver.current.scrollTo(0, { immediate: true });
      }
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: smooth && !reducedMotion ? 'smooth' : 'instant' });
    }
  }, [reducedMotion]);

  return { reveal, toTop };
}
