import React, { useCallback, useState } from 'react';
import './GameArt.css';

// Remembers images that failed so other instances skip straight to the next fallback.
const failedImages = new Set();

/*
 * Picture candidates for a variant, best first. Each one has a display mode:
 *   fill      the image covers the box
 *   frame     the image sits whole in the middle, over a blurred copy of itself
 *             (box art or an app icon in a shape it doesn't match; large surfaces only)
 *   backdrop  only the blurred copy, as atmosphere behind text (ambient headers)
 *   logo      a transparent logo on a dark stage in the game's colors
 */
function candidatesFor(game, variant, large, ambient) {
  const out = [];
  const add = (src, mode = 'fill', kind = null) => {
    if (src && !out.some(c => c.src === src)) out.push({ src, mode, kind });
  };
  if (variant === 'cover') add(game.cover);
  if (variant === 'hero') add(game.hero);
  if (variant !== 'cover') add(game.shot);
  add(game.image);
  const p = game.poster;
  if (p) {
    let mode = 'frame';
    if (ambient) mode = 'backdrop';
    else if (p.kind === 'logo') mode = 'logo';
    else if (!large) mode = 'fill';
    else if (variant === 'cover' && p.kind === 'box' && p.ratio > 0.5 && p.ratio < 0.9) mode = 'fill';
    add(p.src, mode, p.kind);
  }
  return out;
}

/**
 * Game artwork with graceful fallbacks.
 * variant: 'header' (460x215 capsule), 'cover' (portrait box art) or 'hero' (wide key art).
 * poster:  marks a larger surface: pictures that don't match the box's shape are framed
 *          instead of cropped, and a game with no picture gets a styled poster with its
 *          name instead of just the genre icon.
 * ambient: a decorative background behind text (page headers, banners): small pictures
 *          are shown blurred rather than stretched.
 */
function GameArt({ game, variant = 'header', poster = false, ambient = false, className = '', iconClassName = '', style, children, ...rest }) {
  const candidates = candidatesFor(game, variant, poster, ambient);
  const [, setFailCount] = useState(0);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const pick = candidates.find(c => !failedImages.has(c.src));
  const src = pick && pick.src;
  const mode = pick ? pick.mode : null;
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
    mode && mode !== 'fill' ? `is-${mode}` : '',
    mode === 'frame' && pick.kind === 'icon' ? 'is-icon' : '',
    src && !loaded ? 'is-loading' : '',
    !src && poster ? 'has-poster' : '',
    className,
  ].filter(Boolean).join(' ');

  const main = (extra) => (
    <img
      key={src}
      ref={imgRef}
      src={src}
      alt={game.name}
      loading="lazy"
      decoding="async"
      draggable="false"
      className={[extra, loaded ? 'is-loaded' : ''].filter(Boolean).join(' ')}
      onLoad={() => setLoadedSrc(src)}
      onError={onError}
    />
  );

  let content;
  if (!src) {
    content = poster ? (
      <span className="game-art-poster" aria-hidden="true">
        <Icon className="poster-icon" />
        <span className="poster-title">{game.name}</span>
        <span className="poster-genre">{game.genre}</span>
      </span>
    ) : (
      <Icon className={`game-art-icon ${iconClassName}`} />
    );
  } else if (mode === 'frame') {
    content = (
      <>
        <img className="art-backdrop" src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable="false" />
        {main('art-framed')}
      </>
    );
  } else if (mode === 'backdrop') {
    content = main('art-backdrop art-backdrop--solo');
  } else if (mode === 'logo') {
    content = (
      <>
        <span className="art-logo-bg" aria-hidden="true" />
        {main('art-logo')}
      </>
    );
  } else {
    content = main();
  }

  return (
    <div
      className={classes}
      style={{ '--from': game.from, '--to': game.to, background: `linear-gradient(135deg, ${game.from}, ${game.to})`, ...style }}
      {...rest}
    >
      {content}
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
