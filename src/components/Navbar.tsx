import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { UrbanHyphaeLogo } from './BrandMark';

export const PAGES = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'products', label: 'Products' },
  { id: 'technology', label: 'Technology' },
  { id: 'blogs', label: 'Journal' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

interface NavbarProps {
  currentPage: string;
  hidden?: boolean;
  onNavigate: (pageId: string) => void;
}

export function Navbar({ currentPage, onNavigate, hidden = false }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (hidden) setMobileOpen(false);
  }, [hidden]);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnResize = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        document.getElementById('mobile-menu-toggle')?.focus();
      }
    };
    desktop.addEventListener('change', closeOnResize);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      desktop.removeEventListener('change', closeOnResize);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileOpen]);

  function navigate(pageId: string) {
    setMobileOpen(false);
    onNavigate(pageId);
  }

  return (
    <header
      className="site-header fixed top-0 inset-x-0 z-50 h-[var(--nav-height)] bg-[#fafaf7] border-b border-[#d6ded2]"
      data-hidden={hidden}
      inert={hidden}
      aria-hidden={hidden || undefined}
    >
      <div className="material-shell h-full flex items-center justify-between gap-4">
        <button type="button" onClick={() => navigate('home')} className="shrink-0 text-left" aria-label="Urban Hyphae home">
          <UrbanHyphaeLogo showSubtext />
        </button>
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              onClick={() => navigate(page.id)}
              aria-current={currentPage === page.id ? 'page' : undefined}
              className="px-2.5 xl:px-3 min-h-11 rounded text-sm font-medium text-[#49584c] hover:text-[#284935] aria-[current=page]:bg-[#e7ede2] aria-[current=page]:text-[#284935]"
            >
              {page.label}
            </button>
          ))}
        </nav>
        <button type="button" onClick={() => navigate('contact')} className="btn btn-sm btn-primary hidden lg:inline-flex">
          Discuss a project <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          id="mobile-menu-toggle"
          className="lg:hidden grid place-items-center w-11 h-11 shrink-0 rounded border border-[#d6ded2]"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <div id="mobile-nav" data-lenis-prevent hidden={!mobileOpen} className="lg:hidden">
        <div className="absolute top-full inset-x-0 h-[calc(100dvh-var(--nav-height))] bg-black/20" onClick={() => setMobileOpen(false)} aria-hidden="true" />
        <nav aria-label="Mobile" className="absolute top-full inset-x-0 bg-[#fafaf7] border-b border-[#d6ded2] max-h-[calc(100dvh-var(--nav-height))] overflow-y-auto overscroll-contain shadow-sm">
          <div className="material-shell grid pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {PAGES.map((page) => (
              <button
                key={page.id}
                type="button"
                onClick={() => navigate(page.id)}
                aria-current={currentPage === page.id ? 'page' : undefined}
                className="min-h-11 px-2 text-left border-b border-[#d6ded2] text-[#49584c] aria-[current=page]:font-semibold aria-[current=page]:text-[#284935]"
              >
                {page.label}
              </button>
            ))}
            <div className="pt-3 pb-1">
              <button type="button" onClick={() => navigate('contact')} className="btn btn-sm btn-primary w-full">
                Discuss a project <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
