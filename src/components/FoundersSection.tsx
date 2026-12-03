import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  CLIENT_PARTNERSHIP,
  DESIGNER_TEAM,
  DEVELOPER_TEAM,
  FOUNDERS,
  RESEARCH_TEAM,
  TESTER_TEAM,
} from '../data/biomaterials';
import { EDITORIAL_EASE, Reveal } from './MotionPrimitives';

const tabs = [
  { id: 'founders', label: 'Leadership' },
  { id: 'client-sla', label: 'Partnerships' },
  { id: 'designers', label: 'Design & architecture' },
  { id: 'developers', label: 'Technology & engineering' },
  { id: 'testers', label: 'Testing & quality' },
  { id: 'research', label: 'Mycology & agronomy' },
] as const;

type TeamTab = typeof tabs[number]['id'];

interface FoundersSectionProps {
  onNavigate?: (pageId: string) => void;
}

interface TeamMemberProps {
  name: string;
  role: string;
  children: ReactNode;
}

function TeamMember({ name, role, children }: TeamMemberProps) {
  return (
    <li className="about-team-member">
      <div>
        <h3>{name}</h3>
        <p className="about-team-role">{role}</p>
      </div>
      <div className="about-team-notes">{children}</div>
    </li>
  );
}

function ProfileList({ label, items }: { label: string; items: string[] }) {
  return (
    <details className="about-profile-details">
      <summary>{label} <ChevronDown aria-hidden="true" /></summary>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </details>
  );
}

export function FoundersSection({ onNavigate }: FoundersSectionProps = {}) {
  const [activeTab, setActiveTab] = useState<TeamTab>('founders');
  const reduce = useReducedMotion();

  function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const current = tabs.findIndex((tab) => tab.id === activeTab);
    let next: number;

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (current + tabs.length - 1) % tabs.length;
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        next = (current + 1) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setActiveTab(tabs[next].id);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <section id="founders" className="about-team" aria-labelledby="founders-title">
      <div className="about-shell">
        <Reveal>
          <header className="about-section-heading about-team-heading">
            <div>
              <p className="about-label">Our team</p>
              <h2 id="founders-title" tabIndex={-1}>The people behind the materials</h2>
            </div>
            <p>Meet the leadership and specialists working across research, design, engineering, and testing.</p>
          </header>
        </Reveal>

        <div className="about-team-grid">
          <div className="about-team-tabs" role="tablist" aria-label="Team groups" onKeyDown={handleTabKeys}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`team-tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                aria-controls={`team-panel-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="about-team-panels">
            <AnimatePresence mode="wait">
              {tabs.map((tab) => (
                activeTab === tab.id ? (
                  <motion.div
                    key={tab.id}
                    role="tabpanel"
                    id={`team-panel-${tab.id}`}
                    aria-labelledby={`team-tab-${tab.id}`}
                    tabIndex={0}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.22, ease: EDITORIAL_EASE }}
                  >
                    {tab.id === 'founders' && (
                      <ul className="about-leadership">
                        {FOUNDERS.map((founder) => (
                          <li className="about-leader" key={founder.id}>
                            <img src={founder.image} alt="" width="148" height="168" loading="lazy" decoding="async" />
                            <div>
                              <p className="about-label">{founder.department}</p>
                              <h3>{founder.name}</h3>
                              <p className="about-team-role">{founder.role}</p>
                              <p className="about-leader-bio">{founder.bio}</p>
                              <div className="about-leader-actions">
                                <ProfileList label="Credentials" items={founder.credentials} />
                                {founder.linkedinUrl && (
                                  <a
                                    className="about-profile-link"
                                    href={founder.linkedinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${founder.name} on LinkedIn`}
                                  >
                                    LinkedIn <ArrowUpRight aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {tab.id === 'client-sla' && (
                      <div className="about-partnership">
                        <h3>Work directly with our team</h3>
                        <p>
                          Fashion, footwear, and packaging partners work with our leadership and technical teams
                          from initial scoping through pilot production.
                        </p>
                        {onNavigate && (
                          <button type="button" className="about-button about-button-primary" onClick={() => onNavigate('contact')}>
                            Request a collaboration call <ArrowRight aria-hidden="true" />
                          </button>
                        )}
                        <ul className="about-team-list">
                          {CLIENT_PARTNERSHIP.foundersCommitment.map((commitment) => (
                            <TeamMember key={commitment.founderName} name={commitment.founderName} role={commitment.founderRole}>
                              <p>{commitment.clientInterfaceRole}</p>
                            </TeamMember>
                          ))}
                        </ul>
                        <h4>From brief to pilot</h4>
                        <ol className="about-partnership-steps">
                          {CLIENT_PARTNERSHIP.coCreationSteps.map((step) => (
                            <li key={step.step}>
                              <p className="about-label">{step.timeline}</p>
                              <h5>{step.title}</h5>
                              <p>{step.description}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {tab.id === 'designers' && (
                      <ul className="about-team-list">
                        {DESIGNER_TEAM.map((designer) => (
                          <TeamMember key={designer.id} name={designer.name} role={designer.role}>
                            <p>{designer.specialty}</p>
                            <ProfileList label="Background & work" items={[designer.background, designer.keyArtifact, designer.statement]} />
                          </TeamMember>
                        ))}
                      </ul>
                    )}

                    {tab.id === 'developers' && (
                      <ul className="about-team-list">
                        {DEVELOPER_TEAM.map((developer) => (
                          <TeamMember key={developer.id} name={developer.name} role={developer.role}>
                            <p>{developer.specialty}</p>
                            <ProfileList label="Tools & contribution" items={[developer.stack.join(', '), developer.keyContribution]} />
                          </TeamMember>
                        ))}
                      </ul>
                    )}

                    {tab.id === 'testers' && (
                      <ul className="about-team-list">
                        {TESTER_TEAM.map((tester) => (
                          <TeamMember key={tester.id} name={tester.name} role={tester.role}>
                            <p>{tester.specialty}</p>
                            <ProfileList label="Background & results" items={[tester.background, tester.validationMetric]} />
                          </TeamMember>
                        ))}
                      </ul>
                    )}

                    {tab.id === 'research' && (
                      <ul className="about-team-list">
                        {RESEARCH_TEAM.map((researcher) => (
                          <TeamMember key={researcher.id} name={researcher.name} role={researcher.role}>
                            <p>{researcher.specialty}</p>
                            <ProfileList label="Credentials" items={researcher.credentials} />
                          </TeamMember>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                ) : null
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
