import React, { useCallback, useState } from 'react';
import './GameArt.css';

// Remembers images that failed so other instances skip straight to the next fallback.
const failedImages = new Set();

const SOURCES = {
  header: (g) => [g.image],
  cover: (g) => [g.cover, g.image],
  hero: (g) => [g.hero, g.image],
};

/**
 * Game artwork with graceful fallbacks.
 * variant: 'header' (460x215 capsule), 'cover' (portrait box art) or 'hero' (wide key art).
 * poster:  when no image is available, draw a styled poster with the game's name
 *          instead of just the genre icon (use it on larger surfaces).
 */
function GameArt({ game, variant = 'header', poster = false, className = '', iconClassName = '', style, children, ...rest }) {
  const candidates = [...new Set((SOURCES[variant] || SOURCES.header)(game).filter(Boolean))];
  const [, setFailCount] = useState(0);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const src = candidates.find(c => !failedImages.has(c));
  const loaded = loadedSrc === src;
  const Icon = game.icon;

  const onError = () => {
    failedImages.add(src);
    setFailCount(n => n + 1);
  };

  // Cached images can finish before React attaches onLoad; check on mount too.
  const imgRef = useCallback((img) => {
    if (img && img.complete && img.naturalWidth > 0) setLoadedSrc(img.getAttribute('src'));
  }, []);

  const classes = [
    'game-art',
    `game-art--${variant}`,
    src ? 'has-image' : 'no-image',
    src && !loaded ? 'is-loading' : '',
    !src && poster ? 'has-poster' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div
      className={classes}
      style={{ '--from': game.from, '--to': game.to, background: `linear-gradient(135deg, ${game.from}, ${game.to})`, ...style }}
      {...rest}
    >
      {src ? (
        <img
          key={src}
          ref={imgRef}
          src={src}
          alt={game.name}
          loading="lazy"
          decoding="async"
          draggable="false"
          className={loaded ? 'is-loaded' : ''}
          onLoad={() => setLoadedSrc(src)}
          onError={onError}
        />
      ) : poster ? (
        <span className="game-art-poster" aria-hidden="true">
          <Icon className="poster-icon" />
          <span className="poster-title">{game.name}</span>
          <span className="poster-genre">{game.genre}</span>
        </span>
      ) : (
        <Icon className={`game-art-icon ${iconClassName}`} />
      )}
      {children}
    </div>
  );
}

// The game's transparent logo, or its name in display type when there is no logo.
export function GameLogo({ game, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (!game.logo || failed) return <span className={`game-logo-text ${className}`}>{game.name}</span>;
  return <img className={`game-logo ${className}`} src={game.logo} alt={game.name} draggable="false" onError={() => setFailed(true)} />;
}

export default GameArt;
