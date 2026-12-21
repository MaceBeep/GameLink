import React from 'react';
import './Avatar.css';

function Avatar({ name, colors = ['#7c3aed', '#ec4899'], size = 40, status, level, src }) {
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
      }}
    >
      {src ? <img className="avatar-img" src={src} alt={name} draggable="false" /> : name.slice(0, 2).toUpperCase()}
      {status && <span className={`avatar-status status--${status}`} />}
      {level !== undefined && <span className="avatar-level">{level}</span>}
    </div>
  );
}

export default Avatar;
