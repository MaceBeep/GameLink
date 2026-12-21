import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaPlus, FaTimes, FaTrophy, FaFire, FaCouch, FaHeadset, FaHourglassHalf, FaLock,
  FaCheck, FaSignOutAlt, FaBullhorn, FaMinus, FaUsers,
} from 'react-icons/fa';
import PageMotion from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import { useApp } from '../context/AppContext';
import GenreBar from '../components/GenreBar';
import { GAMES, PLATFORMS, PLAYERS, getGame, getPlatform, gamesInGenre } from '../data/catalog';
import './LFGBoard.css';

const p = (id) => PLAYERS.find(x => x.id === id);

const INITIAL_POSTS = [
  { id: 1, gameId: 'valorant', host: p(1), title: 'Ranked push to Ascendant, need 2 with comms', rank: 'Diamond+', size: 5, joined: [p(3), p(8)], vibe: 'Competitive', platform: 'pc', mic: true, startsIn: 'Now' },
  { id: 2, gameId: 'genshin', host: p(2), title: 'Weekly bosses co-op, AR 50+ welcome', rank: 'AR 50+', size: 4, joined: [p(9)], vibe: 'Chill', platform: 'pc', mic: false, startsIn: '10 min' },
  { id: 3, gameId: 'mlbb', host: p(3), title: 'Mythic grind, need tank and roamer', rank: 'Legend+', size: 5, joined: [p(9), p(1), p(5)], vibe: 'Competitive', platform: 'mobile', mic: true, startsIn: 'Now' },
  { id: 4, gameId: 'minecraft', host: p(4), title: 'Fresh survival SMP, builders and redstone nerds', rank: 'Any', size: 8, joined: [p(6), p(2)], vibe: 'Chill', platform: 'pc', mic: false, startsIn: '30 min' },
  { id: 5, gameId: 'apex', host: p(5), title: 'Diamond ranked trios, looking for an IGL', rank: 'Diamond', size: 3, joined: [p(8), p(1)], vibe: 'Competitive', platform: 'playstation', mic: true, startsIn: '5 min' },
  { id: 6, gameId: 'rocketleague', host: p(7), title: 'Casual 2v2s, just vibing tonight', rank: 'Gold+', size: 2, joined: [], vibe: 'Chill', platform: 'playstation', mic: false, startsIn: 'Now' },
  { id: 7, gameId: 'phasmophobia', host: p(11), title: 'Nightmare difficulty ghost hunt, brave souls only', rank: 'Lvl 50+', size: 4, joined: [p(6)], vibe: 'Chill', platform: 'pc', mic: true, startsIn: '15 min' },
  { id: 8, gameId: 'lethalcompany', host: p(11), title: 'Scrap run with chaos energy, proximity chat', rank: 'Any', size: 4, joined: [p(4), p(1)], vibe: 'Chill', platform: 'pc', mic: true, startsIn: 'Now' },
  { id: 9, gameId: 'mariokart', host: p(12), title: '150cc online cups, friend code in chat', rank: 'Any', size: 4, joined: [p(6)], vibe: 'Chill', platform: 'switch', mic: false, startsIn: 'Now' },
  { id: 10, gameId: 'tekken8', host: p(13), title: 'FT5 sets, want to lab punishes after', rank: 'Garyu+', size: 2, joined: [], vibe: 'Competitive', platform: 'playstation', mic: true, startsIn: '20 min' },
  { id: 11, gameId: 'rust', host: p(14), title: 'Wipe day zerg, need farmers and a builder', rank: 'Any', size: 6, joined: [p(8), p(5)], vibe: 'Competitive', platform: 'xbox', mic: true, startsIn: '1 hr' },
  { id: 12, gameId: 'pubgm', host: p(3), title: 'Conqueror push squad, Erangel only', rank: 'Ace+', size: 4, joined: [p(9)], vibe: 'Competitive', platform: 'mobile', mic: true, startsIn: 'Now' },
];

const EMPTY_FORM = { gameId: 'valorant', title: '', rank: '', size: 5, vibe: 'Competitive', platform: 'pc', mic: true };

function LFGBoard() {
  const { user, notify } = useApp();
  const me = { id: 'me', name: user.username, colors: user.colors, avatar: user.avatar };
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [joinedIds, setJoinedIds] = useState([]);
  const [gameFilter, setGameFilter] = useState('all');
  const [genre, setGenre] = useState('all');
  const [vibe, setVibe] = useState('All');
  const [platform, setPlatform] = useState('all');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pickGenre, setPickGenre] = useState('all');
  const [pickQuery, setPickQuery] = useState('');

  // Only show games that actually have squads, so the filter bar stays short.
  const postedGames = [...new Set(posts.map(post => post.gameId))].map(getGame);
  const filterGames = postedGames.filter(g => genre === 'all' || g.genres.includes(genre));

  const pickList = gamesInGenre(pickGenre).filter(g => g.name.toLowerCase().includes(pickQuery.trim().toLowerCase()));

  const changeGenre = (id) => { setGenre(id); setGameFilter('all'); };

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
          <h1 className="page-title"><FaBullhorn className="gradient-icon" /> LFG Board</h1>
          <p className="page-sub">{posts.length} squads recruiting right now. Find yours.</p>
        </div>
        <button className="btn btn--primary" onClick={() => setModal(true)}><FaPlus /> Create Post</button>
      </div>

      <div className="lfg-filters glass">
        <GenreBar value={genre} onChange={changeGenre} games={postedGames} pillId="lfg-genre-pill" hideEmpty />
        <div className="game-filter">
          <button className={`gf ${gameFilter === 'all' ? 'is-active' : ''}`} onClick={() => setGameFilter('all')}>
            <span className="gf-icon gf-all"><FaUsers /></span>
            <span>All</span>
          </button>
          {filterGames.map(g => (
            <button key={g.id} className={`gf ${gameFilter === g.id ? 'is-active' : ''}`} onClick={() => setGameFilter(g.id)} title={g.name}>
              <GameArt game={g} className="gf-icon game-icon" />
              <span>{g.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
        <div className="filter-row">
          <div className="segmented">
            {['All', 'Competitive', 'Chill'].map(v => (
              <button key={v} className={vibe === v ? 'is-active' : ''} onClick={() => setVibe(v)}>
                {vibe === v && <motion.span layoutId="vibe-pill" className="seg-pill" />}
                <span className="seg-label">
                  {v === 'Competitive' && <FaFire />}{v === 'Chill' && <FaCouch />} {v}
                </span>
              </button>
            ))}
          </div>
          <div className="chip-row">
            <button className={`chip ${platform === 'all' ? 'chip--active' : ''}`} onClick={() => setPlatform('all')}>All platforms</button>
            {PLATFORMS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`chip ${platform === id ? 'chip--active' : ''}`} onClick={() => setPlatform(id)} title={label}>
                <Icon /> {label}
              </button>
            ))}
          </div>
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
                <GameArt game={game} className="squad-strip" iconClassName="squad-strip-icon" />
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
                    <span className="tag"><FaTrophy /> {post.rank}</span>
                    <span className="tag"><PlatIcon /> {plat.label}</span>
                    <span className={`tag tag--${post.vibe.toLowerCase()}`}>
                      {post.vibe === 'Competitive' ? <FaFire /> : <FaCouch />} {post.vibe}
                    </span>
                    {post.mic && <span className="tag"><FaHeadset /> Mic on</span>}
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
          <h3>No squads match these filters</h3>
          <p>Be the first. Post one and let the squad come to you.</p>
          <button className="btn btn--primary" onClick={() => setModal(true)}><FaPlus /> Create Post</button>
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
                    <GameArt game={g} className="game-icon" />
                  </button>
                ))}
              </div>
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
