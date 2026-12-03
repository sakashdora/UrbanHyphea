import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { UrbanHyphaeLogo } from './BrandMark';
import { PAGES } from './Navbar';

interface FooterProps {
  onNavigate: (pageId: string) => void;
  onScrollTop?: () => void;
}

export function Footer({ onNavigate, onScrollTop }: FooterProps) {
  return (
    <footer className="material-footer">
      <div className="material-shell">
        <div className="material-footer-grid">
          <div>
            <a href="#home" aria-label="Urban Hyphae home" onClick={(event) => {
              event.preventDefault();
              onNavigate('home');
            }}>
              <UrbanHyphaeLogo showSubtext />
            </a>
            <p>Mycelium sheets and moulded packaging developed from agricultural residue in Odisha, India.</p>
          </div>
          <nav aria-label="Footer" className="material-footer-nav">
            {PAGES.filter((page) => page.id !== 'home').map((page) => (
              <a key={page.id} href={`#${page.id}`} onClick={(event) => {
                event.preventDefault();
                onNavigate(page.id);
              }}>
                {page.label}
              </a>
            ))}
          </nav>
          <address>
            <strong>Urban Hyphae Bioscience Pvt. Ltd.</strong>
            <span>Bhubaneswar, Odisha, India</span>
            <a href="mailto:urbanhyphae@gmail.com">urbanhyphae@gmail.com</a>
            <a href="tel:+919439941804">+91 94399 41804</a>
            <a href="https://www.linkedin.com/company/urban-hyphae-bioscience" target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight aria-hidden="true" />
            </a>
          </address>
        </div>
        <div className="material-footer-end">
          <span>© {new Date().getFullYear()} Urban Hyphae Bioscience</span>
          <a href="https://www.utilitycube.in/" target="_blank" rel="noopener noreferrer">Site by Utility Cube Technologies</a>
          <button
            type="button"
            onClick={() => (onScrollTop ? onScrollTop() : window.scrollTo({ top: 0, behavior: 'smooth' }))}
          >
            Back to top <ArrowUp aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
