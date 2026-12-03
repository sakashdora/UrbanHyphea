import { useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { SITE_IMAGES } from '../../data/assets';
import { Reveal, StaggerGroup, StaggerItem } from '../MotionPrimitives';

const applications = [
  {
    id: 'footwear',
    name: 'Footwear & accessories',
    image: SITE_IMAGES.productMyceliumSandal,
    alt: 'A slide sandal made with a cultivated mycelium upper',
    description: 'Evaluate flexible sheets for sandal uppers, wallets and straps.',
    brief: 'Bring a pattern or reference material. We can discuss thickness, grain, stitching and how the part will flex in use.',
    criteria: ['Flex and recovery', 'Stitch and edge finish', 'Colour and surface feel'],
    interest: 'bio-leather',
  },
  {
    id: 'apparel',
    name: 'Apparel & trims',
    image: SITE_IMAGES.exhibitionMaterialSheets,
    alt: 'A garment with mycelium trims beside cultivated material sheets',
    description: 'Explore leather-like patches, collars and other small garment details.',
    brief: 'Share the pattern, attachment method and care expectations. A small trim or swatch is a practical first evaluation.',
    criteria: ['Drape and handle', 'Seams and attachment', 'Care and wear requirements'],
    interest: 'bio-leather',
  },
  {
    id: 'packaging',
    name: 'Protective packaging',
    image: SITE_IMAGES.materialBioThermocol,
    alt: 'Moulded mycelium packaging samples',
    description: 'Explore custom inserts for cushioning products in transit.',
    brief: 'Send dimensions, weight and the current pack design. We can discuss a fitted insert and how to test it against your shipping conditions.',
    criteria: ['Product fit and clearance', 'Cushioning and drop-test needs', 'Storage and end-of-life conditions'],
    interest: 'bio-thermocol',
  },
] as const;

interface ProductCategoriesProps {
  onLearnMoreClick: (materialId: string) => void;
}

export function ProductCategories({ onLearnMoreClick }: ProductCategoriesProps) {
  const [selected, setSelected] = useState<(typeof applications)[number]>(applications[0]);
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <section id="product-categories" className="material-applications" aria-labelledby="applications-title">
      <div className="material-shell">
        <Reveal>
          <header className="material-section-header">
            <h2 id="applications-title" tabIndex={-1}>Where the materials could fit</h2>
            <p>Choose an application to see what to bring to a first evaluation.</p>
          </header>
        </Reveal>

        <StaggerGroup className="material-application-grid" stagger={0.08}>
          {applications.map((application) => (
            <StaggerItem key={application.id}>
              <article className="material-application-card">
                <img src={application.image} alt={application.alt} loading="lazy" decoding="async" />
                <h3>{application.name}</h3>
                <p>{application.description}</p>
                <button
                  type="button"
                  className="btn-link"
                  aria-haspopup="dialog"
                  aria-label={`Evaluation details for ${application.name}`}
                  onClick={() => {
                    setSelected(application);
                    dialog.current?.showModal();
                  }}
                >
                  Evaluation details <ArrowRight aria-hidden="true" />
                </button>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>

      <dialog ref={dialog} data-lenis-prevent className="material-application-dialog" aria-labelledby="application-title">
        <div className="material-dialog-header">
          <h2 id="application-title">{selected.name}</h2>
          <button type="button" aria-label="Close application details" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
          </button>
        </div>
        <p>{selected.brief}</p>
        <h3>What to evaluate</h3>
        <ul>{selected.criteria.map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            dialog.current?.close();
            onLearnMoreClick(selected.interest);
          }}
        >
          Discuss this application <ArrowRight aria-hidden="true" />
        </button>
      </dialog>
    </section>
  );
}
