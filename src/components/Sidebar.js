import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaComments, FaBullhorn, FaUsers } from 'react-icons/fa';
import { GiAnvilImpact } from 'react-icons/gi';
import Avatar from './Avatar';
import { useApp } from '../context/AppContext';
import { getGame } from '../data/catalog';
import './Sidebar.css';

const NAV = [
  { to: '/', label: 'Home', icon: FaHome },
  { to: '/rooms', label: 'Game Rooms', icon: FaComments },
  { to: '/lfg', label: 'LFG Board', icon: FaBullhorn },
  { to: '/players', label: 'Players', icon: FaUsers },
];

function Sidebar() {
  const { user } = useApp();
  const { pathname } = useLocation();

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-logo" aria-label="ForgeLink home">
        <GiAnvilImpact />
      </Link>

      <nav className="sidebar-nav">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
          return (
            <NavLink key={to} to={to} className={`side-item ${active ? 'is-active' : ''}`}>
              {active && <motion.span layoutId="side-pill" className="side-pill" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
              <Icon className="side-icon" />
              <span className="side-label">{label}</span>
              <span className="side-tooltip">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-games">
        {user.games.map(id => {
          const game = getGame(id);
          const Icon = game.icon;
          return (
            <Link
              key={id}
              to={`/rooms?game=${id}`}
              className="side-game"
              style={{ background: `linear-gradient(135deg, ${game.from}, ${game.to})` }}
            >
              <Icon />
              <span className="side-tooltip">{game.name}</span>
            </Link>
          );
        })}
      </div>

      <Link to="/profile" className={`sidebar-me ${pathname === '/profile' ? 'is-active' : ''}`}>
        <Avatar name={user.username} colors={user.colors} size={44} status={user.status} />
        <span className="side-tooltip">Your profile</span>
      </Link>
    </aside>
  );
}

export default Sidebar;
