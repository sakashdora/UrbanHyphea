import { ArrowRight } from 'lucide-react';
import { PHYSICAL_PRODUCTS } from '../../data/biomaterials';
import { Reveal } from '../MotionPrimitives';

interface ProductPrototypesProps {
  onInquire: (productId: string) => void;
}

export function ProductPrototypes({ onInquire }: ProductPrototypesProps) {
  return (
    <section className="material-prototypes-list" aria-labelledby="prototypes-title">
      <div className="material-shell">
        <Reveal>
          <header className="material-section-header">
            <h2 id="prototypes-title">What we’ve made</h2>
            <p>Examples from our material development in Bhubaneswar, from flat sheets to finished forms.</p>
          </header>
        </Reveal>

        <ul className="material-sample-list">
          {PHYSICAL_PRODUCTS.map((product, index) => (
            <li key={product.id}>
              <Reveal className="material-sample" delay={Math.min(index * 0.05, 0.2)}>
                <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
                <div>
                  <p className="material-label">{product.category}</p>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>
                <button type="button" className="btn-link" onClick={() => onInquire(product.id)}>
                  {product.id === 'bio-thermocol-packaging' ? 'Discuss a packaging sample' : 'Request a swatch'}
                  <ArrowRight aria-hidden="true" />
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
