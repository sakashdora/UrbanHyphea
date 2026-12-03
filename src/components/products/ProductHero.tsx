import { ArrowDown, ArrowRight } from 'lucide-react';
import { SITE_IMAGES } from '../../data/assets';
import { Reveal } from '../MotionPrimitives';

interface ProductHeroProps {
  onExploreClick: () => void;
  onDiscussProject: () => void;
}

export function ProductHero({ onExploreClick, onDiscussProject }: ProductHeroProps) {
  return (
    <section className="material-hero material-hero-products" aria-labelledby="products-title">
      <div className="material-shell material-hero-grid">
        <Reveal className="material-hero-copy">
          <p className="material-label">Materials & prototypes</p>
          <h1 id="products-title">From swatch to pilot</h1>
          <p>
            Handle a mycelium sheet, examine a stitched prototype, or discuss a moulded insert shaped around
            your product. Start with the application you need to evaluate.
          </p>
          <div className="material-actions">
            <button type="button" className="btn btn-primary" onClick={onExploreClick}>
              Explore applications <ArrowDown aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-outline" onClick={onDiscussProject}>
              Discuss a pilot <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <figure className="material-hero-image">
            <img
              src={SITE_IMAGES.exhibitionMaterialSheets}
              alt="Cultivated mycelium sheets and garment trims made by Urban Hyphae"
              width={1024}
              height={682}
              fetchPriority="high"
            />
            <figcaption>Cultivated sheets and a garment trim prototype</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
