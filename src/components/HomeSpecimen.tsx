import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE_IMAGES } from '../data/assets';
import { prewarmSpecimenTextures } from '../three/mushroomTextures';
import { Hero, type HeroProps } from './Hero';
import './home-specimen.css';

gsap.registerPlugin(ScrollTrigger);

const loadSpecimenModule = () => import('./MushroomObservatory');
const Specimen = lazy(() => loadSpecimenModule().then((module) => ({ default: module.MushroomObservatory })));

const chapters = [
  {
    id: 'cluster',
    title: 'The cluster',
    text: 'An oyster mushroom cluster grows from a shared base. The caps and stems are the parts you can see above the substrate.',
  },
  {
    id: 'cap',
    title: 'The cap',
    text: 'The broad, fan-shaped cap grows outward from the stem. Its curves give oyster mushrooms their distinctive silhouette.',
  },
  {
    id: 'gills',
    title: 'Under the cap',
    text: 'Thin gills run down the underside and towards the stem. They provide the surface where the mushroom produces spores.',
  },
  {
    id: 'stem',
    title: 'The stem',
    text: 'The stem holds the cap and connects it to the substrate, the material the fungus grows on.',
  },
  {
    id: 'mycelium',
    title: 'The mycelium',
    text: 'Below the cluster, fine fungal threads form a network. Urban Hyphae grows this kind of network through crop residue to bind its fibres into a material.',
  },
] as const;

function SpecimenPhoto() {
  return <img className="home-specimen-photo" src={SITE_IMAGES.heroMushrooms} alt="Oyster mushroom cluster on bark" decoding="async" />;
}

interface HomeSpecimenProps extends Omit<HeroProps, 'visual'> {
  onSkipTour: () => void;
}

export function HomeSpecimen({ onExploreProducts, onDiscussProject, onSkipTour }: HomeSpecimenProps) {
  const experienceRef = useRef<HTMLDivElement>(null);
  const heroSlotRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const scrollProgress = useRef(-0.42);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [nearHero, setNearHero] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const staticView = reducedMotion || webglUnavailable;
  const usePhoto = useCallback(() => setWebglUnavailable(true), []);

  useLayoutEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  // Pre-warm the 3D module and off-thread Web Worker textures during idle time so mounting is instant.
  useEffect(() => {
    if (staticView) return;
    const warm = () => {
      void loadSpecimenModule();
      void prewarmSpecimenTextures(384, 384, 256);
    };
    const idleApi = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleApi.requestIdleCallback) {
      const id = idleApi.requestIdleCallback(warm, { timeout: 900 });
      return () => idleApi.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warm, 320);
    return () => window.clearTimeout(timer);
  }, [staticView]);

  useEffect(() => {
    const slot = heroSlotRef.current;
    if (!slot || staticView || nearHero) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setNearHero(true);
      observer.disconnect();
    }, { rootMargin: '400px' });
    observer.observe(slot);
    return () => observer.disconnect();
  }, [nearHero, staticView]);

  useLayoutEffect(() => {
    const experience = experienceRef.current;
    const slot = heroSlotRef.current;
    const layer = layerRef.current;
    const stage = stageRef.current;
    const steps = stepsRef.current;
    const first = steps?.firstElementChild;
    const last = steps?.lastElementChild;
    if (staticView || !experience || !slot || !layer || !stage || !steps || !first || !last) return;

    const documentTop = (node: Element) => node.getBoundingClientRect().top + window.scrollY;
    const compact = () => window.matchMedia('(max-width: 760px)').matches;
    const stickyTop = () => Number.parseFloat(getComputedStyle(layer).top);
    const heroOffset = () => documentTop(slot) - documentTop(experience);
    const chapterFocus = () => stickyTop() + (compact()
      ? stage.offsetHeight + first.getBoundingClientRect().height / 2
      : stage.offsetHeight / 2);
    const chapterPoint = (node: Element) => documentTop(node) + node.getBoundingClientRect().height / 2 - chapterFocus();
    const handoffPoint = () => compact() ? documentTop(slot) - stickyTop() : chapterPoint(first);
    const intro = { progress: 0 };
    const anatomy = { progress: 0 };
    let previousChapter = -1;

    function updatePose() {
      scrollProgress.current = anatomy.progress > 0 ? anatomy.progress : (intro.progress - 1) * 0.42;
      const chapter = Math.round(anatomy.progress * (chapters.length - 1));
      if (previousChapter !== chapter) {
        previousChapter = chapter;
        setActiveChapter(chapter);
      }
    }

    const context = gsap.context(() => {
      // Keep the canvas mounted and move it smoothly in lockstep with Lenis scroll.
      gsap.fromTo(stage, { y: heroOffset }, {
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: experience,
          start: () => documentTop(experience) - stickyTop(),
          end: handoffPoint,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.to(intro, {
        progress: 1,
        ease: 'none',
        onUpdate: updatePose,
        scrollTrigger: {
          trigger: experience,
          start: () => documentTop(experience) - stickyTop(),
          end: handoffPoint,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.to(anatomy, {
        progress: 1,
        ease: 'none',
        onUpdate: updatePose,
        scrollTrigger: {
          trigger: steps,
          start: () => chapterPoint(first),
          end: () => chapterPoint(last),
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      updatePose();
    }, experience);

    let refreshFrame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(experience);
    observer.observe(slot);
    observer.observe(steps);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(refreshFrame);
      context.revert();
    };
  }, [staticView]);

  return (
    <div className="home-mushroom-experience" ref={experienceRef} data-static={staticView}>
      <div className="home-mushroom-content">
        <Hero
          onExploreProducts={onExploreProducts}
          onDiscussProject={onDiscussProject}
          visual={<div ref={heroSlotRef} className="home-mushroom-slot">{staticView && <SpecimenPhoto />}</div>}
        />
        <section id="home-specimen" className="home-specimen" aria-labelledby="home-specimen-title">
          <div className="material-shell">
            <header className="material-section-header home-specimen-header">
              <h2 id="home-specimen-title">From mushroom to material</h2>
              <p>{staticView ? 'Look at the parts of an oyster mushroom and the network beneath it.' : 'Scroll to turn the oyster mushroom and look under its cap.'}</p>
              <button type="button" className="btn-link" onClick={onSkipTour}>Skip to materials <ArrowDown aria-hidden="true" /></button>
            </header>
            <ol className="home-specimen-steps" ref={stepsRef}>
              {chapters.map((chapter, index) => (
                <li key={chapter.id} data-active={!staticView && index === activeChapter}>
                  <div>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
      {!staticView && (
        <div ref={layerRef} className="material-shell home-mushroom-layer">
          <figure ref={stageRef} className="home-specimen-stage">
            <div className="home-specimen-stage-inner">
              {nearHero ? (
                <Suspense fallback={<SpecimenPhoto />}>
                  <Specimen tourProgress={scrollProgress} onUnavailable={usePhoto} placeholder={<SpecimenPhoto />} />
                </Suspense>
              ) : <SpecimenPhoto />}
            </div>
          </figure>
        </div>
      )}
    </div>
  );
}
