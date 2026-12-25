import { useEffect } from 'react';

// Tints the ambient background glow (see --tint in global.css) while a page is shown.
export default function useTint(color) {
  useEffect(() => {
    if (!color) return undefined;
    const root = document.documentElement;
    root.style.setProperty('--tint', color);
    return () => root.style.removeProperty('--tint');
  }, [color]);
}
