import { ArrowDown, ArrowRight } from 'lucide-react';
import { SITE_IMAGES } from '../data/assets';
import { PROBLEM_CARDS } from '../data/biomaterials';
import { Reveal } from './MotionPrimitives';
import './about.css';

interface ProblemSectionProps {
  onExploreTech?: () => void;
}

function focusTeam() {
  const team = document.getElementById('founders-title');
  team?.focus({ preventScroll: true });
  team?.scrollIntoView({ block: 'start' });
}

export function ProblemSection({ onExploreTech }: ProblemSectionProps) {
  return (
    <>
      <section id="about" className="about-hero" aria-labelledby="about-title">
        <div className="about-shell">
          <div className="about-hero-grid">
            <Reveal className="about-hero-copy">
              <p className="about-label">About Urban Hyphae</p>
              <h1 id="about-title">Grown from<br />crop residue</h1>
              <p className="about-intro">
                We develop flexible mycelium sheets and moulded protective packaging from agricultural residue in Bhubaneswar, Odisha.
              </p>
              <div className="about-actions">
                {onExploreTech && (
                  <button type="button" className="about-button about-button-primary" onClick={onExploreTech}>
                    Explore our technology <ArrowRight aria-hidden="true" />
                  </button>
                )}
                <button type="button" className="about-button about-button-secondary" onClick={focusTeam}>
                  Meet the team <ArrowDown aria-hidden="true" />
                </button>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <figure className="about-hero-figure">
                <img
                  src={SITE_IMAGES.exhibitionMaterialSheets}
                  alt="Cultivated mycelium sheets and a garment prototype displayed at an Urban Hyphae exhibition"
                  width="1024"
                  height="682"
                  fetchPriority="high"
                />
                <figcaption>
                  <span>From our material archive</span>
                  <span>Cultivated sheets &amp; prototypes</span>
                </figcaption>
              </figure>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <dl className="about-facts">
              <div><dt>Based in</dt><dd>Bhubaneswar, Odisha</dd></div>
              <div><dt>Feedstock</dt><dd>Regional agricultural residue</dd></div>
              <div><dt>Startup India recognition</dt><dd>DPIIT · DIPP159519</dd></div>
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="about-approach" aria-labelledby="about-approach-title">
        <div className="about-shell about-approach-grid">
          <Reveal>
            <header className="about-section-heading">
              <p className="about-label">Our mission</p>
              <h2 id="about-approach-title">Why we grow materials</h2>
              <p>
                We source crop residue directly from farmers in coastal Odisha. It becomes feedstock for our materials
                and gives farmers another way to earn from what’s left after harvest.
              </p>
            </header>
          </Reveal>

          <ul className="about-issues">
            {PROBLEM_CARDS.map((card, index) => (
              <li key={card.id}>
                <Reveal className="about-issue" delay={index * 0.06}>
                  <img src={card.image} alt={card.imageAlt} width="120" height="100" loading="lazy" decoding="async" />
                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                  </div>
                  <dl className="about-issue-stat">
                    <div><dt>{card.statLabel}</dt><dd>{card.stat}</dd></div>
                  </dl>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
