import { useState } from 'react';
import { Sprout } from 'lucide-react';
import { SITE_IMAGES } from '../data/assets';

interface LogoProps {
  className?: string;
  showSubtext?: boolean;
}

export function UrbanHyphaeLogo({ className = '', showSubtext = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      {/* Authentic Brand Logo Image */}
      <div className="relative w-9 h-9 md:w-10 md:h-10 rounded overflow-hidden border border-[#d6ded2] flex items-center justify-center bg-white">
        <img
          src={SITE_IMAGES.logoUrbanHyphae}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <span className="flex flex-col leading-none">
        <span className="font-display text-[22px] md:text-[24px] font-semibold text-[#284935] whitespace-nowrap">
          Urban Hyphae
        </span>
        {showSubtext && (
          <span className="text-[10px] text-[#4d5b4f] mt-1 whitespace-nowrap">
            Bioscience Pvt. Ltd.
          </span>
        )}
      </span>
    </span>
  );
}

export function SectionEyebrow({ label }: { label: string }) {
  return <p className="material-label inline-block mb-3">{label}</p>;
}

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}

export function MediaImage({ src, alt, className = '', lazy = true }: MediaImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#f8faf7] text-[#6b7280] p-6 text-center border border-[#e5e7eb] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 mb-2 opacity-70 text-[#0b5e1e]" strokeWidth={1.5} />
        <span className="text-xs text-[#6b7280] max-w-[20ch] leading-relaxed">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
