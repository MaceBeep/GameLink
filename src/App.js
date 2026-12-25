import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Ambient from './components/Ambient';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import CommandPalette from './components/CommandPalette';
import Home from './pages/Home';
import Profile from './pages/Profile';
import GameRooms from './pages/GameRooms';
import LFGBoard from './pages/LFGBoard';
import Players from './pages/Players';
import GameLibrary from './pages/GameLibrary';
import GameDetail from './pages/GameDetail';
import './styles/global.css';
import './App.css';

// Keyed by path so each page mounts fresh (scroll reset and entrance fade).
function AppRoutes() {
  const location = useLocation();
  return (
    <Routes location={location} key={location.pathname}>
      <Route path="/" element={<Home />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/games" element={<GameLibrary />} />
      <Route path="/games/:id" element={<GameDetail />} />
      <Route path="/rooms" element={<GameRooms />} />
      <Route path="/lfg" element={<LFGBoard />} />
      <Route path="/players" element={<Players />} />
    </Routes>
  );
}

function Shell() {
  const { collapsed } = useApp();
  const { pathname } = useLocation();
  // Rooms brings its own game list, so the sidebar shrinks to icons there.
  const rail = collapsed || pathname.startsWith('/rooms');
  return (
    <div className={`app-shell ${rail ? 'is-collapsed' : ''}`}>
      <Ambient />
      <Sidebar />
      <main className="app-main">
        <Topbar />
        <AppRoutes />
      </main>
      <CommandPalette />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <Shell />
      </Router>
    </AppProvider>
  );
}

export default App;
