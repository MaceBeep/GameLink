import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaComments, FaPlus, FaCheck, FaChevronLeft, FaChevronRight, FaFire, FaArrowRight } from 'react-icons/fa';
import GameArt, { GameLogo } from './GameArt';
import { useApp } from '../context/AppContext';
import useTint from '../hooks/useTint';
import { getGame, getGenre, getPlatform } from '../data/catalog';
import './FeaturedCarousel.css';

const SLIDE_MS = 7000;

// Auto-rotating spotlight. The progress bar's animation drives the rotation, so hovering
// (which pauses the animation) also pauses the carousel.
function FeaturedCarousel({ items }) {
  const { user, toggleGame } = useApp();
  const navigate = useNavigate();
  const slides = items.map(it => ({ ...it, game: getGame(it.id) }));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { game, tagline, kicker } = slides[index];
  const has = user.games.includes(game.id);

  useTint(game.from);

  const go = (step) => setIndex(i => (i + step + slides.length) % slides.length);

  // Download and decode the next slide's art in the background so the cross-fade is smooth.
  useEffect(() => {
    const next = getGame(items[(index + 1) % items.length].id);
    const src = next.hero || next.image;
    if (!src) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }, [index, items]);

  return (
    <section
      className="feature"
      style={{ '--from': game.from, '--to': game.to }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured games"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={game.id}
          className="feature-slide"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        >
          <GameArt game={game} variant="hero" poster className="feature-art" />
        </motion.div>
      </AnimatePresence>
      <div className="feature-shade" />

      <div className="feature-content">
        <span className="feature-kicker"><FaFire /> {kicker}</span>
        <AnimatePresence mode="wait">
          <motion.div
            key={game.id}
            className="feature-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="feature-title"><GameLogo game={game} className="feature-logo" /></h2>
            <p className="feature-tagline">{tagline}</p>
            <div className="feature-meta">
              <span className="feature-online"><span className="pulse-dot is-live" /> {game.online.toLocaleString()} playing now</span>
              {game.genres.map(id => {
                const gn = getGenre(id);
                return <Link key={id} to={`/games?genre=${id}`} className="feature-genre" style={{ '--g': gn.color }}><gn.icon /> {gn.label}</Link>;
              })}
              <span className="feature-plats">
                {game.platforms.map(pid => {
                  const pl = getPlatform(pid);
                  return <pl.icon key={pid} title={pl.label} />;
                })}
              </span>
            </div>
            <div className="feature-actions">
              <button className="btn btn--primary btn--lg" onClick={() => navigate(`/rooms?game=${game.id}`)}>
                <FaComments /> Open room
              </button>
              <Link to={`/games/${game.id}`} className="btn btn--ghost btn--lg">View game <FaArrowRight /></Link>
              <button
                className={`feature-add ${has ? 'is-on' : ''}`}
                onClick={() => toggleGame(game)}
                aria-label={has ? `Remove ${game.name} from your games` : `Add ${game.name} to your games`}
                title={has ? 'In your games' : 'Add to your games'}
              >
                {has ? <FaCheck /> : <FaPlus />}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="feature-nav">
        <button className="feature-arrow" onClick={() => go(-1)} aria-label="Previous game"><FaChevronLeft /></button>
        <div className="feature-thumbs">
          {slides.map((s, i) => (
            <button
              key={s.id}
              className={`feature-thumb ${i === index ? 'is-active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Show ${s.game.name}`}
              aria-current={i === index}
            >
              <GameArt game={s.game} variant="header" className="feature-thumb-art" />
              {i === index && (
                <span
                  key={`${index}-progress`}
                  className="feature-progress"
                  style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                  onAnimationEnd={() => go(1)}
                />
              )}
            </button>
          ))}
        </div>
        <button className="feature-arrow" onClick={() => go(1)} aria-label="Next game"><FaChevronRight /></button>
      </div>
    </section>
  );
}

export default FeaturedCarousel;
