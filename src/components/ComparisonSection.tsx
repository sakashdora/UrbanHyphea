import { ArrowRight } from 'lucide-react';
import { MATERIAL_COMPARISON_DATA } from '../data/biomaterials';
import { Reveal } from './MotionPrimitives';

interface ComparisonSectionProps {
  onRequestKit?: () => void;
}

export function ComparisonSection({ onRequestKit }: ComparisonSectionProps) {
  return (
    <section id="comparison" className="material-formats" aria-labelledby="comparison-title">
      <div className="material-shell">
        <Reveal>
          <header className="material-section-header">
            <h2 id="comparison-title">What to compare before switching materials</h2>
            <p>Use the same application and test conditions when you compare samples.</p>
          </header>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="material-table-scroll" role="region" aria-label="Material comparison table" tabIndex={0}>
            <table className="material-table">
              <thead>
                <tr><th scope="col">Comparison</th><th scope="col">Animal leather</th><th scope="col">Synthetic leather</th><th scope="col">Urban Hyphae mycelium sheet</th></tr>
              </thead>
              <tbody>
                {MATERIAL_COMPARISON_DATA.map((row) => (
                  <tr key={row.parameter}>
                    <th scope="row">{row.parameter}</th>
                    <td>{row.animalLeather}</td>
                    <td>{row.syntheticLeather}</td>
                    <td>{row.urbanHyphaeLeather}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {onRequestKit && (
          <Reveal delay={0.1}>
            <div className="material-actions">
              <button type="button" className="btn btn-primary" onClick={onRequestKit}>Request a swatch <ArrowRight aria-hidden="true" /></button>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
