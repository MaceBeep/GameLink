import { useEffect } from 'react';

// The ambient background color (drawn by components/Ambient.js). Pages and widgets claim a
// tint while they are mounted; the most recent claim wins and the default returns when
// every claim is released. Kept outside React state so a color change only re-renders
// the ambient layer, not the page.
export const DEFAULT_TINT = '#8b5cf6';

const claims = [];
const listeners = new Set();
let current = DEFAULT_TINT;

function publish() {
  const next = claims.length ? claims[claims.length - 1].color : DEFAULT_TINT;
  if (next === current) return;
  current = next;
  listeners.forEach(fn => fn());
}

export function subscribeTint(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const getTint = () => current;

export default function useTint(color) {
  useEffect(() => {
    if (!color) return undefined;
    const claim = { color };
    claims.push(claim);
    publish();
    return () => {
      const i = claims.indexOf(claim);
      if (i >= 0) claims.splice(i, 1);
      publish();
    };
  }, [color]);
}
