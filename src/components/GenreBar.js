import React from 'react';
import { motion } from 'framer-motion';
import { GiGamepad } from 'react-icons/gi';
import { GAMES, GENRES } from '../data/catalog';
import './GenreBar.css';

// Horizontally scrolling genre chips with icons and live counts.
function GenreBar({ value, onChange, games = GAMES, pillId = 'genre-pill', hideEmpty = false }) {
  const count = (id) => (id === 'all' ? games.length : games.filter(g => g.genres.includes(id)).length);
  const items = [{ id: 'all', label: 'All', icon: GiGamepad, color: '#8b5cf6' }, ...GENRES]
    .filter(g => !hideEmpty || g.id === 'all' || count(g.id) > 0);

  return (
    <div className="genre-bar" role="tablist" aria-label="Genres">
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
            <span className="genre-chip-count">{count(id)}</span>
          </button>
        );
      })}
    </div>
  );
}

export default GenreBar;
