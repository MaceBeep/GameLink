import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaBullhorn, FaComments, FaUserFriends, FaUsers, FaClock, FaFire, FaArrowRight,
  FaBolt, FaTrophy, FaPlay, FaUserPlus, FaCheck, FaHeadset,
} from 'react-icons/fa';
import { GiCrossedSwords, GiGamepad } from 'react-icons/gi';
import PageMotion, { stagger, rise } from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import { useApp } from '../context/AppContext';
import { GAMES, GENRES, PLAYERS, getGame } from '../data/catalog';
import './Home.css';

const STATS = [
  { label: 'Friends Online', value: 12, icon: FaUserFriends, tint: '#22c55e' },
  { label: 'Active Squads', value: 348, icon: FaUsers, tint: '#8b5cf6' },
  { label: 'Hours This Week', value: 26, icon: FaClock, tint: '#22d3ee' },
  { label: 'Win Streak', value: 7, icon: FaFire, tint: '#f97316' },
];

const ACTIONS = [
  { verb: 'is looking for a squad in', icon: FaBullhorn },
  { verb: 'just hit a new rank in', icon: FaTrophy },
  { verb: 'started streaming', icon: FaPlay },
  { verb: 'joined the voice lobby for', icon: FaHeadset },
  { verb: 'won a clutch round in', icon: GiCrossedSwords },
];

// Hand-picked mix across genres and platforms.
const HERO_IDS = ['apex', 'eldenring', 'dbd', 'gta5', 'cs2', 'eafc'];
const TRENDING_IDS = ['valorant', 'cs2', 'fortnite', 'dbd', 'mlbb', 'genshin', 'gta5', 'eldenring'];

const randomActivity = (id) => {
  const player = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
  const action = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
  const game = getGame(player.games[Math.floor(Math.random() * player.games.length)]);
  return { id, player, action, game, time: 'just now' };
};

function CountUp({ to, duration = 1200 }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, duration]);
  return value.toLocaleString();
}

function Home() {
  const { user, notify } = useApp();
  const navigate = useNavigate();
  const [feed, setFeed] = useState(() =>
    Array.from({ length: 5 }, (_, i) => ({ ...randomActivity(i), time: `${(i + 1) * 3}m ago` }))
  );
  const [invited, setInvited] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFeed(f => [randomActivity(Date.now()), ...f].slice(0, 6));
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const onlineFriends = PLAYERS.filter(p => p.status !== 'offline').slice(0, 6);
  const heroGames = HERO_IDS.map(getGame);

  const invite = (player) => {
    setInvited(list => [...list, player.id]);
    notify(`Squad invite sent to ${player.name}`, FaUserPlus);
  };

  return (
    <PageMotion>
      <section className="hero glass">
        <div className="hero-orb hero-orb--a" />
        <div className="hero-orb hero-orb--b" />
        <div className="hero-copy">
          <span className="hero-chip"><FaBolt /> Season 7 is live</span>
          <h1>
            Welcome back,<br />
            <span className="gradient-text">{user.username}</span>
          </h1>
          <p>3 of your squadmates are in game right now. Jump in, find a lobby, or forge a new team.</p>
          <div className="hero-actions">
            <button className="btn btn--primary" onClick={() => navigate('/lfg')}>
              <FaBullhorn /> Find a Squad
            </button>
            <button className="btn btn--ghost" onClick={() => navigate('/rooms')}>
              <FaComments /> Open Game Rooms
            </button>
          </div>
        </div>
        <div className="hero-orbit">
          {heroGames.map((g, i) => (
            <motion.div
              key={g.id}
              className="orbit-icon"
              title={g.name}
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.15, rotate: -6 }}
              onClick={() => navigate(`/rooms?game=${g.id}`)}
            >
              <GameArt game={g} className="orbit-art" />
            </motion.div>
          ))}
        </div>
      </section>

      <motion.section className="stats" variants={stagger} initial="hidden" animate="show">
        {STATS.map(({ label, value, icon: Icon, tint }) => (
          <motion.div key={label} className="stat glass" variants={rise} whileHover={{ y: -4 }}>
            <span className="stat-icon" style={{ color: tint, background: `${tint}22`, boxShadow: `0 0 24px -6px ${tint}` }}>
              <Icon />
            </span>
            <div>
              <div className="stat-value"><CountUp to={value} /></div>
              <div className="stat-label">{label}</div>
            </div>
          </motion.div>
        ))}
      </motion.section>

      <div className="section-head">
        <h3 className="section-title"><FaFire /> Trending Now</h3>
        <button className="btn btn--ghost btn--sm" onClick={() => navigate('/rooms')}>
          All rooms <FaArrowRight />
        </button>
      </div>

      <motion.section className="trending" variants={stagger} initial="hidden" animate="show">
        {TRENDING_IDS.map(getGame).map(g => {
          return (
            <motion.button
              key={g.id}
              className="trend-card"
              variants={rise}
              whileHover={{ y: -6 }}
              onClick={() => navigate(`/rooms?game=${g.id}`)}
              style={{ '--from': g.from, '--to': g.to }}
            >
              <GameArt game={g} className="trend-art" iconClassName="trend-icon">
                <span className="trend-join"><FaPlay /> Join room</span>
              </GameArt>
              <div className="trend-info">
                <span className="trend-name">{g.name}</span>
                <span className="trend-meta">
                  <span className="trend-genre">{g.genre}</span>
                  <span className="trend-online"><span className="pulse-dot" /> {g.online.toLocaleString()}</span>
                </span>
              </div>
            </motion.button>
          );
        })}
      </motion.section>

      <div className="section-head">
        <h3 className="section-title"><GiGamepad /> Browse by Genre</h3>
        <button className="btn btn--ghost btn--sm" onClick={() => navigate('/games')}>
          {GAMES.length} games <FaArrowRight />
        </button>
      </div>
      <motion.section className="home-genres" variants={stagger} initial="hidden" animate="show">
        {GENRES.map(({ id, label, icon: Icon, color }) => (
          <motion.button
            key={id}
            variants={rise}
            className="home-genre"
            style={{ '--g': color }}
            whileHover={{ y: -3 }}
            onClick={() => navigate(`/games?genre=${id}`)}
          >
            <span className="home-genre-icon"><Icon /></span>
            <span>{label}</span>
          </motion.button>
        ))}
      </motion.section>

      <section className="home-cols">
        <div className="glass panel">
          <div className="panel-head">
            <h3 className="section-title"><span className="pulse-dot" /> Live Activity</h3>
          </div>
          <div className="feed">
            <AnimatePresence initial={false}>
              {feed.map(({ id, player, action, game, time }) => {
                const ActionIcon = action.icon;
                return (
                  <motion.div
                    key={id}
                    layout
                    className="feed-item"
                    initial={{ opacity: 0, x: -20, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <Avatar name={player.name} colors={player.colors} size={38} status={player.status} />
                    <div className="feed-body">
                      <span><b>{player.name}</b> {action.verb} <b style={{ color: game.from }}>{game.name}</b></span>
                      <span className="feed-time"><ActionIcon /> {time}</span>
                    </div>
                    <GameArt game={game} className="game-icon feed-game" />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        <div className="glass panel">
          <div className="panel-head">
            <h3 className="section-title"><FaUserFriends /> Squadmates Online</h3>
            <span className="panel-count">{onlineFriends.length}</span>
          </div>
          <div className="friends">
            {onlineFriends.map(p => {
              const game = getGame(p.games[0]);
              const done = invited.includes(p.id);
              return (
                <div key={p.id} className="friend">
                  <Avatar name={p.name} colors={p.colors} size={40} status={p.status} />
                  <div className="friend-body">
                    <span className="friend-name">{p.name}</span>
                    <span className="friend-sub">{p.status === 'ingame' ? `Playing ${game.name}` : `Lv ${p.level} · ${p.rank}`}</span>
                  </div>
                  <button
                    className={`btn btn--sm ${done ? 'btn--success' : 'btn--ghost'}`}
                    disabled={done}
                    onClick={() => invite(p)}
                  >
                    {done ? <><FaCheck /> Sent</> : <><FaUserPlus /> Invite</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PageMotion>
  );
}

export default Home;
