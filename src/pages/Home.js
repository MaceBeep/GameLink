import React from 'react';
import { Link } from 'react-router-dom';
import { FaGamepad, FaUsers, FaBullhorn, FaComments, FaArrowRight } from 'react-icons/fa';
import './Home.css';

const FEATURED_GAMES = [
  { name: 'Valorant', players: '2.4k online', genre: 'FPS', color: '#ff4655' },
  { name: 'Genshin Impact', players: '1.8k online', genre: 'RPG', color: '#5b8af5' },
  { name: 'MLBB', players: '3.1k online', genre: 'MOBA', color: '#ff9800' },
  { name: 'Minecraft', players: '1.5k online', genre: 'Sandbox', color: '#56ab2f' },
  { name: 'Fortnite', players: '2.0k online', genre: 'Battle Royale', color: '#00b4d8' },
  { name: 'League of Legends', players: '2.7k online', genre: 'MOBA', color: '#c89b3c' },
];

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-glow" />
        <h1>Find Your <span className="highlight">Squad</span></h1>
        <p className="hero-subtitle">
          Connect with gamers who share your passion. Build your gaming identity,
          find teammates, and never play alone again.
        </p>
        <div className="hero-actions">
          <Link to="/profile" className="btn btn-primary">
            <FaGamepad /> Create Profile
          </Link>
          <Link to="/lfg" className="btn btn-secondary">
            <FaBullhorn /> Find Teammates
          </Link>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <span className="stat-number">10K+</span>
            <span className="stat-label">Gamers</span>
          </div>
          <div className="stat">
            <span className="stat-number">50+</span>
            <span className="stat-label">Games</span>
          </div>
          <div className="stat">
            <span className="stat-number">500+</span>
            <span className="stat-label">Rooms Active</span>
          </div>
        </div>
      </section>

      <section className="featured-games">
        <div className="section-header">
          <h2>Trending Games</h2>
          <Link to="/rooms" className="see-all">See all <FaArrowRight /></Link>
        </div>
        <div className="games-grid">
          {FEATURED_GAMES.map(game => (
            <Link to="/rooms" key={game.name} className="game-card">
              <div className="game-banner" style={{ background: `linear-gradient(135deg, ${game.color}33, ${game.color}11)` }}>
                <FaGamepad style={{ color: game.color, fontSize: '2rem' }} />
              </div>
              <div className="game-info">
                <h3>{game.name}</h3>
                <span className="game-genre">{game.genre}</span>
                <span className="game-players">
                  <span className="online-dot" /> {game.players}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="features">
        <div className="section-header">
          <h2>Why ForgeLink?</h2>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon"><FaUser /></div>
            <h3>Gaming Profile</h3>
            <p>Showcase your games, ranks, play style, and platforms in one place</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><FaUsers /></div>
            <h3>Find Players</h3>
            <p>Match with gamers by game, rank, schedule, and play style</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><FaComments /></div>
            <h3>Game Rooms</h3>
            <p>Join real-time chat rooms for every game community</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><FaBullhorn /></div>
            <h3>LFG Board</h3>
            <p>Post when you need teammates — get matched instantly</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function FaUser() {
  return <FaGamepad />;
}

export default Home;
