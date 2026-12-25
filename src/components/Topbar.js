import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaSearch, FaBell, FaUserPlus, FaBullhorn, FaTrophy, FaPlus, FaChevronRight } from 'react-icons/fa';
import Avatar from './Avatar';
import { useApp } from '../context/AppContext';
import { findGame } from '../data/catalog';
import './Topbar.css';

// Pages that have no heading of their own get one here; the others already show theirs.
const TITLES = {
  '/rooms': 'Game Rooms',
};

const INITIAL_NOTIFS = [
  { id: 1, icon: FaUserPlus, text: 'LuneTide sent you a friend request', time: '2m', unread: true, to: '/players?q=LuneTide' },
  { id: 2, icon: FaBullhorn, text: 'AceSniper invited you to a Valorant squad', time: '9m', unread: true, to: '/lfg?game=valorant' },
  { id: 3, icon: FaTrophy, text: 'You unlocked "Squad Leader"', time: '1h', unread: true, to: '/profile' },
];

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');

function Topbar() {
  const { user, setPaletteOpen } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(INITIAL_NOTIFS);
  const panelRef = useRef(null);

  const unread = notifs.filter(n => n.unread).length;

  // Breadcrumb for game pages: Game Library > Game name
  const gameMatch = pathname.match(/^\/games\/([^/]+)$/);
  const crumbGame = gameMatch && findGame(gameMatch[1]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => panelRef.current && !panelRef.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const openNotif = (n) => {
    setNotifs(list => list.map(x => (x.id === n.id ? { ...x, unread: false } : x)));
    setOpen(false);
    navigate(n.to);
  };

  return (
    <header className={`topbar ${crumbGame || TITLES[pathname] ? 'has-title' : ''}`}>
      {/* Phones have no sidebar, so the brand stands in when the page has no title here */}
      <Link to="/" className="topbar-brand">Forge<span>Link</span></Link>
      <div className="topbar-title">
        {crumbGame ? (
          <>
            <Link to="/games" className="crumb">Game Library</Link>
            <FaChevronRight className="crumb-sep" />
            <h2 className="crumb-current">{crumbGame.name}</h2>
          </>
        ) : (
          TITLES[pathname] && <h2>{TITLES[pathname]}</h2>
        )}
      </div>

      <button className="topbar-search" onClick={() => setPaletteOpen(true)} aria-label="Search ForgeLink">
        <FaSearch />
        <span className="topbar-search-text">Search games, players, genres…</span>
        <span className="topbar-keys"><kbd>{isMac ? '⌘' : 'Ctrl'}</kbd><kbd>K</kbd></span>
      </button>

      <div className="topbar-actions">
        {pathname !== '/lfg' && (
          <button className="btn btn--ghost btn--sm topbar-new" onClick={() => navigate('/lfg?new=1')} aria-label="New squad post" title="New squad post">
            <FaPlus /> <span>New squad</span>
          </button>
        )}

        <div className="notif-wrap" ref={panelRef}>
          <button className={`icon-btn ${open ? 'is-open' : ''}`} onClick={() => setOpen(o => !o)} aria-label="Notifications" aria-expanded={open}>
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
                  <button onClick={() => setNotifs(n => n.map(x => ({ ...x, unread: false })))} disabled={unread === 0}>Mark all read</button>
                </div>
                {notifs.map(n => (
                  <button key={n.id} className={`notif-item ${n.unread ? 'is-unread' : ''}`} onClick={() => openNotif(n)}>
                    <span className="notif-icon"><n.icon /></span>
                    <span className="notif-text">{n.text}</span>
                    <span className="notif-time">{n.time}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button className="topbar-me" onClick={() => navigate('/profile')} aria-label="Your profile">
          <Avatar name={user.username} colors={user.colors} size={36} status={user.status} src={user.avatar} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
