import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  FaArrowLeft, FaComments, FaBullhorn, FaPlus, FaCheck, FaUsers, FaTrophy, FaUserPlus, FaUserCheck,
  FaHashtag, FaArrowRight, FaHeadset, FaFire, FaCouch,
} from 'react-icons/fa';
import PageMotion from '../components/PageMotion';
import GameArt, { GameLogo } from '../components/GameArt';
import GameCard from '../components/GameCard';
import Avatar from '../components/Avatar';
import Rail from '../components/Rail';
import { useApp } from '../context/AppContext';
import useTint from '../hooks/useTint';
import { FEATURED, GAMES, PLAYERS, getGenre, getPlatform, platformList, similarGames } from '../data/catalog';
import { INITIAL_POSTS, ROOM_UNREAD } from '../data/community';
import './GameDetail.css';

const describe = (game) => {
  const featured = FEATURED.find(f => f.id === game.id);
  if (featured) return featured.tagline;
  const genres = game.genres.map(id => getGenre(id).label);
  return `A ${genres.join(' and ').toLowerCase()} game on ${platformList(game)}. Find a squad, join the room and meet players who share your style.`;
};

function GameDetail() {
  const { id } = useParams();
  const { user, toggleGame, notify } = useApp();
  const navigate = useNavigate();
  const [requested, setRequested] = useState([]);
  const game = GAMES.find(g => g.id === id);

  useTint(game?.from);

  if (!game) return <Navigate to="/games" replace />;

  const has = user.games.includes(game.id);
  const genres = game.genres.map(getGenre);
  const squads = INITIAL_POSTS.filter(p => p.gameId === game.id);
  const players = PLAYERS.filter(p => p.games.includes(game.id));
  const similar = similarGames(game, 14);
  const roomVoices = (players.length ? players : PLAYERS).slice(0, 2);

  const connect = (p) => {
    setRequested(r => [...r, p.id]);
    notify(`Friend request sent to ${p.name}`, FaUserPlus);
  };

  return (
    <PageMotion>
      <section className="gd-hero" style={{ '--from': game.from, '--to': game.to }}>
        <GameArt game={game} variant="hero" poster className="gd-hero-art" />
        <div className="gd-hero-shade" />
        <Link to="/games" className="gd-back"><FaArrowLeft /> Library</Link>

        <div className="gd-hero-body">
          <GameArt game={game} variant="cover" poster className="gd-cover" />
          <div className="gd-hero-info">
            <div className="gd-genres">
              {genres.map(gn => (
                <Link key={gn.id} to={`/games?genre=${gn.id}`} className="gd-genre" style={{ '--g': gn.color }}>
                  <gn.icon /> {gn.label}
                </Link>
              ))}
            </div>
            <h1 className="gd-title"><GameLogo game={game} className="gd-logo" /></h1>
            <p className="gd-desc">{describe(game)}</p>
            <div className="gd-stats">
              <span><span className="pulse-dot is-live" /> <b>{game.online.toLocaleString()}</b> online now</span>
              <span><FaBullhorn /> <b>{squads.length}</b> open {squads.length === 1 ? 'squad' : 'squads'}</span>
              <span><FaUsers /> <b>{players.length}</b> players you can meet</span>
              <span className="gd-plats">
                {game.platforms.map(pid => {
                  const pl = getPlatform(pid);
                  return <pl.icon key={pid} title={pl.label} />;
                })}
              </span>
            </div>
            <div className="gd-actions">
              <button className="btn btn--primary btn--lg" onClick={() => navigate(`/rooms?game=${game.id}`)}>
                <FaComments /> Open room
              </button>
              <button className="btn btn--ghost btn--lg" onClick={() => navigate(`/lfg?game=${game.id}`)}>
                <FaBullhorn /> Find a squad
              </button>
              <button className={`btn btn--lg ${has ? 'btn--success' : 'btn--ghost'}`} onClick={() => toggleGame(game)}>
                {has ? <><FaCheck /> In your games</> : <><FaPlus /> Add to my games</>}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="gd-layout">
        <div className="gd-main">
          <div className="section-head">
            <h3 className="section-title"><FaBullhorn /> Open squads <span className="section-count">{squads.length}</span></h3>
            <Link to={`/lfg?new=1&game=${game.id}`} className="btn btn--primary btn--sm"><FaPlus /> Post a squad</Link>
          </div>
          {squads.length ? (
            <div className="gd-squads">
              {squads.map(post => {
                const crew = [post.host, ...post.joined];
                return (
                  <Link key={post.id} to={`/lfg?game=${game.id}`} className="gd-squad glass">
                    <Avatar name={post.host.name} colors={post.host.colors} size={44} status={post.host.status} />
                    <span className="gd-squad-body">
                      <span className="gd-squad-title">{post.title}</span>
                      <span className="gd-squad-tags">
                        <span><FaTrophy /> {post.rank}</span>
                        <span>{post.vibe === 'Competitive' ? <FaFire /> : <FaCouch />} {post.vibe}</span>
                        {post.mic && <span><FaHeadset /> Mic on</span>}
                        <span className={post.startsIn === 'Now' ? 'is-live' : ''}>{post.startsIn === 'Now' ? 'Live now' : `In ${post.startsIn}`}</span>
                      </span>
                    </span>
                    <span className="gd-squad-slots">
                      <b>{crew.length}/{post.size}</b>
                      <small>players</small>
                    </span>
                    <FaArrowRight className="gd-squad-go" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="empty-state glass gd-empty">
              <FaBullhorn />
              <h3>No squads yet</h3>
              <p>Be the first to recruit for {game.name}.</p>
              <Link to={`/lfg?new=1&game=${game.id}`} className="btn btn--primary"><FaPlus /> Create a squad post</Link>
            </div>
          )}

          <div className="section-head">
            <h3 className="section-title"><FaUsers /> Players on ForgeLink <span className="section-count">{players.length}</span></h3>
            <Link to={`/players?q=${encodeURIComponent(game.name)}`} className="btn btn--ghost btn--sm">Find more <FaArrowRight /></Link>
          </div>
          {players.length ? (
            <div className="gd-players">
              {players.map(p => {
                const pl = getPlatform(p.platform);
                const done = requested.includes(p.id);
                return (
                  <div key={p.id} className="gd-player glass" style={{ '--c1': p.colors[0] }}>
                    <Avatar name={p.name} colors={p.colors} size={48} status={p.status} level={p.level} />
                    <span className="gd-player-body">
                      <b>{p.name}</b>
                      <small><FaTrophy /> {p.rank} · <pl.icon /> {pl.label}</small>
                    </span>
                    <button className={`btn btn--sm ${done ? 'btn--success' : 'btn--ghost'}`} disabled={done} onClick={() => connect(p)}>
                      {done ? <><FaUserCheck /> Sent</> : <><FaUserPlus /> Connect</>}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state glass gd-empty">
              <FaUsers />
              <h3>No one here yet</h3>
              <p>Add {game.name} to your games so others can find you.</p>
            </div>
          )}
        </div>

        <aside className="gd-side">
          <div className="glass gd-card">
            <h4>About</h4>
            <dl className="gd-facts">
              <dt>Genres</dt>
              <dd>{genres.map(gn => gn.label).join(', ')}</dd>
              <dt>Platforms</dt>
              <dd className="gd-fact-plats">
                {game.platforms.map(pid => {
                  const pl = getPlatform(pid);
                  return <span key={pid}><pl.icon /> {pl.label}</span>;
                })}
              </dd>
              <dt>Community</dt>
              <dd>{game.online.toLocaleString()} online now</dd>
            </dl>
          </div>

          <button className="glass gd-card gd-room" onClick={() => navigate(`/rooms?game=${game.id}`)}>
            <span className="gd-room-head">
              <GameArt game={game} variant="cover" className="gd-room-art" />
              <span>
                <b>{game.name} room</b>
                <small><FaHashtag /> general{ROOM_UNREAD[game.id] ? ` · ${ROOM_UNREAD[game.id]} new` : ''}</small>
              </span>
            </span>
            <span className="gd-room-msgs">
              <span><Avatar name={roomVoices[0].name} colors={roomVoices[0].colors} size={24} /> <i>Anyone up for {game.name} tonight?</i></span>
              {roomVoices[1] && <span><Avatar name={roomVoices[1].name} colors={roomVoices[1].colors} size={24} /> <i>Looking for 2 more, chill vibes only</i></span>}
            </span>
            <span className="gd-room-cta">Open room <FaArrowRight /></span>
          </button>
        </aside>
      </div>

      {similar.length > 0 && (
        <Rail title={`More ${genres[0].label} games`} icon={genres[0].icon}>
          {similar.map(g => <GameCard key={g.id} game={g} />)}
        </Rail>
      )}
    </PageMotion>
  );
}

export default GameDetail;
