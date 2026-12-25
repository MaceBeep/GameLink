import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaHashtag, FaPaperPlane, FaSmile, FaSearch, FaUsers, FaArrowLeft, FaVolumeUp, FaImage, FaBullhorn,
  FaGamepad, FaPlus, FaCheck, FaStar,
} from 'react-icons/fa';
import PageMotion from '../components/PageMotion';
import Avatar from '../components/Avatar';
import GameArt from '../components/GameArt';
import { useApp } from '../context/AppContext';
import Dropdown from '../components/Dropdown';
import { GAMES, GENRES, PLAYERS, findGame, getGame, getGenre, getPlatform, gamesInGenre, isWebGameId } from '../data/catalog';
import { ROOM_UNREAD } from '../data/community';
import { GiGamepad } from 'react-icons/gi';
import './GameRooms.css';

const GENRE_OPTIONS = [{ id: 'all', label: 'All genres' }, ...GENRES.map(gn => ({ id: gn.id, label: gn.label, icon: gn.icon }))];

const CHANNELS = [
  { id: 'general', icon: FaHashtag, label: 'general' },
  { id: 'lfg', icon: FaBullhorn, label: 'looking-for-group' },
  { id: 'clips', icon: FaImage, label: 'clips-and-highlights' },
  { id: 'voice', icon: FaVolumeUp, label: 'Squad Voice' },
];

const MEMBER_GROUPS = [
  ['online', 'Online'],
  ['ingame', 'In game'],
  ['away', 'Away'],
  ['dnd', 'Do not disturb'],
  ['offline', 'Offline'],
];

const QUICK_EMOJIS = ['🔥', '😂', '👍', '💀', 'GG', '🎯', '❤️', '😎'];
const REPLIES = ['Let\'s gooo', 'GG that was clean', 'I\'m down, add me', 'What rank are you?', 'Bro that\'s insane 💀', 'Queue up in 5?', 'Need one more for full squad', 'Facts 🔥'];


const clock = (d = new Date()) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
let msgId = 1000;

const seed = (gameId) => {
  const game = getGame(gameId);
  // Same people as the member list: players of this game first, then a few visitors.
  const crew = PLAYERS.filter(p => p.games.includes(gameId));
  const cast = [...crew, ...PLAYERS.filter(p => !p.games.includes(gameId)).slice(0, 4)];
  const lines = [
    `Anyone up for ${game.name} tonight?`,
    'Just hit a new personal best 🔥',
    'Looking for 2 more, chill vibes only',
    'GG everyone, that last match was wild',
  ];
  return lines.map((text, i) => ({
    id: `${gameId}-${i}`,
    author: cast[i % cast.length],
    text,
    time: clock(new Date(Date.now() - (lines.length - i) * 4 * 60000)),
    reactions: i === 1 ? { '🔥': 5, '😎': 2 } : i === 3 ? { GG: 3 } : {},
    mine: [],
  }));
};

// The room list shows this many rooms at a time.
const ROOM_PAGE = 50;

function GameRooms() {
  const { user, toggleGame } = useApp();
  const [params, setParams] = useSearchParams();
  const activeId = params.get('game') || GAMES[0].id;
  const game = getGame(activeId);

  const [channel, setChannel] = useState('general');
  const [threads, setThreads] = useState({});
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [roomSearch, setRoomSearch] = useState('');
  const [roomGenre, setRoomGenre] = useState('all');
  const [roomLimit, setRoomLimit] = useState(ROOM_PAGE);
  useEffect(() => { setRoomLimit(ROOM_PAGE); }, [roomSearch, roomGenre]);
  const [unread, setUnread] = useState(ROOM_UNREAD);
  const [mobileChat, setMobileChat] = useState(Boolean(params.get('game')));
  const endRef = useRef(null);
  const timers = useRef([]);

  const key = `${activeId}:${channel}`;
  const messages = threads[key] ?? (channel === 'general' ? seed(activeId) : []);

  useEffect(() => {
    setThreads(t => (t[key] ? t : { ...t, [key]: channel === 'general' ? seed(activeId) : [] }));
    setUnread(u => ({ ...u, [activeId]: 0 }));
  }, [key, activeId, channel]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typing]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const members = useMemo(() => {
    const players = PLAYERS.filter(p => p.games.includes(activeId));
    const others = PLAYERS.filter(p => !p.games.includes(activeId)).slice(0, 4);
    return [...players, ...others];
  }, [activeId]);

  // Your games first (including ones found through "search every game"), then the most active rooms.
  const myWebGames = user.games.filter(isWebGameId).map(findGame)
    .filter(g => g && (roomGenre === 'all' || g.genres.includes(roomGenre)));
  const rooms = [...myWebGames, ...gamesInGenre(roomGenre)]
    .filter(g => g.name.toLowerCase().includes(roomSearch.toLowerCase()))
    .sort((a, b) =>
      Number(user.games.includes(b.id)) - Number(user.games.includes(a.id)) || b.online - a.online);

  const mine = rooms.filter(g => user.games.includes(g.id));
  const allOthers = rooms.filter(g => !user.games.includes(g.id));
  // A page of rooms at a time; the open room always stays listed.
  const others = allOthers.slice(0, roomLimit);
  const activeOther = allOthers.find(g => g.id === activeId);
  if (activeOther && !others.includes(activeOther)) others.unshift(activeOther);
  const inMyGames = user.games.includes(game.id);
  const GenreIcon = getGenre(game.genres[0]).icon;

  const openRoom = (id) => {
    setParams({ game: id });
    setChannel('general');
    setTyping(null);
    setMobileChat(true);
  };

  const pushMessage = (targetKey, msg) => {
    setThreads(t => ({ ...t, [targetKey]: [...(t[targetKey] || []), msg] }));
  };

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const me = { name: user.username, colors: user.colors, status: user.status, level: user.level, avatar: user.avatar, isMe: true };
    pushMessage(key, { id: msgId++, author: me, text, time: clock(), reactions: {}, mine: [] });
    setDraft('');
    setEmojiOpen(false);

    const responder = members[Math.floor(Math.random() * members.length)];
    const targetKey = key;
    timers.current.push(setTimeout(() => setTyping(responder), 700));
    timers.current.push(setTimeout(() => {
      setTyping(null);
      pushMessage(targetKey, {
        id: msgId++,
        author: responder,
        text: REPLIES[Math.floor(Math.random() * REPLIES.length)],
        time: clock(),
        reactions: {},
        mine: [],
      });
    }, 2300));
  };

  const react = (id, emoji) => {
    setThreads(t => ({
      ...t,
      [key]: (t[key] || messages).map(m => {
        if (m.id !== id) return m;
        const had = m.mine.includes(emoji);
        const count = (m.reactions[emoji] || 0) + (had ? -1 : 1);
        const reactions = { ...m.reactions, [emoji]: count };
        if (count <= 0) delete reactions[emoji];
        return { ...m, reactions, mine: had ? m.mine.filter(e => e !== emoji) : [...m.mine, emoji] };
      }),
    }));
  };

  const channelInfo = CHANNELS.find(c => c.id === channel);

  return (
    <PageMotion className="rooms">
      <aside className={`rooms-list ${mobileChat ? 'm-hide' : ''}`}>
        <div className="rooms-find">
          <div className="rooms-search">
            <FaSearch />
            <input placeholder={`Find a room (${GAMES.length})`} value={roomSearch} onChange={e => setRoomSearch(e.target.value)} aria-label="Find a room" />
          </div>
          <Dropdown label="Genre" icon={GiGamepad} value={roomGenre} options={GENRE_OPTIONS} onChange={setRoomGenre} align="right" compact />
        </div>
        {rooms.length === 0 && <p className="rooms-none">No rooms found</p>}
        <div className="rooms-scroll">
          {[['Your games', mine, FaStar], ['All rooms', others, FaHashtag]].map(([label, list, LabelIcon]) => list.length > 0 && (
            <React.Fragment key={label}>
              <span className="rooms-label"><LabelIcon /> {label} <b>{label === 'All rooms' ? allOthers.length : list.length}</b></span>
              {list.map(g => {
                const count = unread[g.id] || 0;
                return (
                  <button
                    key={g.id}
                    className={`room-row ${g.id === activeId ? 'is-active' : ''}`}
                    style={{ '--from': g.from }}
                    onClick={() => openRoom(g.id)}
                  >
                    <GameArt game={g} variant="cover" className="room-row-icon" />
                    <span className="room-row-body">
                      <span className="room-row-name">{g.name}</span>
                      <span className="room-row-sub"><span className="pulse-dot" /> {g.online.toLocaleString()} online</span>
                    </span>
                    {count > 0 && g.id !== activeId && <span className="room-unread" aria-label={`${count} unread`}>{count}</span>}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
          {allOthers.length > roomLimit && (
            <button className="rooms-more" onClick={() => setRoomLimit(n => n + ROOM_PAGE)}>
              Show more rooms <b>{allOthers.length - roomLimit}</b>
            </button>
          )}
        </div>
      </aside>

      <section className={`chat ${mobileChat ? '' : 'm-hide'}`}>
        <header className="chat-head" style={{ '--from': game.from, '--to': game.to }}>
          <GameArt game={game} variant="hero" ambient className="chat-head-art" iconClassName="chat-head-art-icon" />
          <button className="chat-back" onClick={() => setMobileChat(false)} aria-label="Back to rooms"><FaArrowLeft /></button>
          <GameArt game={game} variant="cover" className="chat-head-icon" />
          <div className="chat-head-text">
            <h3>{game.name}</h3>
            <span className="chat-head-sub"><span className="pulse-dot is-live" /> {game.online.toLocaleString()} online <span className="chat-head-genre"><i>·</i> <GenreIcon /> {game.genre}</span></span>
          </div>
          <div className="chat-head-actions">
            <Link to={`/lfg?game=${game.id}`} className="btn btn--sm btn--ghost" aria-label={`Find a ${game.name} squad`} title="Find a squad"><FaBullhorn /> <span>Squads</span></Link>
            <Link to={`/games/${game.id}`} className="btn btn--sm btn--ghost" aria-label={`${game.name} game page`} title="Game page"><FaGamepad /> <span>Game page</span></Link>
            <button
              className={`btn btn--sm ${inMyGames ? 'btn--success' : 'btn--primary'}`}
              onClick={() => toggleGame(game)}
              aria-label={inMyGames ? `Remove ${game.name} from your games` : `Add ${game.name} to your games`}
              title={inMyGames ? 'In your games (click to remove)' : 'Add to your games'}
            >
              {inMyGames ? <FaCheck /> : <FaPlus />} <span>{inMyGames ? 'In your games' : 'Add game'}</span>
            </button>
          </div>
        </header>

        <nav className="channels">
          {CHANNELS.map(({ id, icon: Icon, label }) => (
            <button key={id} className={`channel ${channel === id ? 'is-active' : ''}`} onClick={() => { setChannel(id); setTyping(null); }}>
              {channel === id && <motion.span layoutId="channel-pill" className="channel-pill" />}
              <Icon /> <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="chat-scroll">
          {channel === 'voice' ? (
            <div className="voice-room">
              <div className="voice-grid">
                {members.filter(m => m.status !== 'offline').slice(0, 5).map((m, i) => (
                  <div key={m.id} className={`voice-tile ${i === 1 ? 'is-speaking' : ''}`}>
                    <Avatar name={m.name} colors={m.colors} size={64} />
                    <span>{m.name}</span>
                  </div>
                ))}
              </div>
              <p className="voice-note"><FaVolumeUp /> Voice chat is coming soon. This is a preview of the lobby.</p>
            </div>
          ) : (channel !== 'general' && messages.length === 0) ? (
            <div className="chat-empty">
              <span className="chat-empty-icon"><channelInfo.icon /></span>
              <h4>Welcome to #{channelInfo.label}</h4>
              <p>Nobody has posted here yet. Be the first!</p>
            </div>
          ) : (
            <>
            {channel === 'general' && (
              <div className="room-intro" style={{ '--from': game.from, '--to': game.to }}>
                <GameArt game={game} variant="cover" poster className="room-intro-cover" />
                <div className="room-intro-body">
                  <span className="eyebrow">Welcome to the room</span>
                  <h4>{game.name}</h4>
                  <p>
                    This is the start of <b>#general</b>. Say hi, drop highlights in <b>#clips-and-highlights</b>,
                    or post in <b>#looking-for-group</b> when you need a squad.
                  </p>
                  <div className="room-intro-stats">
                    <span><FaUsers /> {members.length} members here</span>
                    <span><span className="pulse-dot" /> {game.online.toLocaleString()} playing now</span>
                    <span className="room-intro-plats">
                      {game.platforms.map(pid => { const pl = getPlatform(pid); return <pl.icon key={pid} title={pl.label} />; })}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <AnimatePresence initial={false}>
              {messages.map(m => (
                <motion.div
                  key={m.id}
                  className={`msg ${m.author.isMe ? 'is-me' : ''}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Avatar name={m.author.name} colors={m.author.colors} size={40} src={m.author.avatar} />
                  <div className="msg-body">
                    <div className="msg-meta">
                      <span className="msg-author">{m.author.name}</span>
                      {m.author.level && <span className="msg-level">LV {m.author.level}</span>}
                      <span className="msg-time">{m.time}</span>
                    </div>
                    <p className="msg-text">{m.text}</p>
                    {Object.keys(m.reactions).length > 0 && (
                      <div className="msg-reactions">
                        {Object.entries(m.reactions).map(([emoji, count]) => (
                          <button
                            key={emoji}
                            className={`reaction ${m.mine.includes(emoji) ? 'is-mine' : ''}`}
                            onClick={() => react(m.id, emoji)}
                          >
                            {emoji} <b>{count}</b>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="msg-tools">
                    {QUICK_EMOJIS.slice(0, 4).map(e => (
                      <button key={e} onClick={() => react(m.id, e)}>{e}</button>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            </>
          )}
          <AnimatePresence>
            {typing && channel !== 'voice' && (
              <motion.div className="typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span className="typing-dots"><i /><i /><i /></span>
                <b>{typing.name}</b> is typing...
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={endRef} />
        </div>

        {channel !== 'voice' && (
          <div className="composer">
            <AnimatePresence>
              {emojiOpen && (
                <motion.div className="emoji-pop" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                  {QUICK_EMOJIS.map(e => (
                    <button key={e} onClick={() => setDraft(d => `${d}${d && !d.endsWith(' ') ? ' ' : ''}${e} `)}>{e}</button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <button className="composer-btn" onClick={() => setEmojiOpen(o => !o)} aria-label="Emoji"><FaSmile /></button>
            <input
              placeholder={`Message #${channelInfo.label}`}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
            />
            <motion.button className="composer-send" whileTap={{ scale: 0.9 }} onClick={send} disabled={!draft.trim()} aria-label="Send">
              <FaPaperPlane />
            </motion.button>
          </div>
        )}
      </section>

      <aside className="members">
        <h4><FaUsers /> Members <b>{members.length}</b></h4>
        {MEMBER_GROUPS.map(([status, label]) => {
          const group = members.filter(m => m.status === status);
          if (!group.length) return null;
          return (
            <div key={status} className="member-group">
              <span className="member-group-label">{label} — {group.length}</span>
              {group.map(m => (
                <Link key={m.id} to={`/players?q=${encodeURIComponent(m.name)}`} className={`member ${status === 'offline' ? 'is-off' : ''}`} title={`View ${m.name}`}>
                  <Avatar name={m.name} colors={m.colors} size={34} status={m.status} />
                  <div className="member-body">
                    <span className="member-name">{m.name}</span>
                    <span className="member-sub">{status === 'ingame' ? `Playing ${getGame(m.games[0]).name}` : m.rank}</span>
                  </div>
                  {m.level && <span className="member-level">{m.level}</span>}
                </Link>
              ))}
            </div>
          );
        })}
      </aside>
    </PageMotion>
  );
}

export default GameRooms;
