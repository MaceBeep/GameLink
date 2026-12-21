import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaSearch, FaBell, FaBolt, FaUserPlus, FaBullhorn, FaTrophy } from 'react-icons/fa';
import Avatar from './Avatar';
import { useApp } from '../context/AppContext';
import './Topbar.css';

const TITLES = {
  '/': 'Home',
  '/games': 'Game Library',
  '/rooms': 'Game Rooms',
  '/lfg': 'LFG Board',
  '/players': 'Find Players',
  '/profile': 'Profile',
};

const INITIAL_NOTIFS = [
  { id: 1, icon: FaUserPlus, text: 'LuneTide sent you a friend request', time: '2m', unread: true },
  { id: 2, icon: FaBullhorn, text: 'AceSniper invited you to a Valorant squad', time: '9m', unread: true },
  { id: 3, icon: FaTrophy, text: 'You unlocked "Squad Leader"', time: '1h', unread: true },
];

function Topbar() {
  const { user } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const panelRef = useRef(null);

  const unread = notifs.filter(n => n.unread).length;
  const xpPct = Math.round((user.xp / user.xpNext) * 100);

  useEffect(() => {
    if (!open) return;
    const close = (e) => panelRef.current && !panelRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/players?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="topbar">
      <h2 className="topbar-title">{TITLES[pathname] || 'ForgeLink'}</h2>

      <form className="topbar-search" onSubmit={submitSearch}>
        <FaSearch />
        <input
          placeholder="Search players or games..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <kbd>Enter</kbd>
      </form>

      <div className="topbar-actions">
        <div className="xp-pill" title={`${user.xp} / ${user.xpNext} XP`}>
          <FaBolt className="xp-bolt" />
          <span className="xp-level">LV {user.level}</span>
          <span className="xp-track"><motion.span className="xp-fill" initial={{ width: 0 }} animate={{ width: `${xpPct}%` }} transition={{ duration: 1.2, ease: 'easeOut' }} /></span>
        </div>

        <div className="notif-wrap" ref={panelRef}>
          <button className="icon-btn" onClick={() => setOpen(o => !o)} aria-label="Notifications">
            <FaBell />
            {unread > 0 && <span className="notif-badge">{unread}</span>}
          </button>
          <AnimatePresence>
            {open && (
              <motion.div
                className="notif-panel"
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.16 }}
              >
                <div className="notif-head">
                  <span>Notifications</span>
                  <button onClick={() => setNotifs(n => n.map(x => ({ ...x, unread: false })))}>Mark all read</button>
                </div>
                {notifs.map(({ id, icon: Icon, text, time, unread: isUnread }) => (
                  <div key={id} className={`notif-item ${isUnread ? 'is-unread' : ''}`}>
                    <span className="notif-icon"><Icon /></span>
                    <span className="notif-text">{text}</span>
                    <span className="notif-time">{time}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button className="topbar-me" onClick={() => navigate('/profile')}>
          <Avatar name={user.username} colors={user.colors} size={36} status={user.status} src={user.avatar} />
          <span className="topbar-name">{user.username}</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
