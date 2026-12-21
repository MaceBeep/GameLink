import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaComments, FaBullhorn, FaUsers } from 'react-icons/fa';
import { GiAnvilImpact, GiGamepad } from 'react-icons/gi';
import Avatar from './Avatar';
import GameArt from './GameArt';
import { useApp } from '../context/AppContext';
import { getGame } from '../data/catalog';
import './Sidebar.css';

const NAV = [
  { to: '/', label: 'Home', short: 'Home', icon: FaHome },
  { to: '/games', label: 'Game Library', short: 'Games', icon: GiGamepad },
  { to: '/rooms', label: 'Game Rooms', short: 'Rooms', icon: FaComments },
  { to: '/lfg', label: 'LFG Board', short: 'LFG', icon: FaBullhorn },
  { to: '/players', label: 'Players', short: 'Players', icon: FaUsers },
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
        {NAV.map(({ to, label, short, icon: Icon }) => {
          const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
          return (
            <NavLink key={to} to={to} className={`side-item ${active ? 'is-active' : ''}`}>
              {active && <motion.span layoutId="side-pill" className="side-pill" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
              <Icon className="side-icon" />
              <span className="side-label">{short}</span>
              <span className="side-tooltip">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-games">
        {user.games.map(id => {
          const game = getGame(id);
          return (
            <Link key={id} to={`/rooms?game=${id}`} className="side-game-link">
              <GameArt game={game} className="side-game" />
              <span className="side-tooltip">{game.name}</span>
            </Link>
          );
        })}
      </div>

      <Link to="/profile" className={`sidebar-me ${pathname === '/profile' ? 'is-active' : ''}`}>
        <Avatar name={user.username} colors={user.colors} size={44} status={user.status} src={user.avatar} />
        <span className="side-tooltip">Your profile</span>
      </Link>
    </aside>
  );
}

export default Sidebar;
