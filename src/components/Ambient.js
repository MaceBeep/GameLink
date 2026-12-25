import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { getTint, subscribeTint } from '../hooks/useTint';

// Fixed glow behind the app, tinted by the current page or game (see useTint). Two layers
// take turns: the new color is painted on the hidden one, which then fades in over the
// other, so a tint change is a single repaint plus a GPU opacity fade.
function Ambient() {
  const tint = useSyncExternalStore(subscribeTint, getTint, getTint);
  const [layers, setLayers] = useState(() => ({ a: tint, b: tint, front: 'a' }));

  useEffect(() => {
    setLayers(l => {
      if (l[l.front] === tint) return l;
      return l.front === 'a' ? { ...l, b: tint, front: 'b' } : { ...l, a: tint, front: 'a' };
    });
  }, [tint]);

  return (
    <div className="ambient" aria-hidden="true">
      <div className={`ambient-layer ${layers.front === 'a' ? 'is-front' : ''}`} style={{ '--c': layers.a }} />
      <div className={`ambient-layer ${layers.front === 'b' ? 'is-front' : ''}`} style={{ '--c': layers.b }} />
    </div>
  );
}

export default Ambient;
