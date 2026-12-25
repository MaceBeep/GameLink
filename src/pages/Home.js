import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaBullhorn, FaUserFriends, FaClock, FaFire, FaArrowRight, FaBolt, FaTrophy, FaPlay,
  FaUserPlus, FaCheck, FaHeadset, FaPlus, FaChartLine,
} from 'react-icons/fa';
import { GiCrossedSwords, GiGamepad } from 'react-icons/gi';
import PageMotion, { stagger, rise } from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import GameCard from '../components/GameCard';
import Rail from '../components/Rail';
import FeaturedCarousel from '../components/FeaturedCarousel';
import { useApp } from '../context/AppContext';
import { ERAS, FEATURED, GAMES, GENRES, PLAYERS, byOnline, findGame, getGame, gamesInGenre } from '../data/catalog';
import { INITIAL_POSTS } from '../data/community';
import './Home.css';

const HELLO_STATS = [
  { label: 'Friends online', value: 12, icon: FaUserFriends, tint: '#22c55e' },
  { label: 'Squads live', value: 348, icon: FaBullhorn, tint: '#a78bfa' },
  { label: 'Win streak', value: 7, icon: FaFire, tint: '#f97316' },
];

const WEEK = [
  { day: 'Mon', hours: 2.5 }, { day: 'Tue', hours: 4 }, { day: 'Wed', hours: 1.5 }, { day: 'Thu', hours: 5 },
  { day: 'Fri', hours: 6.5 }, { day: 'Sat', hours: 4.5 }, { day: 'Sun', hours: 2 },
];

const TRENDING = ['arcraiders', 'marvelrivals', 'valorant', 'cs2', 'fortnite', 'battlefield6', 'helldivers2', 'dbd', 'mlbb', 'eldenring']
  .map(getGame)
  .sort(byOnline);

// Release-era rows: the newest games and the classics, most active first.
const [NEW_ERA, RETRO_ERA] = [ERAS.find(e => e.id === 'new'), ERAS.find(e => e.id === 'retro')];
const NEW_GAMES = GAMES.filter(g => NEW_ERA.test(g.year)).sort(byOnline);
const RETRO_GAMES = GAMES.filter(g => RETRO_ERA.test(g.year)).sort(byOnline);

const ACTIONS = [
  { verb: 'is looking for a squad in', icon: FaBullhorn },
  { verb: 'just hit a new rank in', icon: FaTrophy },
  { verb: 'started streaming', icon: FaPlay },
  { verb: 'joined the voice lobby for', icon: FaHeadset },
  { verb: 'won a clutch round in', icon: GiCrossedSwords },
];

// For each genre, the most-played game that has key art to show on its tile.
const GENRE_TILES = GENRES.map(gn => {
  const list = gamesInGenre(gn.id);
  const cover = [...list].filter(g => g.hero).sort(byOnline)[0] || list[0];
  return { ...gn, count: list.length, cover };
});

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

// A new activity entry every few seconds. It lives in its own component so a new entry
// re-renders only the feed, and it pauses while scrolled away or in a background tab.
function LiveFeed() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [feed, setFeed] = useState(() =>
    Array.from({ length: 5 }, (_, i) => ({ ...randomActivity(i), time: `${(i + 1) * 3}m ago` }))
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) setFeed(f => [randomActivity(Date.now()), ...f].slice(0, 6));
    }, 4500);
    return () => clearInterval(timer);
  }, [visible]);

  return (
    <div className="feed" ref={ref}>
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
                <span><b>{player.name}</b> {action.verb} <Link to={`/games/${game.id}`} className="feed-game-link" style={{ color: game.from }}>{game.name}</Link></span>
                <span className="feed-time"><ActionIcon /> {time}</span>
              </div>
              <GameArt game={game} variant="cover" className="feed-game" />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

function Home() {
  const { user, notify } = useApp();
  const navigate = useNavigate();
  const [invited, setInvited] = useState([]);

  const onlineFriends = PLAYERS.filter(p => p.status !== 'offline').slice(0, 6);
  const inGame = PLAYERS.filter(p => p.status === 'ingame').length;
  const myGames = user.games.map(findGame).filter(Boolean);
  const liveSquads = INITIAL_POSTS.filter(p => p.startsIn === 'Now').slice(0, 4);
  const maxHours = Math.max(...WEEK.map(d => d.hours));
  const totalHours = WEEK.reduce((s, d) => s + d.hours, 0);

  const invite = (player) => {
    setInvited(list => [...list, player.id]);
    notify(`Squad invite sent to ${player.name}`, FaUserPlus);
  };

  return (
    <PageMotion>
      <header className="home-hello">
        <div className="hello-copy">
          <span className="hello-chip"><FaBolt /> Season 7 is live</span>
          <h1>Welcome back, <span className="gradient-text">{user.username}</span></h1>
          <p>{inGame} of your squadmates are in game right now. Jump in, find a lobby, or forge a new team.</p>
        </div>
        <motion.div className="hello-stats" variants={stagger} initial="hidden" animate="show">
          {HELLO_STATS.map(({ label, value, icon: Icon, tint }) => (
            <motion.div key={label} className="hello-stat" variants={rise} style={{ '--c': tint }}>
              <span className="hello-stat-icon"><Icon /></span>
              <span className="hello-stat-text">
                <b><CountUp to={value} /></b>
                <small>{label}</small>
              </span>
            </motion.div>
          ))}
        </motion.div>
      </header>

      <FeaturedCarousel items={FEATURED} />

      <Rail
        title="Jump back in"
        icon={FaPlay}
        action={<Link to="/games" className="btn btn--ghost btn--sm"><FaPlus /> Add games</Link>}
      >
        {myGames.map(g => <GameCard key={g.id} game={g} />)}
        <Link to="/games" className="add-tile">
          <span className="add-tile-icon"><FaPlus /></span>
          <b>Add a game</b>
          <small>Browse the library</small>
        </Link>
      </Rail>

      <Rail
        title="Trending now"
        icon={FaFire}
        itemWidth="216px"
        action={<Link to="/games" className="btn btn--ghost btn--sm">See all <FaArrowRight /></Link>}
      >
        {TRENDING.map((g, i) => <GameCard key={g.id} game={g} rank={i + 1} />)}
      </Rail>

      <Rail
        title="New releases"
        icon={NEW_ERA.icon}
        className="era-rail"
        style={{ '--era': NEW_ERA.color }}
        lazy
        action={<Link to="/games?era=new" className="btn btn--ghost btn--sm">All {NEW_GAMES.length} new games <FaArrowRight /></Link>}
      >
        {NEW_GAMES.slice(0, 16).map(g => <GameCard key={g.id} game={g} />)}
      </Rail>

      <section className="home-cols">
        <div className="glass panel">
          <div className="panel-head">
            <h3 className="section-title"><FaBullhorn /> Live squads</h3>
            <Link to="/lfg" className="btn btn--ghost btn--sm">LFG board <FaArrowRight /></Link>
          </div>
          <div className="squad-list">
            {liveSquads.map(post => {
              const game = getGame(post.gameId);
              const crew = [post.host, ...post.joined];
              return (
                <Link key={post.id} to={`/lfg?game=${game.id}`} className="squad-row" style={{ '--from': game.from }}>
                  <GameArt game={game} variant="hero" className="squad-row-art" />
                  <span className="squad-row-body">
                    <span className="squad-row-game"><span className="pulse-dot" /> {game.name}</span>
                    <span className="squad-row-title">{post.title}</span>
                    <span className="squad-row-crew">
                      {crew.map(m => <Avatar key={m.id} name={m.name} colors={m.colors} size={24} />)}
                      <small>{crew.length}/{post.size} players</small>
                    </span>
                  </span>
                  <FaArrowRight className="squad-row-go" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="glass panel">
          <div className="panel-head">
            <h3 className="section-title"><FaUserFriends /> Squadmates online</h3>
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

      <div className="section-head">
        <h3 className="section-title"><GiGamepad /> Browse by genre</h3>
        <Link to="/games" className="btn btn--ghost btn--sm">Game library <FaArrowRight /></Link>
      </div>
      <motion.section className="genre-tiles" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
        {GENRE_TILES.map(({ id, label, icon: Icon, color, count, cover }) => (
          <motion.button
            key={id}
            variants={rise}
            className="genre-tile"
            style={{ '--g': color }}
            whileHover={{ y: -4 }}
            onClick={() => navigate(`/games?genre=${id}`)}
          >
            <GameArt game={cover} variant="hero" className="genre-tile-art" />
            <span className="genre-tile-shade" />
            <span className="genre-tile-icon"><Icon /></span>
            <span className="genre-tile-text">
              <b>{label}</b>
              <small>{count} games · {cover.name}</small>
            </span>
            <FaArrowRight className="genre-tile-go" />
          </motion.button>
        ))}
      </motion.section>

      <Rail
        title="Retro classics"
        icon={RETRO_ERA.icon}
        className="era-rail"
        style={{ '--era': RETRO_ERA.color }}
        lazy
        action={<Link to="/games?era=retro" className="btn btn--ghost btn--sm">All {RETRO_GAMES.length} retro games <FaArrowRight /></Link>}
      >
        {RETRO_GAMES.slice(0, 16).map(g => <GameCard key={g.id} game={g} />)}
      </Rail>

      <section className="home-cols">
        <div className="glass panel">
          <div className="panel-head">
            <h3 className="section-title"><span className="pulse-dot is-live" /> Live activity</h3>
          </div>
          <LiveFeed />
        </div>

        <div className="glass panel week">
          <div className="panel-head">
            <h3 className="section-title"><FaChartLine /> Your week</h3>
            <span className="week-total"><FaClock /> {totalHours}h played</span>
          </div>
          <div className="week-chart" role="img" aria-label={`Hours played this week: ${totalHours}`}>
            {WEEK.map((d, i) => (
              <div key={d.day} className="week-col">
                <motion.span
                  className="week-bar"
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.hours / maxHours) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.2 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="week-tip">{d.hours}h</span>
                </motion.span>
                <small>{d.day}</small>
              </div>
            ))}
          </div>
          <div className="week-stats">
            <div><b>58%</b><small>Win rate</small></div>
            <div><b>41</b><small>Matches</small></div>
            <div><b>3</b><small>New friends</small></div>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}

export default Home;
