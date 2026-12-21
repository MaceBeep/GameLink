import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';

const AppContext = createContext(null);

const DEFAULT_USER = {
  username: 'NovaStrike',
  tagline: 'Clutch or kick. Ranked grinder by night.',
  status: 'online',
  level: 24,
  xp: 6800,
  xpNext: 10000,
  colors: ['#7c3aed', '#ec4899'],
  platforms: ['pc', 'mobile'],
  playStyles: ['Competitive', 'Social'],
  games: ['valorant', 'genshin', 'mlbb'],
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((text, Icon = FaCheckCircle) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, text, Icon }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);

  return (
    <AppContext.Provider value={{ user, setUser, notify }}>
      {children}
      <div className="toast-stack">
        <AnimatePresence>
          {toasts.map(({ id, text, Icon }) => (
            <motion.div
              key={id}
              layout
              className="toast"
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80 }}
            >
              <span className="toast-icon"><Icon /></span>
              {text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
