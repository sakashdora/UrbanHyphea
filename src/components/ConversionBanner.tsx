import { ArrowRight } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

interface ConversionBannerProps {
  onGetInTouch: () => void;
  onExploreProducts?: () => void;
}

export function ConversionBanner({ onGetInTouch, onExploreProducts }: ConversionBannerProps) {
  return (
    <section className="material-invitation" aria-labelledby="project-invitation-title">
      <Reveal className="material-shell material-invitation-grid">
        <div>
          <h2 id="project-invitation-title">Have an application in mind?</h2>
          <p>
            Tell us what you’re making, how the material needs to perform, and when you need to test it.
            We can discuss a swatch or a pilot around those requirements.
          </p>
        </div>
        <div className="material-actions">
          <button type="button" className="btn btn-primary" onClick={onGetInTouch}>
            Discuss your project <ArrowRight aria-hidden="true" />
          </button>
          {onExploreProducts && (
            <button type="button" className="btn btn-outline" onClick={onExploreProducts}>
              View prototypes
            </button>
          )}
        </div>
      </Reveal>
    </section>
  );
}
