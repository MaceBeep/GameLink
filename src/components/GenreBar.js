import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GiGamepad } from 'react-icons/gi';
import { GAMES, GENRES } from '../data/catalog';
import './GenreBar.css';

// Horizontally scrolling genre chips. A mouse wheel scrolls them sideways.
function GenreBar({ value, onChange, games = GAMES, pillId = 'genre-pill', hideEmpty = false }) {
  const barRef = useRef(null);
  const count = (id) => (id === 'all' ? games.length : games.filter(g => g.genres.includes(id)).length);
  const items = [{ id: 'all', label: 'All', icon: GiGamepad, color: '#8b5cf6' }, ...GENRES]
    .filter(g => !hideEmpty || g.id === 'all' || count(g.id) > 0);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      const next = Math.max(0, Math.min(max, el.scrollLeft + e.deltaY));
      if (next === el.scrollLeft) return; // at an end: let the page scroll
      e.preventDefault();
      el.scrollLeft = next;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  return (
    <div className="genre-bar" role="tablist" aria-label="Genres" ref={barRef}>
      {items.map(({ id, label, icon: Icon, color }) => {
        const active = value === id;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={active}
            className={`genre-chip ${active ? 'is-active' : ''}`}
            style={{ '--g': color }}
            onClick={() => onChange(id)}
          >
            {active && <motion.span layoutId={pillId} className="genre-chip-pill" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <span className="genre-chip-icon"><Icon /></span>
            <span className="genre-chip-label">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default GenreBar;
