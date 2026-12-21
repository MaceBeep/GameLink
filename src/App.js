import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Home from './pages/Home';
import Profile from './pages/Profile';
import GameRooms from './pages/GameRooms';
import LFGBoard from './pages/LFGBoard';
import Players from './pages/Players';
import GameLibrary from './pages/GameLibrary';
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
        <Route path="/rooms" element={<GameRooms />} />
        <Route path="/lfg" element={<LFGBoard />} />
        <Route path="/players" element={<Players />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="app-shell">
          <Sidebar />
          <main className="app-main">
            <Topbar />
            <AnimatedRoutes />
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
