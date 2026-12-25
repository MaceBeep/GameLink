import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaCheckCircle, FaExclamationTriangle, FaMinusCircle } from 'react-icons/fa';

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
  avatar: null,
  banner: null,
};

const STORAGE_KEY = 'forgelink:user';
const SIDEBAR_KEY = 'forgelink:sidebar';

const loadUser = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...DEFAULT_USER, ...saved } : DEFAULT_USER;
  } catch {
    return DEFAULT_USER;
  }
};

const loadCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'collapsed';
  } catch {
    return false;
  }
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(loadUser);
  const [toasts, setToasts] = useState([]);
  const [collapsed, setCollapsed] = useState(loadCollapsed);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const notify = useCallback((text, Icon = FaCheckCircle) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, text, Icon }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);

  // Add or remove a game from the player's profile, with a toast.
  const toggleGame = useCallback((game) => {
    const has = user.games.includes(game.id);
    setUser(u => ({
      ...u,
      games: has ? u.games.filter(id => id !== game.id) : [...u.games.filter(id => id !== game.id), game.id],
    }));
    notify(has ? `Removed ${game.name} from your games` : `Added ${game.name} to your games`, has ? FaMinusCircle : FaCheckCircle);
  }, [user.games, notify]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      notify('Images too large to keep after refresh', FaExclamationTriangle);
    }
  }, [user, notify]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded');
    } catch {
      // Storage unavailable (private mode); the preference just won't persist.
    }
  }, [collapsed]);

  const value = useMemo(
    () => ({ user, setUser, notify, toggleGame, collapsed, setCollapsed, paletteOpen, setPaletteOpen }),
    [user, notify, toggleGame, collapsed, paletteOpen],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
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
