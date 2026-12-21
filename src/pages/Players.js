import React, { useState } from 'react';
import { FaGamepad, FaSearch, FaDesktop, FaMobileAlt, FaPlaystation, FaXbox } from 'react-icons/fa';
import './Players.css';

const PLAYERS = [
  { id: 1, name: 'AceSniper', games: ['Valorant', 'CS2'], platform: 'pc', style: 'Competitive', rank: 'Diamond', status: 'online' },
  { id: 2, name: 'ZhongliMain', games: ['Genshin Impact', 'Honkai'], platform: 'pc', style: 'Casual', rank: 'AR58', status: 'online' },
  { id: 3, name: 'MythicPush', games: ['MLBB', 'Free Fire'], platform: 'mobile', style: 'Competitive', rank: 'Mythic', status: 'online' },
  { id: 4, name: 'BlockMaster', games: ['Minecraft', 'Roblox'], platform: 'pc', style: 'Casual', rank: '-', status: 'away' },
  { id: 5, name: 'ApexPred', games: ['Apex Legends', 'Fortnite'], platform: 'pc', style: 'Competitive', rank: 'Predator', status: 'online' },
  { id: 6, name: 'CozyGamer', games: ['Stardew Valley', 'Minecraft'], platform: 'pc', style: 'Casual', rank: '-', status: 'offline' },
  { id: 7, name: 'PSWarrior', games: ['GTA V', 'FIFA'], platform: 'playstation', style: 'Casual', rank: 'Div 3', status: 'online' },
  { id: 8, name: 'XboxElite', games: ['Fortnite', 'Call of Duty'], platform: 'xbox', style: 'Competitive', rank: 'Master', status: 'away' },
  { id: 9, name: 'MobileLegend', games: ['MLBB', 'PUBG'], platform: 'mobile', style: 'Competitive', rank: 'Mythical Glory', status: 'online' },
  { id: 10, name: 'RPGLover', games: ['Genshin Impact', 'Elden Ring'], platform: 'pc', style: 'Explorer', rank: 'AR55', status: 'online' },
];

const platformIcon = (p) => {
  switch(p) {
    case 'pc': return <FaDesktop />;
    case 'mobile': return <FaMobileAlt />;
    case 'playstation': return <FaPlaystation />;
    case 'xbox': return <FaXbox />;
    default: return <FaGamepad />;
  }
};

function Players() {
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');

  const filtered = PLAYERS.filter(p => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.games.some(g => g.toLowerCase().includes(search.toLowerCase()));
    const matchPlatform = platformFilter === 'all' || p.platform === platformFilter;
    return matchSearch && matchPlatform;
  });

  return (
    <div className="players-page">
      <h1>Find Players</h1>
      <p className="page-subtitle">Discover gamers who match your vibe</p>

      <div className="search-bar">
        <FaSearch className="search-icon" />
        <input
          placeholder="Search by name or game..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="platform-filters">
        {[
          { id: 'all', label: 'All' },
          { id: 'pc', label: 'PC', icon: <FaDesktop /> },
          { id: 'mobile', label: 'Mobile', icon: <FaMobileAlt /> },
          { id: 'playstation', label: 'PS', icon: <FaPlaystation /> },
          { id: 'xbox', label: 'Xbox', icon: <FaXbox /> },
        ].map(pf => (
          <button
            key={pf.id}
            className={`filter-btn ${platformFilter === pf.id ? 'active' : ''}`}
            onClick={() => setPlatformFilter(pf.id)}
          >
            {pf.icon} {pf.label}
          </button>
        ))}
      </div>

      <div className="players-grid">
        {filtered.map(player => (
          <div key={player.id} className="player-card">
            <div className="player-top">
              <div className="player-avatar">
                <FaGamepad />
                <span className={`status-dot ${player.status}`} />
              </div>
              <div className="player-info">
                <h3>{player.name}</h3>
                <span className="player-platform">{platformIcon(player.platform)} {player.platform}</span>
              </div>
            </div>
            <div className="player-games">
              {player.games.map(g => (
                <span key={g} className="tag active">{g}</span>
              ))}
            </div>
            <div className="player-bottom">
              <span className="player-style">{player.style}</span>
              <span className="player-rank">🏆 {player.rank}</span>
            </div>
            <button className="btn-connect">Connect</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Players;
