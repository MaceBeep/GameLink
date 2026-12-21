import React, { useState } from 'react';
import './GameArt.css';

const failedImages = new Set();

function GameArt({ game, className = '', iconClassName = '', style, children, ...rest }) {
  const [failed, setFailed] = useState(failedImages.has(game.image));
  const Icon = game.icon;
  const showImage = game.image && !failed;

  const onError = () => {
    failedImages.add(game.image);
    setFailed(true);
  };

  return (
    <div
      className={`game-art ${showImage ? 'has-image' : ''} ${className}`}
      style={{ background: `linear-gradient(135deg, ${game.from}, ${game.to})`, ...style }}
      {...rest}
    >
      {showImage
        ? <img src={game.image} alt={game.name} loading="lazy" draggable="false" onError={onError} />
        : <Icon className={iconClassName} />}
      {children}
    </div>
  );
}

export default GameArt;
