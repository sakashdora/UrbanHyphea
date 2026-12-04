import { useEffect, useState } from 'react';

// Keep the compact breakpoint in sync with the landing page styles.
export const COMPACT_HOME_QUERY = '(max-width: 760px), (max-height: 500px) and (pointer: coarse)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}
