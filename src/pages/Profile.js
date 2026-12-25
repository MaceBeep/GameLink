import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaEdit, FaSave, FaTimes, FaGamepad, FaChartLine, FaClock, FaUserFriends,
  FaBolt, FaLock, FaCheck, FaPalette, FaTrophy, FaCamera, FaTrash, FaImage, FaExclamationTriangle,
  FaSearch, FaPlus,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import {
  GiTrophyCup, GiCrown, GiDiamondTrophy, GiLaurelsTrophy, GiShield, GiFlame,
  GiTreasureMap, GiStarMedal, GiSpellBook, GiAchievement,
} from 'react-icons/gi';
import PageMotion, { stagger, rise } from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import GameCard from '../components/GameCard';
import { useApp } from '../context/AppContext';
import GenreBar from '../components/GenreBar';
import { GAMES, PLATFORMS, PLAY_STYLES, STATUSES, findGame, gamesInGenre, isWebGameId } from '../data/catalog';
import { cropImage } from '../utils/image';
import './Profile.css';

// The game picker shows this many cards at a time.
const PICK_PAGE = 60;

const PROFILE_STATS = [
  { label: 'Matches', value: '1,284', icon: FaGamepad },
  { label: 'Win rate', value: '58%', icon: FaChartLine },
  { label: 'Hours', value: '912', icon: FaClock },
  { label: 'Friends', value: '86', icon: FaUserFriends },
];

// Hours played per day this week (sample data).
const WEEK = [
  { day: 'Mon', hours: 2.5 }, { day: 'Tue', hours: 4 }, { day: 'Wed', hours: 1.5 }, { day: 'Thu', hours: 5 },
  { day: 'Fri', hours: 6.5 }, { day: 'Sat', hours: 4.5 }, { day: 'Sun', hours: 2 },
];
const maxHours = Math.max(...WEEK.map(d => d.hours));
const totalHours = WEEK.reduce((sum, d) => sum + d.hours, 0);

const ACHIEVEMENTS = [
  { name: 'First Blood', desc: 'Win your first squad match', icon: GiTrophyCup, color: '#fbbf24', unlocked: true },
  { name: 'Squad Leader', desc: 'Create 10 LFG posts that filled up', icon: GiCrown, color: '#f97316', unlocked: true },
  { name: 'On Fire', desc: 'Win 7 matches in a row', icon: GiFlame, color: '#ef4444', unlocked: true },
  { name: 'Guardian', desc: 'Play 50 matches as support', icon: GiShield, color: '#22d3ee', unlocked: true },
  { name: 'Rising Star', desc: 'Reach level 20', icon: GiStarMedal, color: '#a855f7', unlocked: true },
  { name: 'Explorer', desc: 'Join rooms for 5 different games', icon: GiTreasureMap, color: '#22c55e', unlocked: true },
  { name: 'Diamond Hands', desc: 'Reach Diamond rank in any game', icon: GiDiamondTrophy, color: '#60a5fa', unlocked: false },
  { name: 'Champion', desc: 'Win a ForgeLink tournament', icon: GiLaurelsTrophy, color: '#fbbf24', unlocked: false },
  { name: 'Lore Master', desc: 'Finish 10 story campaigns', icon: GiSpellBook, color: '#c084fc', unlocked: false },
  { name: 'Completionist', desc: 'Unlock every achievement', icon: GiAchievement, color: '#f472b6', unlocked: false },
];

const THEMES = [
  ['#7c3aed', '#ec4899'],
  ['#22d3ee', '#3b82f6'],
  ['#f97316', '#ef4444'],
  ['#22c55e', '#0d9488'],
  ['#fbbf24', '#f97316'],
  ['#64748b', '#0f172a'],
];

const toggle = (list, value) => (list.includes(value) ? list.filter(v => v !== value) : [...list, value]);

function Profile() {
  const { user, setUser, notify } = useApp();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);
  const avatarInput = useRef(null);
  const bannerInput = useRef(null);

  const view = editing ? draft : user;
  // Without an uploaded banner, the profile wears the art of its games (real key art first).
  const myGames = view.games.map(findGame).filter(Boolean);
  const bannerGame = myGames.find(g => g.hero) || myGames[0] || null;
  const [gameGenre, setGameGenre] = useState('all');
  const [gameQuery, setGameQuery] = useState('');
  const [pickLimit, setPickLimit] = useState(PICK_PAGE);
  useEffect(() => { setPickLimit(PICK_PAGE); }, [gameGenre, gameQuery]);

  // In edit mode: filter by genre + search, and keep saved games first (sorted on the
  // saved list, not the draft, so cards don't jump around while you click them).
  // Games added through "search every game" aren't in the catalog, so they're listed first.
  const webPicks = user.games.filter(isWebGameId).map(findGame)
    .filter(g => g && (gameGenre === 'all' || g.genres.includes(gameGenre)));
  const pickable = [...webPicks, ...gamesInGenre(gameGenre)]
    .filter(g => g.name.toLowerCase().includes(gameQuery.trim().toLowerCase()))
    .sort((a, b) => Number(user.games.includes(b.id)) - Number(user.games.includes(a.id)));

  const applyImage = (field, value, message) => {
    if (editing) {
      setDraft(d => ({ ...d, [field]: value }));
    } else {
      setUser(u => ({ ...u, [field]: value }));
      notify(message, FaImage);
    }
  };

  const upload = async (e, field, size, message) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      applyImage(field, await cropImage(file, size), message);
    } catch (err) {
      notify(err.message, FaExclamationTriangle);
    }
  };
  const xpPct = Math.round((user.xp / user.xpNext) * 100);
  const unlocked = ACHIEVEMENTS.filter(a => a.unlocked).length;

  const startEdit = () => { setDraft(user); setEditing(true); };
  const cancel = () => setEditing(false);
  const save = () => {
    setUser({ ...draft, username: draft.username.trim() || user.username });
    setEditing(false);
    notify('Profile saved', FaCheck);
  };

  const setStatus = (status) => {
    setUser(u => ({ ...u, status }));
    setDraft(d => ({ ...d, status }));
    notify(`Status set to ${STATUSES.find(s => s.id === status).label}`, FaBolt);
  };

  return (
    <PageMotion>
      <section className="profile-hero glass">
        <input ref={avatarInput} type="file" accept="image/*" hidden onChange={e => upload(e, 'avatar', { width: 256, height: 256 }, 'Profile picture updated')} />
        <input ref={bannerInput} type="file" accept="image/*" hidden onChange={e => upload(e, 'banner', { width: 1500, height: 340 }, 'Banner updated')} />

        <div
          className={`profile-banner ${view.banner ? 'has-custom' : bannerGame ? 'has-game' : ''}`}
          style={{ '--c1': view.colors[0], '--c2': view.colors[1], background: `linear-gradient(120deg, ${view.colors[0]}, ${view.colors[1]})` }}
        >
          {view.banner ? (
            <img className="banner-img" src={view.banner} alt="" />
          ) : bannerGame ? (
            <GameArt game={bannerGame} variant="hero" ambient className="banner-art" iconClassName="banner-art-icon" />
          ) : (
            <div className="banner-pattern" />
          )}
          <div className="banner-shade" />
          {!view.banner && bannerGame && (
            <span className="banner-credit"><FaGamepad /> {bannerGame.name} theme · upload your own banner any time</span>
          )}
          <div className="banner-tools">
            <button className="media-btn" onClick={() => bannerInput.current.click()}>
              <FaImage /> {view.banner ? 'Change banner' : 'Upload banner'}
            </button>
            {view.banner && (
              <button className="media-btn" onClick={() => applyImage('banner', null, 'Banner removed')} aria-label="Remove banner">
                <FaTrash />
              </button>
            )}
          </div>
        </div>

        <div className="profile-main">
          <div className="profile-avatar">
            <Avatar name={view.username} colors={view.colors} size={112} status={view.status} src={view.avatar} />
            <button className="avatar-edit" onClick={() => avatarInput.current.click()} aria-label="Change profile picture">
              <FaCamera />
              <span>Change</span>
            </button>
            {view.avatar && (
              <button className="avatar-remove" onClick={() => applyImage('avatar', null, 'Profile picture removed')} aria-label="Remove profile picture">
                <FaTrash />
              </button>
            )}
            <span className="level-badge"><FaBolt /> {user.level}</span>
          </div>

          <div className="profile-id">
            {editing ? (
              <input
                className="input name-input"
                value={draft.username}
                maxLength={20}
                onChange={e => setDraft({ ...draft, username: e.target.value })}
              />
            ) : (
              <h1>{user.username}</h1>
            )}
            {editing ? (
              <input
                className="input"
                value={draft.tagline}
                maxLength={80}
                onChange={e => setDraft({ ...draft, tagline: e.target.value })}
              />
            ) : (
              <p className="tagline">{user.tagline}</p>
            )}
            <div className="status-row">
              {STATUSES.map(s => (
                <button
                  key={s.id}
                  className={`status-chip ${user.status === s.id ? 'is-active' : ''}`}
                  onClick={() => setStatus(s.id)}
                >
                  <span className={`dot status--${s.id}`} /> {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="profile-buttons">
            {editing ? (
              <>
                <button className="btn btn--ghost" onClick={cancel}><FaTimes /> Cancel</button>
                <button className="btn btn--primary" onClick={save}><FaSave /> Save</button>
              </>
            ) : (
              <button className="btn btn--ghost" onClick={startEdit}><FaEdit /> Edit Profile</button>
            )}
          </div>
        </div>

        {editing && (
          <div className="theme-picker">
            <span><FaPalette /> Profile color</span>
            {THEMES.map(t => (
              <button
                key={t.join()}
                className={`theme-swatch ${draft.colors.join() === t.join() ? 'is-active' : ''}`}
                style={{ background: `linear-gradient(135deg, ${t[0]}, ${t[1]})` }}
                onClick={() => setDraft({ ...draft, colors: t })}
                aria-label="Choose color"
              />
            ))}
          </div>
        )}
      </section>

      <section className="profile-top">
        <div className="xp-card glass">
          <div className="xp-head">
            <span className="xp-title"><FaBolt /> Level {user.level}</span>
            <span className="xp-nums">{user.xp.toLocaleString()} / {user.xpNext.toLocaleString()} XP</span>
          </div>
          <div className="xp-bar">
            <motion.div className="xp-bar-fill" initial={{ width: 0 }} animate={{ width: `${xpPct}%` }} transition={{ duration: 1.4, ease: 'easeOut' }} />
          </div>
          <span className="xp-hint">{(user.xpNext - user.xp).toLocaleString()} XP to Level {user.level + 1}</span>

          <dl className="pstats">
            {PROFILE_STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="pstat">
                <dt><Icon /> {label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="glass panel week">
          <div className="panel-head">
            <h3 className="section-title small">This week</h3>
            <span className="week-total"><FaClock /> {totalHours}h played</span>
          </div>
          <div className="week-chart" role="img" aria-label={`Hours played this week: ${WEEK.map(d => `${d.day} ${d.hours}`).join(', ')}`}>
            {WEEK.map(({ day, hours }, i) => (
              <div key={day} className={`week-col ${hours === maxHours ? 'is-best' : ''}`}>
                <span className="week-track">
                  <motion.span
                    className="week-bar"
                    initial={{ height: 0 }}
                    animate={{ height: `${(hours / maxHours) * 100}%` }}
                    transition={{ duration: 0.7, delay: 0.2 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="week-tip">{hours}h</span>
                  </motion.span>
                </span>
                <small>{day}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-head">
        <h3 className="section-title"><FaTrophy /> Achievements</h3>
        <div className="ach-progress">
          <span className="ach-count"><b>{unlocked}</b> / {ACHIEVEMENTS.length} unlocked</span>
          <span className="ach-bar"><motion.span initial={{ width: 0 }} animate={{ width: `${(unlocked / ACHIEVEMENTS.length) * 100}%` }} transition={{ duration: 1.2, ease: 'easeOut' }} /></span>
        </div>
      </div>
      <motion.section className="achievements" variants={stagger} initial="hidden" animate="show">
        {ACHIEVEMENTS.map(({ name, desc, icon: Icon, color, unlocked: isOn }) => (
          <motion.div
            key={name}
            className={`badge ${isOn ? '' : 'is-locked'}`}
            variants={rise}
            whileHover={{ y: -6, rotate: isOn ? -3 : 0 }}
            style={{ '--c': color }}
          >
            <div className="badge-hex">
              <Icon />
              {!isOn && <FaLock className="badge-lock" />}
            </div>
            <span className="badge-text">
              <span className="badge-name">{name}</span>
              <span className="badge-tip">{desc}</span>
            </span>
          </motion.div>
        ))}
      </motion.section>

      <section className="profile-cols">
        <div className="glass panel">
          <h3 className="section-title small">Platforms</h3>
          <div className="platform-grid">
            {PLATFORMS.map(({ id, label, icon: Icon }) => {
              const on = view.platforms.includes(id);
              return (
                <button
                  key={id}
                  className={`platform-tile ${on ? 'is-on' : ''} ${editing ? 'is-editable' : ''}`}
                  onClick={() => editing && setDraft({ ...draft, platforms: toggle(draft.platforms, id) })}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass panel">
          <h3 className="section-title small">Play Style</h3>
          <div className="chip-row">
            {PLAY_STYLES.filter(s => editing || view.playStyles.includes(s.id)).map(({ id, icon: Icon }) => (
              <button
                key={id}
                className={`chip ${view.playStyles.includes(id) ? 'chip--active' : ''}`}
                onClick={() => editing && setDraft({ ...draft, playStyles: toggle(draft.playStyles, id) })}
              >
                <Icon /> {id}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="section-head">
        <h3 className="section-title">
          <FaGamepad /> {editing ? 'Pick Your Games' : 'My Games'}
          {!editing && <span className="section-count">{user.games.length}</span>}
        </h3>
        {editing ? (
          <span className="my-games-count">{draft.games.length} selected</span>
        ) : (
          <Link to="/games" className="btn btn--ghost btn--sm"><FaPlus /> Browse library</Link>
        )}
      </div>
      {editing && (
        <div className="my-games-tools glass">
          <label className="my-games-search">
            <FaSearch />
            <input className="input" placeholder={`Search ${GAMES.length} games…`} value={gameQuery} onChange={e => setGameQuery(e.target.value)} aria-label="Search games" />
          </label>
          <GenreBar value={gameGenre} onChange={setGameGenre} pillId="profile-genre-pill" />
        </div>
      )}
      {editing ? (
        <section className="game-picker" aria-label="Pick your games">
          {pickable.length === 0 && (
            <p className="game-picker-empty">
              No games in the library match “{gameQuery}”.{' '}
              <Link to={`/games?q=${encodeURIComponent(gameQuery.trim())}`}>Search every game for it</Link>
            </p>
          )}
          {pickable.slice(0, pickLimit).map(g => {
            const on = draft.games.includes(g.id);
            return (
              <button
                key={g.id}
                className={`pick-card ${on ? 'is-on' : ''}`}
                style={{ '--from': g.from, '--to': g.to }}
                aria-pressed={on}
                onClick={() => setDraft({ ...draft, games: toggle(draft.games, g.id) })}
              >
                <span className="pick-card-cover">
                  <GameArt game={g} variant="cover" poster className="pick-card-art" />
                  <span className="pick-card-check">{on ? <FaCheck /> : <FaPlus />}</span>
                </span>
                <span className="pick-card-name">{g.name}</span>
              </button>
            );
          })}
          {pickable.length > pickLimit && (
            <button className="btn btn--ghost game-picker-more" onClick={() => setPickLimit(n => n + PICK_PAGE)}>
              Show more games <small>{pickable.length - pickLimit} left</small>
            </button>
          )}
        </section>
      ) : (
        <section className="my-games-grid">
          {myGames.map(g => <GameCard key={g.id} game={g} />)}
          <Link to="/games" className="my-games-add">
            <span><FaPlus /></span>
            Add games
            <small>{GAMES.length} in the library</small>
          </Link>
        </section>
      )}
    </PageMotion>
  );
}

export default Profile;
