import React, { useState } from 'react';
import { FaGamepad, FaPaperPlane, FaUsers, FaArrowLeft } from 'react-icons/fa';
import './GameRooms.css';

const ROOMS = [
  { id: 1, name: 'Valorant', members: 234, color: '#ff4655', messages: [
    { user: 'AceSniper', text: 'Anyone for ranked?', time: '2m ago' },
    { user: 'PhoenixMain', text: 'I\'m down, what rank?', time: '1m ago' },
  ]},
  { id: 2, name: 'Genshin Impact', members: 189, color: '#5b8af5', messages: [
    { user: 'AdventureRank55', text: 'Need help with Spiral Abyss floor 12', time: '5m ago' },
    { user: 'Zhongli_Main', text: 'I can help! Add me', time: '3m ago' },
  ]},
  { id: 3, name: 'MLBB', members: 312, color: '#ff9800', messages: [
    { user: 'MythicGrinder', text: 'LF jungler for ranked push', time: '1m ago' },
  ]},
  { id: 4, name: 'Minecraft', members: 156, color: '#56ab2f', messages: [
    { user: 'BlockBuilder', text: 'Just started a new survival server!', time: '8m ago' },
    { user: 'RedstonePro', text: 'IP?', time: '7m ago' },
    { user: 'BlockBuilder', text: 'DM me for the link', time: '6m ago' },
  ]},
  { id: 5, name: 'Fortnite', members: 201, color: '#00b4d8', messages: [] },
  { id: 6, name: 'League of Legends', members: 278, color: '#c89b3c', messages: [] },
  { id: 7, name: 'Apex Legends', members: 167, color: '#da292a', messages: [] },
  { id: 8, name: 'CS2', members: 245, color: '#de9b35', messages: [] },
];

function GameRooms() {
  const [activeRoom, setActiveRoom] = useState(null);
  const [message, setMessage] = useState('');
  const [roomMessages, setRoomMessages] = useState(
    ROOMS.reduce((acc, room) => ({ ...acc, [room.id]: room.messages }), {})
  );

  const sendMessage = () => {
    if (!message.trim() || !activeRoom) return;
    setRoomMessages(prev => ({
      ...prev,
      [activeRoom.id]: [...prev[activeRoom.id], { user: 'You', text: message, time: 'now' }],
    }));
    setMessage('');
  };

  const room = activeRoom;

  return (
    <div className="rooms-page">
      <div className={`rooms-sidebar ${room ? 'hidden-mobile' : ''}`}>
        <h2>Game Rooms</h2>
        <div className="rooms-list">
          {ROOMS.map(r => (
            <button
              key={r.id}
              className={`room-item ${room?.id === r.id ? 'active' : ''}`}
              onClick={() => setActiveRoom(r)}
            >
              <div className="room-icon" style={{ background: `${r.color}22`, color: r.color }}>
                <FaGamepad />
              </div>
              <div className="room-meta">
                <span className="room-name">{r.name}</span>
                <span className="room-members"><FaUsers /> {r.members}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className={`chat-area ${!room ? 'hidden-mobile' : ''}`}>
        {room ? (
          <>
            <div className="chat-header">
              <button className="back-btn" onClick={() => setActiveRoom(null)}>
                <FaArrowLeft />
              </button>
              <div className="room-icon" style={{ background: `${room.color}22`, color: room.color }}>
                <FaGamepad />
              </div>
              <div>
                <h3>{room.name}</h3>
                <span className="member-count">{room.members} members</span>
              </div>
            </div>
            <div className="chat-messages">
              {roomMessages[room.id]?.map((msg, i) => (
                <div key={i} className={`message ${msg.user === 'You' ? 'own' : ''}`}>
                  <span className="msg-user">{msg.user}</span>
                  <span className="msg-text">{msg.text}</span>
                  <span className="msg-time">{msg.time}</span>
                </div>
              ))}
              {roomMessages[room.id]?.length === 0 && (
                <div className="empty-chat">No messages yet. Start the conversation!</div>
              )}
            </div>
            <div className="chat-input">
              <input
                placeholder={`Message ${room.name}...`}
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage}><FaPaperPlane /></button>
            </div>
          </>
        ) : (
          <div className="no-room">
            <FaGamepad className="no-room-icon" />
            <h3>Select a room to start chatting</h3>
          </div>
        )}
      </div>
    </div>
  );
}

export default GameRooms;
