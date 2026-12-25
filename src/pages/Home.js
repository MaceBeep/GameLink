import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaBullhorn, FaUserFriends, FaFire, FaArrowRight, FaPlay,
  FaUserPlus, FaCheck, FaPlus,
} from 'react-icons/fa';
import { GiGamepad } from 'react-icons/gi';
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

const TRENDING = ['arcraiders', 'marvelrivals', 'valorant', 'cs2', 'fortnite', 'battlefield6', 'helldivers2', 'dbd', 'mlbb', 'eldenring']
  .map(getGame)
  .sort(byOnline);

// Release-era rows: the newest games and the classics, most active first.
const [NEW_ERA, RETRO_ERA] = [ERAS.find(e => e.id === 'new'), ERAS.find(e => e.id === 'retro')];
const NEW_GAMES = GAMES.filter(g => NEW_ERA.test(g.year)).sort(byOnline);
const RETRO_GAMES = GAMES.filter(g => RETRO_ERA.test(g.year)).sort(byOnline);

// The eight busiest genres, each shown with its most-played game that has key art.
const GENRE_TILES = GENRES.map(gn => {
  const list = gamesInGenre(gn.id);
  const cover = [...list].filter(g => g.hero).sort(byOnline)[0] || list[0];
  return { ...gn, count: list.length, cover, online: list.reduce((sum, g) => sum + g.online, 0) };
}).sort((a, b) => b.online - a.online).slice(0, 8);

function Home() {
  const { user, notify } = useApp();
  const navigate = useNavigate();
  const [invited, setInvited] = useState([]);

  const onlineFriends = PLAYERS.filter(p => p.status !== 'offline').slice(0, 6);
  const inGame = PLAYERS.filter(p => p.status === 'ingame').length;
  const myGames = user.games.map(findGame).filter(Boolean);
  const liveSquads = INITIAL_POSTS.filter(p => p.startsIn === 'Now').slice(0, 4);

  const invite = (player) => {
    setInvited(list => [...list, player.id]);
    notify(`Squad invite sent to ${player.name}`, FaUserPlus);
  };

  return (
    <PageMotion>
      <header className="home-hello">
        <div className="hello-copy">
          <h1>Welcome back, <span className="gradient-text">{user.username}</span></h1>
          <p>{inGame} of your squadmates are in game right now.</p>
        </div>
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
        lazy
        action={<Link to="/games?era=retro" className="btn btn--ghost btn--sm">All {RETRO_GAMES.length} retro games <FaArrowRight /></Link>}
      >
        {RETRO_GAMES.slice(0, 16).map(g => <GameCard key={g.id} game={g} />)}
      </Rail>

    </PageMotion>
  );
}

export default Home;
