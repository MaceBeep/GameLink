import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaSearch, FaUserPlus, FaUserCheck, FaComments, FaTrophy, FaTimes, FaUsers } from 'react-icons/fa';
import PageMotion from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import { useApp } from '../context/AppContext';
import { PLATFORMS, PLAY_STYLES, PLAYERS, getGame, getPlatform } from '../data/catalog';
import './Players.css';

const SORTS = [
  { id: 'match', label: 'Best match' },
  { id: 'level', label: 'Highest level' },
  { id: 'online', label: 'Online first' },
];

const STATUS_RANK = { online: 0, ingame: 1, away: 2, dnd: 3, offline: 4 };
const STATUS_LABEL = { online: 'Online', ingame: 'In game', away: 'Away', dnd: 'Busy', offline: 'Offline' };

function MatchRing({ value, color }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="match-ring" title={`${value}% match`}>
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} className="ring-bg" />
        <motion.circle
          cx="28" cy="28" r={r}
          className="ring-fg"
          stroke={color}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <span>{value}<small>%</small></span>
    </div>
  );
}

function Players() {
  const { notify } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');
  const [platform, setPlatform] = useState('all');
  const [style, setStyle] = useState('all');
  const [sort, setSort] = useState('match');
  const [connected, setConnected] = useState([]);

  useEffect(() => { setSearch(params.get('q') || ''); }, [params]);

  const q = search.trim().toLowerCase();
  const list = PLAYERS
    .filter(p =>
      (!q || p.name.toLowerCase().includes(q) || p.games.some(id => getGame(id).name.toLowerCase().includes(q))) &&
      (platform === 'all' || p.platform === platform) &&
      (style === 'all' || p.style === style)
    )
    .sort((a, b) => {
      if (sort === 'level') return b.level - a.level;
      if (sort === 'online') return STATUS_RANK[a.status] - STATUS_RANK[b.status];
      return b.match - a.match;
    });

  const connect = (player) => {
    setConnected(c => [...c, player.id]);
    notify(`Friend request sent to ${player.name}`, FaUserPlus);
  };

  const clearFilters = () => { setSearch(''); setPlatform('all'); setStyle('all'); };

  return (
    <PageMotion>
      <h1 className="page-title"><FaUsers className="gradient-icon-cool" /> Find Players</h1>
      <p className="page-sub">Gamers ranked by how well they match your games, platforms and play style.</p>

      <div className="players-controls glass">
        <div className="players-search">
          <FaSearch />
          <input placeholder="Search by name or game..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button onClick={() => setSearch('')} aria-label="Clear"><FaTimes /></button>}
        </div>
        <div className="players-filter-row">
          <div className="chip-row">
            <button className={`chip ${platform === 'all' ? 'chip--active' : ''}`} onClick={() => setPlatform('all')}>All</button>
            {PLATFORMS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`chip ${platform === id ? 'chip--active' : ''}`} onClick={() => setPlatform(id)}>
                <Icon /> {label}
              </button>
            ))}
          </div>
          <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
            {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        <div className="chip-row">
          <button className={`chip ${style === 'all' ? 'chip--active' : ''}`} onClick={() => setStyle('all')}>Any style</button>
          {PLAY_STYLES.map(({ id, icon: Icon }) => (
            <button key={id} className={`chip ${style === id ? 'chip--active' : ''}`} onClick={() => setStyle(id)}>
              <Icon /> {id}
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="players-grid">
        <AnimatePresence mode="popLayout">
          {list.map(player => {
            const plat = getPlatform(player.platform);
            const PlatIcon = plat.icon;
            const StyleIcon = PLAY_STYLES.find(s => s.id === player.style).icon;
            const isFriend = connected.includes(player.id);
            const main = getGame(player.games[0]);
            return (
              <motion.article
                key={player.id}
                layout
                className="pcard glass"
                style={{ '--c1': player.colors[0], '--c2': player.colors[1] }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -6 }}
              >
                <div className="pcard-banner">
                  <GameArt game={main} variant="hero" className="pcard-banner-art" iconClassName="pcard-banner-icon" />
                  <span className={`pcard-status st-${player.status}`}>{STATUS_LABEL[player.status]}</span>
                  <MatchRing value={player.match} color={player.match >= 85 ? '#22c55e' : player.match >= 75 ? '#fbbf24' : '#a9a9c2'} />
                </div>
                <div className="pcard-avatar">
                  <Avatar name={player.name} colors={player.colors} size={72} status={player.status} level={player.level} />
                </div>
                <h3 className="pcard-name">{player.name}</h3>
                <div className="pcard-meta">
                  <span><FaTrophy /> {player.rank}</span>
                  <span><PlatIcon /> {plat.label}</span>
                  <span><StyleIcon /> {player.style}</span>
                </div>
                <div className="pcard-games">
                  {player.games.map(id => {
                    const g = getGame(id);
                    return (
                      <Link key={id} to={`/games/${id}`} className="pcard-game" title={`Open ${g.name}`}>
                        <GameArt game={g} variant="cover" className="game-icon" />
                        <span className="pcard-game-name">{g.name}</span>
                        <span className="pcard-game-genre">{g.genre}</span>
                      </Link>
                    );
                  })}
                </div>
                <div className="pcard-actions">
                  <button
                    className={`btn btn--sm ${isFriend ? 'btn--success' : 'btn--primary'}`}
                    disabled={isFriend}
                    onClick={() => connect(player)}
                  >
                    {isFriend ? <><FaUserCheck /> Requested</> : <><FaUserPlus /> Connect</>}
                  </button>
                  <button className="btn btn--sm btn--ghost" onClick={() => navigate(`/rooms?game=${player.games[0]}`)} title={`Meet in the ${main.name} room`} aria-label={`Meet ${player.name} in the ${main.name} room`}>
                    <FaComments />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {list.length === 0 && (
        <div className="players-empty glass">
          <FaSearch />
          <h3>No players found</h3>
          <p>Try a different name, game or filter.</p>
          <button className="btn btn--ghost" onClick={clearFilters}>Clear filters</button>
        </div>
      )}
    </PageMotion>
  );
}

export default Players;
