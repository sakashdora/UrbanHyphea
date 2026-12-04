import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Navbar, PAGES } from './components/Navbar';
import { HomeSpecimen } from './components/HomeSpecimen';
import { LandingIntro } from './components/LandingIntro';
import { ConversionBanner } from './components/ConversionBanner';
import { Footer } from './components/Footer';
import { EDITORIAL_EASE, Reveal, StaggerGroup, StaggerItem } from './components/MotionPrimitives';
import { SITE_IMAGES } from './data/assets';
import type { InquiryInterest } from './utils/inquiry';
import { useHomeScroll } from './utils/useHomeScroll';
import { COMPACT_HOME_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from './utils/useMediaQuery';

const ProblemSection = lazy(() => import('./components/ProblemSection').then((m) => ({ default: m.ProblemSection })));
const FoundersSection = lazy(() => import('./components/FoundersSection').then((m) => ({ default: m.FoundersSection })));
const ProductsPage = lazy(() => import('./components/products/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const TechnologySection = lazy(() => import('./components/TechnologySection').then((m) => ({ default: m.TechnologySection })));
const ComparisonSection = lazy(() => import('./components/ComparisonSection').then((m) => ({ default: m.ComparisonSection })));
const JournalSection = lazy(() => import('./components/JournalSection').then((m) => ({ default: m.JournalSection })));
const AchievementsSection = lazy(() => import('./components/AchievementsSection').then((m) => ({ default: m.AchievementsSection })));
const ContactSection = lazy(() => import('./components/ContactSection').then((m) => ({ default: m.ContactSection })));
const FAQSection = lazy(() => import('./components/FAQSection').then((m) => ({ default: m.FAQSection })));

function pageFromHash() {
  const hash = window.location.hash.slice(1).toLowerCase();
  return PAGES.find((page) => page.id === hash)?.id ?? 'home';
}

function PageTransition({ children, home = false }: { children: ReactNode; home?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={home ? 'material-home' : 'pt-[var(--nav-height)]'}
      initial={home || reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: reduce ? 1 : 0, y: reduce || home ? 0 : -6 }}
      transition={reduce ? { duration: 0 } : { duration: 0.24, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

function RouteFallback() {
  return <div className="min-h-[60vh] bg-[#FAFAF7]" aria-busy="true" />;
}

const materialFormats = [
  {
    id: 'bio-leather',
    title: 'Flexible mycelium sheets',
    image: SITE_IMAGES.exhibitionMaterialSheets,
    alt: 'Cultivated mycelium sheets beside a garment with sample trims',
    description: 'Assess the surface, flex and stitch quality of a swatch before considering it for footwear, accessories or trims.',
    action: 'Request a swatch',
  },
  {
    id: 'bio-thermocol',
    title: 'Moulded protective packaging',
    image: SITE_IMAGES.materialBioThermocol,
    alt: 'Samples of moulded mycelium protective packaging',
    description: 'Discuss a fitted insert and agree on cushioning, dimensions and test conditions for your product.',
    action: 'Discuss packaging',
  },
] as const;

export default function App() {
  const [currentPage, setCurrentPage] = useState(pageFromHash);
  const [selectedInterest, setSelectedInterest] = useState<InquiryInterest>('general');
  const [homeNavVisible, setHomeNavVisible] = useState(false);
  const onHome = currentPage === 'home';
  const compactHome = useMediaQuery(COMPACT_HOME_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const { reveal, toTop } = useHomeScroll(!compactHome && !reducedMotion, reducedMotion);
  const pendingScrollTop = useRef(false);

  const goTo = useCallback((pageId: string) => {
    setCurrentPage((previousPage) => {
      if (previousPage === pageId) {
        toTop(true);
        return previousPage;
      }
      pendingScrollTop.current = true;
      return pageId;
    });
  }, [toTop]);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onHashChange = () => goTo(pageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [goTo]);

  const handleNavigate = useCallback((pageId: string, interest: InquiryInterest = 'general') => {
    if (pageId === 'contact') setSelectedInterest(interest);
    if (window.location.hash.slice(1) !== pageId) history.pushState(null, '', `#${pageId}`);
    goTo(pageId);
  }, [goTo]);

  const handleExitComplete = useCallback(() => {
    if (pendingScrollTop.current) {
      pendingScrollTop.current = false;
      toTop(false);
    }
  }, [toTop]);

  const handleInquireMaterial = useCallback((materialId: string) => {
    const interest = /thermocol|packaging/.test(materialId) ? 'bio-thermocol' : 'bio-leather';
    handleNavigate('contact', interest);
  }, [handleNavigate]);

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#1A1A1A] font-sans antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#0B5E1E] focus:text-white"
        onClick={(event) => {
          event.preventDefault();
          if (onHome) reveal('home-title', 'hero');
          else document.getElementById('main-content')?.focus();
        }}
      >
        Skip to main content
      </a>
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} hidden={onHome && !homeNavVisible} />
      <main id="main-content" tabIndex={-1}>
        <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
          {currentPage === 'home' && (
            <PageTransition key="home" home>
              <LandingIntro
                compact={compactHome}
                reducedMotion={reducedMotion}
                onEnter={() => reveal('home-title', 'hero')}
                onNavVisibilityChange={setHomeNavVisible}
              />
              <HomeSpecimen
                staticPresentation={compactHome || reducedMotion}
                onExploreProducts={() => handleNavigate('products')}
                onDiscussProject={() => handleNavigate('contact')}
                onSkipTour={() => reveal('home-materials-title', 'home-products')}
              />
              <section id="home-products" className="material-formats" aria-labelledby="home-materials-title">
                <div className="material-shell">
                  <Reveal>
                    <header className="material-section-header">
                      <h2 id="home-materials-title" tabIndex={-1}>Choose a material to evaluate</h2>
                      <p>Start with how the material needs to work in your product or pack.</p>
                    </header>
                  </Reveal>
                  <StaggerGroup className="material-format-grid" stagger={0.09}>
                    {materialFormats.map((format) => (
                      <StaggerItem key={format.id}>
                        <article className="material-format-card">
                          <img src={format.image} alt={format.alt} loading="lazy" decoding="async" />
                          <div>
                            <h3>{format.title}</h3>
                            <p>{format.description}</p>
                            <button className="btn-link" type="button" onClick={() => handleInquireMaterial(format.id)}>
                              {format.action} <ArrowRight aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                </div>
              </section>

              <section className="material-projects" aria-labelledby="home-partners-title">
                <div className="material-shell">
                  <Reveal>
                    <header className="material-section-header">
                      <h2 id="home-partners-title">Work with Urban Hyphae</h2>
                      <p>Choose the conversation that fits your project.</p>
                    </header>
                  </Reveal>
                  <StaggerGroup className="material-brief-grid" stagger={0.08}>
                    <StaggerItem>
                      <article className="material-format">
                        <h3>Product and packaging teams</h3>
                        <p>Share a pattern, sample or pack drawing to discuss whether our materials fit your requirements.</p>
                        <button className="btn-link" type="button" onClick={() => handleNavigate('products')}>
                          Browse applications <ArrowRight aria-hidden="true" />
                        </button>
                      </article>
                    </StaggerItem>
                    <StaggerItem>
                      <article className="material-format">
                        <h3>Research partners</h3>
                        <p>Discuss a joint materials study, sample characterisation, or a test method for a specific application.</p>
                        <button className="btn-link" type="button" onClick={() => handleNavigate('contact', 'research-collaboration')}>
                          Discuss research <ArrowRight aria-hidden="true" />
                        </button>
                      </article>
                    </StaggerItem>
                    <StaggerItem>
                      <article className="material-format">
                        <h3>Investors</h3>
                        <p>Review our prototype work and discuss the development priorities that come next.</p>
                        <button className="btn-link" type="button" onClick={() => handleNavigate('contact', 'investment')}>
                          Request an investor briefing <ArrowRight aria-hidden="true" />
                        </button>
                      </article>
                    </StaggerItem>
                  </StaggerGroup>
                </div>
              </section>
              <ConversionBanner onGetInTouch={() => handleNavigate('contact')} />
            </PageTransition>
          )}
          {currentPage === 'about' && (
            <PageTransition key="about">
              <Suspense fallback={<RouteFallback />}>
                <ProblemSection onExploreTech={() => handleNavigate('technology')} />
                <FoundersSection onNavigate={handleNavigate} />
              </Suspense>
            </PageTransition>
          )}
          {currentPage === 'products' && (
            <PageTransition key="products">
              <Suspense fallback={<RouteFallback />}>
                <ProductsPage
                  onNavigate={handleNavigate}
                  onInquireMaterial={handleInquireMaterial}
                  onExploreApplications={() => reveal('applications-title', 'product-categories')}
                />
              </Suspense>
            </PageTransition>
          )}
          {currentPage === 'technology' && (
            <PageTransition key="technology">
              <Suspense fallback={<RouteFallback />}>
                <TechnologySection onInspectProducts={() => handleNavigate('products')} />
                <ComparisonSection onRequestKit={() => handleInquireMaterial('bio-leather')} />
              </Suspense>
            </PageTransition>
          )}
          {currentPage === 'blogs' && (
            <PageTransition key="blogs">
              <Suspense fallback={<RouteFallback />}>
                <JournalSection onNavigate={handleNavigate} />
              </Suspense>
            </PageTransition>
          )}
          {currentPage === 'achievements' && (
            <PageTransition key="achievements">
              <Suspense fallback={<RouteFallback />}>
                <AchievementsSection />
                <section className="material-invitation" aria-labelledby="investor-title">
                  <Reveal className="material-shell material-invitation-grid">
                    <div>
                      <h2 id="investor-title">Investor inquiries</h2>
                      <p>Ask about our prototype work, current development priorities, and plans for pilot evaluation.</p>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={() => handleNavigate('contact', 'investment')}>
                      Request an investor briefing <ArrowRight aria-hidden="true" />
                    </button>
                  </Reveal>
                </section>
              </Suspense>
            </PageTransition>
          )}
          {currentPage === 'contact' && (
            <PageTransition key="contact">
              <Suspense fallback={<RouteFallback />}>
                <ContactSection selectedInterest={selectedInterest} />
                <FAQSection />
              </Suspense>
            </PageTransition>
          )}
        </AnimatePresence>
      </main>
      <Footer onNavigate={handleNavigate} onScrollTop={() => toTop(true)} />
    </div>
  );
}
