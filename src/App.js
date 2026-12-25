import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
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

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/games" element={<GameLibrary />} />
        <Route path="/games/:id" element={<GameDetail />} />
        <Route path="/rooms" element={<GameRooms />} />
        <Route path="/lfg" element={<LFGBoard />} />
        <Route path="/players" element={<Players />} />
      </Routes>
    </AnimatePresence>
  );
}

function Shell() {
  const { collapsed } = useApp();
  return (
    <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <Sidebar />
      <main className="app-main">
        <Topbar />
        <AnimatedRoutes />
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
