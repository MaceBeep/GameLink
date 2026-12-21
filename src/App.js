import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Profile from './pages/Profile';
import GameRooms from './pages/GameRooms';
import LFGBoard from './pages/LFGBoard';
import Players from './pages/Players';
import './styles/global.css';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/rooms" element={<GameRooms />} />
        <Route path="/lfg" element={<LFGBoard />} />
        <Route path="/players" element={<Players />} />
      </Routes>
    </Router>
  );
}

export default App;
