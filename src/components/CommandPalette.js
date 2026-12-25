import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaSearch, FaHome, FaComments, FaBullhorn, FaUsers, FaUserCircle, FaPlus, FaLevelDownAlt, FaUserFriends,
  FaGlobeAmericas,
} from 'react-icons/fa';
import { GiGamepad } from 'react-icons/gi';
import GameArt from './GameArt';
import Avatar from './Avatar';
import { useApp } from '../context/AppContext';
import { ERAS, FEATURED, GAMES, GENRES, PLAYERS, byOnline, findGame, getGame, gamesInGenre, gamesInEra } from '../data/catalog';
import './CommandPalette.css';

const PAGES = [
  { key: 'p-home', title: 'Home', sub: 'Your dashboard', icon: FaHome, to: '/', words: 'dashboard start' },
  { key: 'p-games', title: 'Game Library', sub: `Browse ${GAMES.length} games`, icon: GiGamepad, to: '/games', words: 'library browse catalog' },
  { key: 'p-rooms', title: 'Game Rooms', sub: 'Chat with other players', icon: FaComments, to: '/rooms', words: 'chat messages channels' },
  { key: 'p-lfg', title: 'LFG Board', sub: 'Find a squad', icon: FaBullhorn, to: '/lfg', words: 'looking for group squad team' },
  { key: 'p-players', title: 'Find Players', sub: 'Meet gamers like you', icon: FaUsers, to: '/players', words: 'friends people' },
  { key: 'p-profile', title: 'Your Profile', sub: 'Avatar, banner and games', icon: FaUserCircle, to: '/profile', words: 'me account settings edit' },
  { key: 'a-post', title: 'Create a squad post', sub: 'Recruit players on the LFG board', icon: FaPlus, to: '/lfg?new=1', words: 'new post lfg recruit' },
];

// 0 = starts with, 1 = a word starts with, 2 = contains, -1 = no match
const score = (text, q) => {
  const t = text.toLowerCase();
  if (t.startsWith(q)) return 0;
  if (t.split(/[\s:'-]+/).some(w => w.startsWith(q))) return 1;
  return t.includes(q) ? 2 : -1;
};

const gameItem = (g) => ({ key: `g-${g.id}`, kind: 'Game', title: g.name, sub: `${g.genre} · ${g.online.toLocaleString()} online`, game: g, to: `/games/${g.id}` });

function buildGroups(query, user) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [
      { title: 'Jump to', items: PAGES.slice(0, 6).map(p => ({ ...p, kind: 'Page' })) },
      { title: 'Your games', items: user.games.map(findGame).filter(Boolean).map(gameItem) },
      { title: 'Trending', items: FEATURED.map(f => gameItem(getGame(f.id))) },
    ].filter(g => g.items.length);
  }

  const games = GAMES
    .map(g => ({ g, s: score(g.name, q) }))
    .filter(x => x.s >= 0)
    .sort((a, b) => a.s - b.s || byOnline(a.g, b.g))
    .slice(0, 6)
    .map(x => gameItem(x.g));

  const genres = GENRES
    .filter(gn => score(gn.label, q) >= 0)
    .slice(0, 4)
    .map(gn => ({ key: `n-${gn.id}`, kind: 'Genre', title: gn.label, sub: `${gamesInGenre(gn.id).length} games`, icon: gn.icon, color: gn.color, to: `/games?genre=${gn.id}` }));

  const eras = ERAS
    .filter(e => score(`${e.label} ${e.id} ${e.range}`, q) >= 0)
    .slice(0, 2)
    .map(e => ({ key: `e-${e.id}`, kind: 'Era', title: e.label, sub: `${e.range} · ${gamesInEra(e.id).length} games`, icon: e.icon, color: e.color, to: `/games?era=${e.id}` }));

  const players = PLAYERS
    .filter(p => score(p.name, q) >= 0 || p.games.some(id => score(getGame(id).name, q) >= 0))
    .slice(0, 4)
    .map(p => ({ key: `u-${p.id}`, kind: 'Player', title: p.name, sub: `Lv ${p.level} · ${p.games.map(id => getGame(id).name).join(', ')}`, player: p, to: `/players?q=${encodeURIComponent(p.name)}` }));

  const pages = PAGES
    .filter(p => score(`${p.title} ${p.words}`, q) >= 0)
    .slice(0, 3)
    .map(p => ({ ...p, kind: 'Page' }));

  return [
    { title: 'Games', items: games },
    { title: 'Genres', items: [...genres, ...eras] },
    { title: 'Players', items: players },
    { title: 'Pages', items: pages },
    { title: 'Search', items: [{ key: 'search-games', kind: 'Action', title: `Search every game for “${query.trim()}”`, sub: 'Catalog plus thousands more from the game encyclopedia', icon: FaGlobeAmericas, to: `/games?q=${encodeURIComponent(query.trim())}` }, { key: 'search', kind: 'Action', title: `Search players for “${query.trim()}”`, sub: 'Show everyone who matches', icon: FaUserFriends, to: `/players?q=${encodeURIComponent(query.trim())}` }] },
  ].filter(g => g.items.length);
}

function Highlight({ text, query }) {
  const q = query.trim().toLowerCase();
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

function CommandPalette() {
  const { user, paletteOpen: open, setPaletteOpen: setOpen } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  // Ctrl/Cmd + K toggles anywhere; "/" opens when you are not typing.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(o => !o);
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    if (open) { setQuery(''); setActive(0); }
  }, [open]);

  const groups = useMemo(() => buildGroups(query, user), [query, user]);
  const flat = groups.flatMap(g => g.items);

  useEffect(() => { setActive(0); }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (item) => {
    if (!item) return;
    setOpen(false);
    navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => (flat.length ? (a + 1) % flat.length : 0)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => (flat.length ? (a - 1 + flat.length) % flat.length : 0)); }
    if (e.key === 'Enter') { e.preventDefault(); run(flat[active]); }
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
  };

  let idx = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmdk-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={() => setOpen(false)}
        >
          <motion.div
            className="cmdk"
            role="dialog"
            aria-modal="true"
            aria-label="Search ForgeLink"
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 480, damping: 36 }}
            onMouseDown={e => e.stopPropagation()}
          >
            <div className="cmdk-input">
              <FaSearch />
              <input
                autoFocus
                placeholder="Search games, players, genres or pages…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                aria-label="Search"
                aria-controls="cmdk-list"
                aria-activedescendant={flat[active] ? `cmdk-${flat[active].key}` : undefined}
              />
              <kbd>Esc</kbd>
            </div>

            <div className="cmdk-list" id="cmdk-list" role="listbox" ref={listRef}>
              {groups.map(group => (
                <div key={group.title} className="cmdk-group" role="group" aria-label={group.title}>
                  <div className="cmdk-group-title">{group.title}</div>
                  {group.items.map(item => {
                    idx += 1;
                    const i = idx;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        id={`cmdk-${item.key}`}
                        role="option"
                        aria-selected={i === active}
                        data-idx={i}
                        className={`cmdk-item ${i === active ? 'is-active' : ''}`}
                        onMouseMove={() => i !== active && setActive(i)}
                        onClick={() => run(item)}
                      >
                        {item.game ? (
                          <GameArt game={item.game} variant="cover" className="cmdk-art" />
                        ) : item.player ? (
                          <Avatar name={item.player.name} colors={item.player.colors} size={36} status={item.player.status} />
                        ) : (
                          <span className="cmdk-icon" style={{ '--c': item.color || '#8b5cf6' }}><Icon /></span>
                        )}
                        <span className="cmdk-text">
                          <span className="cmdk-title"><Highlight text={item.title} query={query} /></span>
                          <span className="cmdk-sub">{item.sub}</span>
                        </span>
                        <span className="cmdk-kind">{item.kind}</span>
                        <FaLevelDownAlt className="cmdk-enter" />
                      </button>
                    );
                  })}
                </div>
              ))}
              {flat.length === 0 && <div className="cmdk-empty">No results for “{query}”</div>}
            </div>

            <div className="cmdk-foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> to navigate</span>
              <span><kbd>↵</kbd> to open</span>
              <span><kbd>Esc</kbd> to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
