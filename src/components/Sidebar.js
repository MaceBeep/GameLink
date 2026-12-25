import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaComments, FaBullhorn, FaUsers, FaPlus, FaAngleDoubleLeft, FaAngleDoubleRight } from 'react-icons/fa';
import { GiAnvilImpact, GiGamepad } from 'react-icons/gi';
import Avatar from './Avatar';
import GameArt from './GameArt';
import { useApp } from '../context/AppContext';
import { PLAYERS, STATUSES, findGame, getGame } from '../data/catalog';
import { ROOM_UNREAD, totalUnread } from '../data/community';
import './Sidebar.css';

const NAV = [
  { to: '/', label: 'Home', short: 'Home', icon: FaHome },
  { to: '/games', label: 'Game Library', short: 'Games', icon: GiGamepad },
  { to: '/rooms', label: 'Game Rooms', short: 'Rooms', icon: FaComments, badge: totalUnread, tone: 'alert' },
  { to: '/lfg', label: 'LFG Board', short: 'LFG', icon: FaBullhorn },
  { to: '/players', label: 'Players', short: 'Players', icon: FaUsers },
];

const FRIENDS = PLAYERS.filter(p => p.status === 'online' || p.status === 'ingame').slice(0, 6);

function Sidebar() {
  const { user, collapsed, setCollapsed } = useApp();
  const { pathname } = useLocation();
  const statusLabel = STATUSES.find(s => s.id === user.status)?.label;
  // Rooms has its own list of games, so the sidebar steps back to the icon rail there.
  const roomsRail = pathname.startsWith('/rooms');

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="sidebar-inner">
        <div className="sb-brand">
          <Link to="/" className="sidebar-logo" aria-label="ForgeLink home">
            <GiAnvilImpact />
          </Link>
          <span className="sb-wordmark">Forge<span>Link</span></span>
          {!roomsRail && (
            <button
              className="sb-collapse"
              onClick={() => setCollapsed(c => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <FaAngleDoubleRight /> : <FaAngleDoubleLeft />}
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ to, label, short, icon: Icon, badge, tone }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
            return (
              <NavLink key={to} to={to} className={`side-item ${active ? 'is-active' : ''}`}>
                {active && <motion.span layoutId="side-pill" className="side-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <Icon className="side-icon" />
                <span className="side-label" data-short={short}>{label}</span>
                {badge ? <span className={`side-badge side-badge--${tone || 'muted'}`}>{badge}</span> : null}
                <span className="side-tooltip">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sb-scroll">
          <section className="sb-section">
            <div className="sb-heading-row">
              <span className="sb-heading">Your games</span>
              <Link to="/games" className="sb-add" aria-label="Add games" title="Add games"><FaPlus /></Link>
            </div>
            <div className="sidebar-games">
              {user.games.map(id => {
                const game = findGame(id);
                if (!game) return null;
                const unread = ROOM_UNREAD[id] || 0;
                return (
                  <Link key={id} to={`/rooms?game=${id}`} className="side-game-link">
                    <GameArt game={game} variant="cover" className="side-game" />
                    <span className="sb-game-text">
                      <span className="sb-game-name">{game.name}</span>
                      <span className="sb-game-sub"><span className="pulse-dot" /> {game.online.toLocaleString()} online</span>
                    </span>
                    {unread > 0 && <span className="sb-unread">{unread}</span>}
                    <span className="side-tooltip">{game.name}</span>
                  </Link>
                );
              })}
              {user.games.length === 0 && (
                <Link to="/games" className="sb-empty"><FaPlus /> <span>Add your first game</span></Link>
              )}
            </div>
          </section>

          <section className="sb-section sb-friends">
            <span className="sb-heading">Friends online <b>{FRIENDS.length}</b></span>
            <div className="sb-friend-stack">
              {FRIENDS.map(f => (
                <Link
                  key={f.id}
                  to={`/players?q=${encodeURIComponent(f.name)}`}
                  className="sb-friend"
                  title={`${f.name} · ${f.status === 'ingame' ? `Playing ${getGame(f.games[0]).name}` : 'Online'}`}
                  aria-label={`${f.name}, ${f.status === 'ingame' ? `playing ${getGame(f.games[0]).name}` : 'online'}`}
                >
                  <Avatar name={f.name} colors={f.colors} size={30} status={f.status} />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <Link to="/profile" className={`sidebar-me ${pathname === '/profile' ? 'is-active' : ''}`}>
          <Avatar name={user.username} colors={user.colors} size={40} status={user.status} src={user.avatar} />
          <span className="sb-me-text">
            <span className="sb-me-name">{user.username}</span>
            <span className="sb-me-sub">Lv {user.level} · {statusLabel}</span>
          </span>
          <span className="side-tooltip">Your profile</span>
        </Link>
      </div>
    </aside>
  );
}

export default Sidebar;
