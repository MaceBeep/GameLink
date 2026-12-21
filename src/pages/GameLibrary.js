import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaSearch, FaPlus, FaCheck, FaComments, FaFire, FaSortAlphaDown, FaUsers } from 'react-icons/fa';
import { GiGamepad } from 'react-icons/gi';
import PageMotion, { stagger, rise } from '../components/PageMotion';
import GameArt from '../components/GameArt';
import GenreBar from '../components/GenreBar';
import { useApp } from '../context/AppContext';
import { GAMES, GENRES, PLATFORMS, getGenre, getPlatform, gamesInGenre } from '../data/catalog';
import './GameLibrary.css';

const SORTS = [
  { id: 'popular', label: 'Most active', icon: FaFire },
  { id: 'az', label: 'A–Z', icon: FaSortAlphaDown },
];

function GameLibrary() {
  const { user, setUser, notify } = useApp();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || 'all';
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('popular');

  const setGenre = (id) => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('genre'); else next.set('genre', id);
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = gamesInGenre(genre).filter(g =>
      (platform === 'all' || g.platforms.includes(platform)) &&
      (!q || g.name.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) => (sort === 'az' ? a.name.localeCompare(b.name) : b.online - a.online));
  }, [genre, platform, query, sort]);

  const toggleGame = (g) => {
    const has = user.games.includes(g.id);
    setUser(u => ({ ...u, games: has ? u.games.filter(id => id !== g.id) : [...u.games, g.id] }));
    notify(has ? `Removed ${g.name} from your games` : `Added ${g.name} to your games`, has ? FaPlus : FaCheck);
  };

  const totalOnline = GAMES.reduce((sum, g) => sum + g.online, 0);
  const activeGenre = genre === 'all' ? null : getGenre(genre);

  return (
    <PageMotion>
      <div className="lib-head">
        <div>
          <h1 className="page-title"><GiGamepad className="gradient-icon" /> Game Library</h1>
          <p className="page-sub">
            {GAMES.length} games across PC, PlayStation, Xbox, Switch and mobile · {totalOnline.toLocaleString()} players online
          </p>
        </div>
        <div className="lib-platform-count">
          {PLATFORMS.map(({ id, label, icon: Icon }) => (
            <span key={id} className="lib-plat-stat" title={label}>
              <Icon /> {GAMES.filter(g => g.platforms.includes(id)).length}
            </span>
          ))}
        </div>
      </div>

      {genre === 'all' && (
        <motion.section className="genre-tiles" variants={stagger} initial="hidden" animate="show">
          {GENRES.map(gn => {
            const list = gamesInGenre(gn.id);
            const Icon = gn.icon;
            const covers = [...list].sort((a, b) => b.online - a.online).slice(0, 3);
            return (
              <motion.button
                key={gn.id}
                variants={rise}
                className="genre-tile"
                style={{ '--g': gn.color }}
                whileHover={{ y: -4 }}
                onClick={() => setGenre(gn.id)}
              >
                <div className="genre-tile-covers">
                  {covers.map((c, i) => (
                    <GameArt key={c.id} game={c} className="genre-tile-cover" style={{ '--i': i }} />
                  ))}
                </div>
                <span className="genre-tile-icon"><Icon /></span>
                <span className="genre-tile-name">{gn.label}</span>
                <span className="genre-tile-count">{list.length} games</span>
              </motion.button>
            );
          })}
        </motion.section>
      )}

      <div className="lib-controls glass">
        <GenreBar value={genre} onChange={setGenre} pillId="lib-genre-pill" />
        <div className="lib-row">
          <label className="lib-search">
            <FaSearch />
            <input
              className="input"
              placeholder="Search games…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Search games"
            />
          </label>
          <div className="chip-row">
            <button className={`chip ${platform === 'all' ? 'chip--active' : ''}`} onClick={() => setPlatform('all')}>All platforms</button>
            {PLATFORMS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`chip ${platform === id ? 'chip--active' : ''}`} onClick={() => setPlatform(id)}>
                <Icon /> {label}
              </button>
            ))}
          </div>
          <div className="lib-sort">
            {SORTS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`chip ${sort === id ? 'chip--active' : ''}`} onClick={() => setSort(id)}>
                <Icon /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lib-result-line">
        {activeGenre ? (
          <span className="lib-result-genre" style={{ '--g': activeGenre.color }}>
            <activeGenre.icon /> {activeGenre.label}
          </span>
        ) : <span className="lib-result-genre"><GiGamepad /> All genres</span>}
        <span>{visible.length} {visible.length === 1 ? 'game' : 'games'}</span>
      </div>

      <motion.div layout className="lib-grid">
        <AnimatePresence mode="popLayout">
          {visible.map(g => {
            const has = user.games.includes(g.id);
            return (
              <motion.article
                key={g.id}
                layout
                className={`lib-card glass ${has ? 'is-mine' : ''}`}
                style={{ '--from': g.from, '--to': g.to }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -5 }}
              >
                <GameArt game={g} className="lib-cover" iconClassName="lib-cover-icon">
                  <span className="lib-online"><span className="pulse-dot" /> {g.online.toLocaleString()}</span>
                  {has && <span className="lib-mine"><FaCheck /> In your games</span>}
                </GameArt>
                <div className="lib-body">
                  <h3 className="lib-name" title={g.name}>{g.name}</h3>
                  <div className="lib-genres">
                    {g.genres.map(id => {
                      const gn = getGenre(id);
                      return (
                        <button key={id} className="lib-genre" style={{ '--g': gn.color }} onClick={() => setGenre(id)}>
                          <gn.icon /> {gn.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="lib-foot">
                    <div className="lib-plats">
                      {g.platforms.map(pid => {
                        const pl = getPlatform(pid);
                        return <span key={pid} title={pl.label}><pl.icon /></span>;
                      })}
                    </div>
                    <div className="lib-actions">
                      <button className="icon-btn lib-room" onClick={() => navigate(`/rooms?game=${g.id}`)} aria-label={`Open ${g.name} room`} title="Open room">
                        <FaComments />
                      </button>
                      <button
                        className={`btn btn--sm ${has ? 'btn--success' : 'btn--primary'}`}
                        onClick={() => toggleGame(g)}
                        aria-label={has ? `Remove ${g.name}` : `Add ${g.name}`}
                      >
                        {has ? <><FaCheck /> Added</> : <><FaPlus /> Add</>}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <div className="lib-empty glass">
          <FaUsers />
          <h3>No games match</h3>
          <p>Try another genre or platform.</p>
        </div>
      )}
    </PageMotion>
  );
}

export default GameLibrary;
