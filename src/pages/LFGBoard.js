import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaPlus, FaTimes, FaTrophy, FaFire, FaCouch, FaHeadset, FaHourglassHalf, FaLock,
  FaCheck, FaSignOutAlt, FaBullhorn, FaMinus, FaUsers, FaLayerGroup,
} from 'react-icons/fa';
import { GiGamepad } from 'react-icons/gi';
import PageMotion from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import { useApp } from '../context/AppContext';
import GenreBar from '../components/GenreBar';
import Dropdown from '../components/Dropdown';
import { GAMES, GENRES, PLATFORMS, byOnline, findGame, getGame, getPlatform, gamesInGenre } from '../data/catalog';
import { INITIAL_POSTS } from '../data/community';
import './LFGBoard.css';

const EMPTY_FORM = { gameId: 'valorant', title: '', rank: '', size: 5, vibe: 'Competitive', platform: 'pc', mic: true };
const knownGame = (id) => (id && findGame(id) ? id : null);
// The post form's game picker shows this many games; searching narrows it down.
const PICK_MAX = 36;
const PLATFORM_OPTIONS = [{ id: 'all', label: 'All platforms' }, ...PLATFORMS.map(pl => ({ id: pl.id, label: pl.label, icon: pl.icon }))];
const VIBES = [{ id: 'All', label: 'Any vibe' }, { id: 'Competitive', icon: FaFire }, { id: 'Chill', icon: FaCouch }];

function LFGBoard() {
  const { user, notify } = useApp();
  const me = { id: 'me', name: user.username, colors: user.colors, avatar: user.avatar };
  const [params, setParams] = useSearchParams();
  // Deep links: /lfg?game=apex filters the board, /lfg?new=1&game=apex opens a prefilled post.
  // State starts from the link so the first render is already right.
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [joinedIds, setJoinedIds] = useState([]);
  const [gameFilter, setGameFilter] = useState(() => knownGame(params.get('game')) || 'all');
  const [genre, setGenre] = useState('all');
  const [vibe, setVibe] = useState('All');
  const [platform, setPlatform] = useState('all');
  const [modal, setModal] = useState(() => params.get('new') === '1');
  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, gameId: knownGame(params.get('game')) || EMPTY_FORM.gameId }));
  const [pickGenre, setPickGenre] = useState('all');
  const [pickQuery, setPickQuery] = useState('');

  // Links followed while already on this page (e.g. the "New squad" button in the top bar).
  useEffect(() => {
    const g = knownGame(params.get('game'));
    if (g) { setGameFilter(g); setGenre('all'); }
    if (params.get('new') === '1') {
      if (g) setForm(f => ({ ...f, gameId: g }));
      setModal(true);
      const next = new URLSearchParams(params);
      next.delete('new');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  // Only show games that actually have squads, so the filter bar stays short.
  const postedGames = [...new Set(posts.map(post => post.gameId))].map(getGame);
  const filterGames = postedGames.filter(g => genre === 'all' || g.genres.includes(genre));

  // Your games first, then the most active; the selected game always stays in view.
  const pickMatches = gamesInGenre(pickGenre)
    .filter(g => g.name.toLowerCase().includes(pickQuery.trim().toLowerCase()))
    .sort((a, b) => Number(user.games.includes(b.id)) - Number(user.games.includes(a.id)) || byOnline(a, b));
  const pickList = pickMatches.slice(0, PICK_MAX);
  const picked = findGame(form.gameId);
  if (picked && !pickList.includes(picked)) pickList.unshift(picked);

  const genreOptions = [
    { id: 'all', label: 'All genres' },
    ...GENRES.filter(gn => postedGames.some(g => g.genres.includes(gn.id))).map(gn => ({ id: gn.id, label: gn.label, icon: gn.icon })),
  ];
  const changeGenre = (id) => { setGenre(id); setGameFilter('all'); };
  const liveCount = posts.filter(p => p.startsIn === 'Now').length;
  const openSpots = posts.reduce((sum, p) => sum + Math.max(0, p.size - 1 - p.joined.length), 0);
  const filteredGame = gameFilter !== 'all' ? getGame(gameFilter) : null;
  // The filter bar lists games with squads, plus the one picked through a link.
  const barGames = filteredGame && !filterGames.some(g => g.id === filteredGame.id) ? [filteredGame, ...filterGames] : filterGames;

  const visible = posts.filter(post =>
    (genre === 'all' || getGame(post.gameId).genres.includes(genre)) &&
    (gameFilter === 'all' || post.gameId === gameFilter) &&
    (vibe === 'All' || post.vibe === vibe) &&
    (platform === 'all' || post.platform === platform)
  );

  const toggleJoin = (post) => {
    const isIn = joinedIds.includes(post.id);
    setJoinedIds(ids => (isIn ? ids.filter(i => i !== post.id) : [...ids, post.id]));
    notify(isIn ? `Left ${post.host.name}'s squad` : `Joined ${post.host.name}'s ${getGame(post.gameId).name} squad`, isIn ? FaSignOutAlt : FaCheck);
  };

  const submit = () => {
    if (!form.title.trim()) return;
    setPosts(list => [{
      ...form,
      id: Date.now(),
      title: form.title.trim(),
      rank: form.rank.trim() || 'Any',
      host: { ...me, isMe: true },
      joined: [],
      startsIn: 'Now',
    }, ...list]);
    setModal(false);
    setForm(EMPTY_FORM);
    setGameFilter('all');
    notify('Your squad post is live', FaBullhorn);
  };

  return (
    <PageMotion>
      <div className="lfg-top">
        <div>
          <h1 className="page-title"><FaBullhorn /> LFG Board</h1>
          <p className="page-sub lfg-sub">
            <span>{posts.length} squads recruiting</span>
            <span><span className="pulse-dot is-live" /> {liveCount} live now</span>
            <span>{openSpots} open spots</span>
          </p>
        </div>
        <button className="btn btn--primary" onClick={() => setModal(true)}><FaPlus /> Create Post</button>
      </div>

      <div className="lfg-filters">
        <div className="filter-row">
          <div className="segmented" role="group" aria-label="Vibe">
            {VIBES.map(({ id, label, icon: Icon }) => (
              <button key={id} className={vibe === id ? 'is-active' : ''} onClick={() => setVibe(id)} aria-pressed={vibe === id}>
                {vibe === id && <motion.span layoutId="vibe-pill" className="seg-pill" />}
                <span className="seg-label">{Icon && <Icon />} {label || id}</span>
              </button>
            ))}
          </div>
          <Dropdown label="Genre" icon={GiGamepad} value={genre} options={genreOptions} onChange={changeGenre} />
          <Dropdown label="Platform" icon={FaLayerGroup} value={platform} options={PLATFORM_OPTIONS} onChange={setPlatform} />
          <span className="lfg-count">{visible.length} {visible.length === 1 ? 'squad' : 'squads'}</span>
        </div>
        <div className="game-filter" role="group" aria-label="Game">
          <button className={`gf ${gameFilter === 'all' ? 'is-active' : ''}`} onClick={() => setGameFilter('all')} aria-pressed={gameFilter === 'all'}>
            <span className="gf-icon gf-all"><FaUsers /></span>
            <span>All games</span>
          </button>
          {barGames.map(g => (
            <button key={g.id} className={`gf ${gameFilter === g.id ? 'is-active' : ''}`} onClick={() => setGameFilter(g.id)} title={g.name} aria-pressed={gameFilter === g.id}>
              <GameArt game={g} className="gf-icon game-icon" />
              <span>{g.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="lfg-grid">
        <AnimatePresence mode="popLayout">
          {visible.map(post => {
            const game = getGame(post.gameId);
            const plat = getPlatform(post.platform);
            const PlatIcon = plat.icon;
            const isIn = joinedIds.includes(post.id);
            const crew = [post.host, ...post.joined, ...(isIn ? [me] : [])];
            const full = crew.length >= post.size;
            const isHost = post.host.isMe;
            return (
              <motion.article
                key={post.id}
                layout
                className={`squad glass ${isIn ? 'is-in' : ''}`}
                style={{ '--from': game.from, '--to': game.to }}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={{ y: -4 }}
              >
                <GameArt game={game} variant="hero" poster className="squad-strip" iconClassName="squad-strip-icon" />
                <div className="squad-body">
                  <div className="squad-head">
                    <span className="squad-game">{game.name}</span>
                    <span className={`squad-time ${post.startsIn === 'Now' ? 'is-now' : ''}`}>
                      {post.startsIn === 'Now' ? <span className="pulse-dot" /> : <FaHourglassHalf />}
                      {post.startsIn === 'Now' ? 'Live now' : `In ${post.startsIn}`}
                    </span>
                  </div>
                  <h3 className="squad-title">{post.title}</h3>
                  <div className="squad-tags">
                    <span><FaTrophy /> {post.rank}</span>
                    <span><PlatIcon /> {plat.label}</span>
                    <span className={`squad-vibe is-${post.vibe.toLowerCase()}`}>
                      {post.vibe === 'Competitive' ? <FaFire /> : <FaCouch />} {post.vibe}
                    </span>
                    {post.mic && <span><FaHeadset /> Mic</span>}
                  </div>
                  <div className="squad-foot">
                    <div className="slots">
                      {Array.from({ length: post.size }, (_, i) => {
                        const member = crew[i];
                        return member ? (
                          <motion.span key={`${member.id}-${i}`} className="slot" title={member.name} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <Avatar name={member.name} colors={member.colors} size={32} src={member.avatar} />
                            {i === 0 && <span className="slot-crown"><FaTrophy /></span>}
                          </motion.span>
                        ) : (
                          <span key={`empty-${i}`} className="slot slot--empty"><FaPlus /></span>
                        );
                      })}
                      <span className="slot-count">{crew.length}/{post.size}</span>
                    </div>
                    {isHost ? (
                      <span className="host-badge">Your post</span>
                    ) : (
                      <button
                        className={`btn btn--sm ${isIn ? 'btn--success' : full ? 'btn--ghost' : 'btn--primary'}`}
                        disabled={full && !isIn}
                        onClick={() => toggleJoin(post)}
                      >
                        {isIn ? <><FaCheck /> Joined</> : full ? <><FaLock /> Full</> : <><FaPlus /> Join</>}
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <div className="lfg-empty glass">
          <FaBullhorn />
          <h3>{filteredGame ? `No ${filteredGame.name} squads yet` : 'No squads match these filters'}</h3>
          <p>Be the first. Post one and let the squad come to you.</p>
          <button
            className="btn btn--primary"
            onClick={() => { if (filteredGame) setForm(f => ({ ...f, gameId: filteredGame.id })); setModal(true); }}
          >
            <FaPlus /> Create Post
          </button>
        </div>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal(false)}>
            <motion.div
              className="modal"
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-head">
                <h3><FaBullhorn /> New Squad Post</h3>
                <button className="icon-btn" onClick={() => setModal(false)} aria-label="Close"><FaTimes /></button>
              </div>

              <label className="field-label">Game</label>
              <input
                className="input game-pick-search"
                placeholder={`Search ${GAMES.length} games…`}
                value={pickQuery}
                onChange={e => setPickQuery(e.target.value)}
                aria-label="Search games"
              />
              <GenreBar value={pickGenre} onChange={setPickGenre} pillId="pick-genre-pill" />
              <div className="game-pick">
                {pickList.length === 0 && <span className="game-pick-empty">No games found</span>}
                {pickList.map(g => (
                  <button
                    key={g.id}
                    className={`game-pick-item ${form.gameId === g.id ? 'is-active' : ''}`}
                    style={{ '--from': g.from }}
                    onClick={() => setForm({ ...form, gameId: g.id })}
                    title={g.name}
                  >
                    <GameArt game={g} poster className="game-icon" />
                  </button>
                ))}
              </div>
              {pickMatches.length > PICK_MAX && (
                <span className="game-pick-more">Showing {PICK_MAX} of {pickMatches.length}. Search to find the rest.</span>
              )}
              <span className="game-pick-name">{getGame(form.gameId).name}</span>

              <label className="field-label">What are you looking for?</label>
              <input className="input" placeholder="e.g. Need 2 for ranked, good comms" value={form.title} maxLength={70} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />

              <div className="modal-row">
                <div>
                  <label className="field-label">Rank requirement</label>
                  <input className="input" placeholder="Any" value={form.rank} onChange={e => setForm({ ...form, rank: e.target.value })} />
                </div>
                <div>
                  <label className="field-label">Squad size</label>
                  <div className="stepper">
                    <button onClick={() => setForm({ ...form, size: Math.max(2, form.size - 1) })} aria-label="Fewer"><FaMinus /></button>
                    <span>{form.size}</span>
                    <button onClick={() => setForm({ ...form, size: Math.min(10, form.size + 1) })} aria-label="More"><FaPlus /></button>
                  </div>
                </div>
              </div>

              <label className="field-label">Vibe</label>
              <div className="vibe-pick">
                {[{ id: 'Competitive', icon: FaFire }, { id: 'Chill', icon: FaCouch }].map(({ id, icon: Icon }) => (
                  <button key={id} className={`vibe-option vibe-option--${id.toLowerCase()} ${form.vibe === id ? 'is-active' : ''}`} onClick={() => setForm({ ...form, vibe: id })}>
                    <Icon /> {id}
                  </button>
                ))}
              </div>

              <label className="field-label">Platform</label>
              <div className="chip-row">
                {PLATFORMS.map(({ id, label, icon: Icon }) => (
                  <button key={id} className={`chip ${form.platform === id ? 'chip--active' : ''}`} onClick={() => setForm({ ...form, platform: id })}>
                    <Icon /> {label}
                  </button>
                ))}
              </div>

              <button className={`mic-toggle ${form.mic ? 'is-on' : ''}`} onClick={() => setForm({ ...form, mic: !form.mic })}>
                <FaHeadset /> Mic required
                <span className="switch"><motion.span layout className="switch-knob" /></span>
              </button>

              <button className="btn btn--primary modal-submit" disabled={!form.title.trim()} onClick={submit}>
                <FaBullhorn /> Post to LFG Board
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageMotion>
  );
}

export default LFGBoard;
