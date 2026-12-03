import { Reveal, StaggerGroup, StaggerItem } from '../MotionPrimitives';

export function ProductMission() {
  return (
    <section className="material-product-brief" aria-labelledby="product-brief-title">
      <StaggerGroup className="material-shell material-brief-grid" stagger={0.08}>
        <Reveal>
          <h2 id="product-brief-title">Two material formats</h2>
        </Reveal>
        <StaggerItem>
          <div className="material-format">
            <h3>Flexible mycelium sheets</h3>
            <p>For teams evaluating cut, stitch, grain and finish for footwear, accessories and garment trims.</p>
          </div>
        </StaggerItem>
        <StaggerItem>
          <div className="material-format">
            <h3>Moulded mycelium inserts</h3>
            <p>For packaging teams evaluating fit and cushioning for a specific product and shipping route.</p>
          </div>
        </StaggerItem>
      </StaggerGroup>
    </section>
  );
}
