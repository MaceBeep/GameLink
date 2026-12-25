import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPlus, FaCheck, FaComments } from 'react-icons/fa';
import GameArt from './GameArt';
import { useApp } from '../context/AppContext';
import { getGenre } from '../data/catalog';
import './GameCard.css';

// 2431 -> "2.4k"
const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n));

// Portrait box-art card used in rails and grids. Clicking opens the game page;
// the corner buttons add the game to your profile or jump into its room.
function GameCard({ game, rank, actions = true }) {
  const { user, toggleGame } = useApp();
  const navigate = useNavigate();
  const has = user.games.includes(game.id);
  const isNew = game.year >= 2025;
  // One quiet line under the name: the year for older games, live players for the rest.
  const detail = game.year > 0 && game.year < 2010 ? String(game.year) : `${compact(game.online)} online`;

  return (
    <article className={`gcard ${rank ? 'gcard--ranked' : ''}`} style={{ '--from': game.from, '--to': game.to }}>
      {rank && <span className="gcard-rank" aria-hidden="true">{rank}</span>}
      <Link to={`/games/${game.id}`} className="gcard-link">
        <span className="gcard-cover">
          <GameArt game={game} variant="cover" poster className="gcard-art" />
          <span className="gcard-shine" />
          {isNew && <span className="gcard-new" title={`Released ${game.year}`}>New</span>}
          {has && <span className="gcard-owned" title="In your games"><FaCheck /></span>}
        </span>
        <span className="gcard-name">{game.name}</span>
        <span className="gcard-meta">{getGenre(game.genres[0]).label} · {detail}</span>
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
