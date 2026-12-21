import React, { useState } from 'react';
import { FaGamepad, FaDesktop, FaPlaystation, FaXbox, FaMobileAlt, FaEdit, FaSave, FaTrophy } from 'react-icons/fa';
import './Profile.css';

const ALL_GAMES = [
  'Valorant', 'Genshin Impact', 'MLBB', 'Minecraft', 'Fortnite',
  'League of Legends', 'Apex Legends', 'PUBG', 'Dota 2', 'CS2',
  'Call of Duty', 'Overwatch 2', 'Rocket League', 'GTA V', 'Roblox',
  'Free Fire', 'Clash Royale', 'Among Us', 'Elden Ring', 'FIFA',
];

const PLATFORMS = [
  { id: 'pc', label: 'PC', icon: <FaDesktop /> },
  { id: 'playstation', label: 'PlayStation', icon: <FaPlaystation /> },
  { id: 'xbox', label: 'Xbox', icon: <FaXbox /> },
  { id: 'mobile', label: 'Mobile', icon: <FaMobileAlt /> },
];

const PLAY_STYLES = ['Casual', 'Competitive', 'Speedrunner', 'Story Lover', 'Explorer', 'Grinder', 'Completionist', 'Social'];

function Profile() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    username: 'GamerTag123',
    bio: 'Just a gamer looking for good vibes and great teammates.',
    status: 'Looking to play',
    games: ['Valorant', 'Genshin Impact', 'Minecraft'],
    platforms: ['pc', 'mobile'],
    playStyles: ['Casual', 'Social'],
    rank: 'Diamond',
  });

  const toggleGame = (game) => {
    setProfile(prev => ({
      ...prev,
      games: prev.games.includes(game)
        ? prev.games.filter(g => g !== game)
        : [...prev.games, game],
    }));
  };

  const togglePlatform = (id) => {
    setProfile(prev => ({
      ...prev,
      platforms: prev.platforms.includes(id)
        ? prev.platforms.filter(p => p !== id)
        : [...prev.platforms, id],
    }));
  };

  const toggleStyle = (style) => {
    setProfile(prev => ({
      ...prev,
      playStyles: prev.playStyles.includes(style)
        ? prev.playStyles.filter(s => s !== style)
        : [...prev.playStyles, style],
    }));
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="avatar">
          <FaGamepad />
        </div>
        <div className="profile-info">
          {editing ? (
            <input
              className="edit-input username-input"
              value={profile.username}
              onChange={e => setProfile({ ...profile, username: e.target.value })}
            />
          ) : (
            <h1>{profile.username}</h1>
          )}
          <div className="status-badge">
            <span className="online-dot" /> {profile.status}
          </div>
        </div>
        <button className="btn-edit" onClick={() => setEditing(!editing)}>
          {editing ? <><FaSave /> Save</> : <><FaEdit /> Edit</>}
        </button>
      </div>

      <div className="profile-grid">
        <div className="profile-card">
          <h3>About</h3>
          {editing ? (
            <textarea
              className="edit-input bio-input"
              value={profile.bio}
              onChange={e => setProfile({ ...profile, bio: e.target.value })}
            />
          ) : (
            <p className="bio">{profile.bio}</p>
          )}
        </div>

        <div className="profile-card">
          <h3><FaTrophy /> Rank</h3>
          <div className="rank-display">{profile.rank}</div>
        </div>

        <div className="profile-card">
          <h3>Platforms</h3>
          <div className="tag-grid">
            {PLATFORMS.map(p => (
              <button
                key={p.id}
                className={`tag platform-tag ${profile.platforms.includes(p.id) ? 'active' : ''}`}
                onClick={() => editing && togglePlatform(p.id)}
              >
                {p.icon} {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-card">
          <h3>Play Style</h3>
          <div className="tag-grid">
            {PLAY_STYLES.map(style => (
              <button
                key={style}
                className={`tag ${profile.playStyles.includes(style) ? 'active' : ''}`}
                onClick={() => editing && toggleStyle(style)}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-card full-width">
          <h3>My Games</h3>
          <div className="tag-grid">
            {ALL_GAMES.map(game => (
              <button
                key={game}
                className={`tag game-tag ${profile.games.includes(game) ? 'active' : ''}`}
                onClick={() => editing && toggleGame(game)}
              >
                {game}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
