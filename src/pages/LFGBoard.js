import React, { useState } from 'react';
import { FaGamepad, FaPlus, FaClock, FaUsers, FaTimes, FaFire } from 'react-icons/fa';
import './LFGBoard.css';

const INITIAL_POSTS = [
  { id: 1, user: 'AceSniper', game: 'Valorant', title: 'Need 2 for ranked push to Diamond', rank: 'Platinum', players: '3/5', time: '5 min ago', vibe: 'Competitive', platform: 'PC' },
  { id: 2, user: 'ZhongliMain', game: 'Genshin Impact', title: 'Help with weekly bosses, AR55+', rank: 'AR58', players: '1/4', time: '12 min ago', vibe: 'Chill', platform: 'PC' },
  { id: 3, user: 'MythicPush', game: 'MLBB', title: 'Mythic ranked grind, need tank/support', rank: 'Legend', players: '4/5', time: '20 min ago', vibe: 'Competitive', platform: 'Mobile' },
  { id: 4, user: 'BlockMaster', game: 'Minecraft', title: 'Starting fresh SMP server, looking for builders', rank: '-', players: '3/10', time: '1 hr ago', vibe: 'Chill', platform: 'PC' },
  { id: 5, user: 'ApexPred', game: 'Apex Legends', title: 'Diamond+ ranked trios, need IGL', rank: 'Diamond', players: '2/3', time: '30 min ago', vibe: 'Competitive', platform: 'PC' },
];

function LFGBoard() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ game: '', title: '', rank: '', players: '', vibe: 'Chill', platform: 'PC' });

  const filteredPosts = filter === 'All' ? posts : posts.filter(p => p.vibe === filter);

  const addPost = () => {
    if (!form.game || !form.title) return;
    setPosts([{
      id: Date.now(),
      user: 'You',
      game: form.game,
      title: form.title,
      rank: form.rank || '-',
      players: form.players || '1/?',
      time: 'just now',
      vibe: form.vibe,
      platform: form.platform,
    }, ...posts]);
    setForm({ game: '', title: '', rank: '', players: '', vibe: 'Chill', platform: 'PC' });
    setShowForm(false);
  };

  return (
    <div className="lfg-page">
      <div className="lfg-header">
        <div>
          <h1><FaFire /> LFG Board</h1>
          <p className="lfg-subtitle">Find teammates, right now</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? <><FaTimes /> Cancel</> : <><FaPlus /> Post LFG</>}
        </button>
      </div>

      {showForm && (
        <div className="lfg-form">
          <input placeholder="Game (e.g. Valorant)" value={form.game} onChange={e => setForm({ ...form, game: e.target.value })} />
          <input placeholder="What do you need? (e.g. Need 2 for ranked)" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <div className="form-row">
            <input placeholder="Your rank" value={form.rank} onChange={e => setForm({ ...form, rank: e.target.value })} />
            <input placeholder="Players (e.g. 2/5)" value={form.players} onChange={e => setForm({ ...form, players: e.target.value })} />
            <select value={form.vibe} onChange={e => setForm({ ...form, vibe: e.target.value })}>
              <option>Chill</option>
              <option>Competitive</option>
            </select>
            <select value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value })}>
              <option>PC</option>
              <option>Mobile</option>
              <option>PlayStation</option>
              <option>Xbox</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={addPost}>Post</button>
        </div>
      )}

      <div className="lfg-filters">
        {['All', 'Competitive', 'Chill'].map(f => (
          <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="lfg-list">
        {filteredPosts.map(post => (
          <div key={post.id} className="lfg-card">
            <div className="lfg-card-top">
              <span className="lfg-game">
                <FaGamepad /> {post.game}
              </span>
              <span className={`vibe-tag ${post.vibe.toLowerCase()}`}>{post.vibe}</span>
            </div>
            <h3>{post.title}</h3>
            <div className="lfg-details">
              <span className="lfg-detail"><FaUsers /> {post.players}</span>
              <span className="lfg-detail">🏆 {post.rank}</span>
              <span className="lfg-detail">🖥️ {post.platform}</span>
              <span className="lfg-detail"><FaClock /> {post.time}</span>
            </div>
            <div className="lfg-card-footer">
              <span className="lfg-user">@{post.user}</span>
              <button className="btn-join">Join</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LFGBoard;
