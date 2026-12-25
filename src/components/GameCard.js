import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPlus, FaCheck, FaComments } from 'react-icons/fa';
import GameArt from './GameArt';
import { useApp } from '../context/AppContext';
import { getGenre, getPlatform } from '../data/catalog';
import './GameCard.css';

// Portrait box-art card used in rails and grids. Clicking opens the game page;
// the corner buttons add the game to your profile or jump into its room.
function GameCard({ game, rank, actions = true }) {
  const { user, toggleGame } = useApp();
  const navigate = useNavigate();
  const has = user.games.includes(game.id);
  const GenreIcon = getGenre(game.genres[0]).icon;
  // New releases get a NEW tag; games from before 2010 show their year.
  const yearTag = game.year >= 2025 ? 'NEW' : game.year > 0 && game.year < 2010 ? String(game.year) : null;

  return (
    <article className={`gcard ${rank ? 'gcard--ranked' : ''}`} style={{ '--from': game.from, '--to': game.to }}>
      {rank && <span className="gcard-rank" aria-hidden="true">{rank}</span>}
      <Link to={`/games/${game.id}`} className="gcard-link">
        <span className="gcard-cover">
          <GameArt game={game} variant="cover" poster className="gcard-art" />
          <span className="gcard-shine" />
          <span className="gcard-online"><span className="pulse-dot" /> {game.online.toLocaleString()}</span>
          {has && <span className="gcard-owned" title="In your games"><FaCheck /></span>}
          {yearTag && (
            <span className={`gcard-year ${yearTag === 'NEW' ? 'is-new' : game.year < 2000 ? 'is-retro' : ''}`} title={`Released ${game.year}`}>
              {yearTag}
            </span>
          )}
        </span>
        <span className="gcard-name">{game.name}</span>
        <span className="gcard-meta">
          <span className="gcard-genre"><GenreIcon /> {game.genre}</span>
          <span className="gcard-plats">
            {game.platforms.map(pid => {
              const pl = getPlatform(pid);
              return <pl.icon key={pid} title={pl.label} />;
            })}
          </span>
        </span>
      </Link>
      {actions && (
        <span className="gcard-actions">
          <button
            className={`gcard-btn ${has ? 'is-on' : ''}`}
            onClick={() => toggleGame(game)}
            aria-label={has ? `Remove ${game.name}` : `Add ${game.name}`}
            title={has ? 'Remove from your games' : 'Add to your games'}
          >
            {has ? <FaCheck /> : <FaPlus />}
          </button>
          <button className="gcard-btn" onClick={() => navigate(`/rooms?game=${game.id}`)} aria-label={`Open ${game.name} room`} title="Open room">
            <FaComments />
          </button>
        </span>
      )}
    </article>
  );
}

export default GameCard;
