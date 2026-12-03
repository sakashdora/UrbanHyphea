import { lazy, Suspense, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { SITE_IMAGES } from '../data/assets';
import { TECHNOLOGY_STAGES } from '../data/biomaterials';
import { EDITORIAL_EASE, Reveal } from './MotionPrimitives';

const Specimen = lazy(() => import('./MushroomObservatory').then((module) => ({ default: module.MushroomObservatory })));

interface TechnologySectionProps {
  onInspectProducts?: () => void;
}

export function TechnologySection({ onInspectProducts }: TechnologySectionProps) {
  const [activeStep, setActiveStep] = useState(TECHNOLOGY_STAGES[0].step);
  const [showSpecimen, setShowSpecimen] = useState(false);
  const reduce = useReducedMotion();
  const selectedStage = TECHNOLOGY_STAGES.find((stage) => stage.step === activeStep) ?? TECHNOLOGY_STAGES[0];

  return (
    <section id="technology" className="material-technology" aria-labelledby="technology-title">
      <div className="material-shell">
        <Reveal>
          <header className="material-section-header">
            <h1 id="technology-title">How we grow mycelium materials</h1>
            <p>Mycelium is the network of filaments that fungi grow. As it spreads through crop residue, it binds the fibres together.</p>
          </header>
        </Reveal>

        <div className="material-technology-grid">
          <Reveal>
            <figure>
              <img src={SITE_IMAGES.techMycelium} alt="White mycelium filaments threading through a growing substrate" loading="lazy" decoding="async" />
              <figcaption>Mycelium filaments in a growing substrate</figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.08}>
            <div>
              <div className="material-process-controls" role="group" aria-label="Material development stages">
                {TECHNOLOGY_STAGES.map((stage) => (
                  <button key={stage.step} type="button" aria-pressed={activeStep === stage.step} onClick={() => setActiveStep(stage.step)}>
                    {stage.title}
                  </button>
                ))}
              </div>
              <div className="material-process-step" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedStage.step}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.22, ease: EDITORIAL_EASE }}
                  >
                    <h2>{selectedStage.subtitle}</h2>
                    <p>{selectedStage.description}</p>
                    <p>{selectedStage.detail}</p>
                    <dl>
                      {selectedStage.metrics.map((metric) => (
                        <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>
                      ))}
                    </dl>
                  </motion.div>
                </AnimatePresence>
              </div>
              {onInspectProducts && (
                <button type="button" className="btn-link" onClick={onInspectProducts}>
                  See material applications <ArrowRight aria-hidden="true" />
                </button>
              )}
            </div>
          </Reveal>
        </div>

        <details className="material-specimen" onToggle={(event) => setShowSpecimen(event.currentTarget.open)}>
          <summary>Explore a 3D oyster mushroom specimen</summary>
          {showSpecimen && (
            <Suspense fallback={<p role="status">Loading interactive specimen…</p>}>
              <Specimen />
            </Suspense>
          )}
        </details>
      </div>
    </section>
  );
}
