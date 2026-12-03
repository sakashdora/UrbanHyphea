import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import './material-story.css';

export interface HeroProps {
  visual: ReactNode;
  onExploreProducts: () => void;
  onDiscussProject: () => void;
}

export function Hero({ onExploreProducts, onDiscussProject, visual }: HeroProps) {
  return (
    <section id="hero" className="material-hero material-hero-home" aria-labelledby="home-title">
      <div className="material-shell material-hero-grid">
        <div className="material-hero-copy">
          <p className="material-label">Developed in Bhubaneswar, Odisha</p>
          <h1 id="home-title" tabIndex={-1}>Mycelium sheets and protective packaging</h1>
          <p>
            Urban Hyphae Bioscience uses agricultural residue to develop flexible sheets for footwear, accessories and
            garment trims, and moulded inserts designed around the products they protect.
          </p>
          <div className="material-actions">
            <button type="button" className="btn btn-primary" onClick={onDiscussProject}>
              Discuss your project <ArrowRight aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-outline" onClick={onExploreProducts}>
              Explore materials
            </button>
          </div>
        </div>
        {visual}
      </div>
    </section>
  );
}
