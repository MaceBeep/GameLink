import { PLAYERS } from './catalog';

const p = (id) => PLAYERS.find(x => x.id === id);

// Seed squads for the LFG board (also previewed on Home and game pages).
export const INITIAL_POSTS = [
  { id: 1, gameId: 'valorant', host: p(1), title: 'Ranked push to Ascendant, need 2 with comms', rank: 'Diamond+', size: 5, joined: [p(3), p(8)], vibe: 'Competitive', platform: 'pc', mic: true, startsIn: 'Now' },
  { id: 2, gameId: 'genshin', host: p(2), title: 'Weekly bosses co-op, AR 50+ welcome', rank: 'AR 50+', size: 4, joined: [p(9)], vibe: 'Chill', platform: 'pc', mic: false, startsIn: '10 min' },
  { id: 3, gameId: 'mlbb', host: p(3), title: 'Mythic grind, need tank and roamer', rank: 'Legend+', size: 5, joined: [p(9), p(1), p(5)], vibe: 'Competitive', platform: 'mobile', mic: true, startsIn: 'Now' },
  { id: 4, gameId: 'minecraft', host: p(4), title: 'Fresh survival SMP, builders and redstone nerds', rank: 'Any', size: 8, joined: [p(6), p(2)], vibe: 'Chill', platform: 'pc', mic: false, startsIn: '30 min' },
  { id: 5, gameId: 'apex', host: p(5), title: 'Diamond ranked trios, looking for an IGL', rank: 'Diamond', size: 3, joined: [p(8), p(1)], vibe: 'Competitive', platform: 'playstation', mic: true, startsIn: '5 min' },
  { id: 6, gameId: 'rocketleague', host: p(7), title: 'Casual 2v2s, just vibing tonight', rank: 'Gold+', size: 2, joined: [], vibe: 'Chill', platform: 'playstation', mic: false, startsIn: 'Now' },
  { id: 7, gameId: 'phasmophobia', host: p(11), title: 'Nightmare difficulty ghost hunt, brave souls only', rank: 'Lvl 50+', size: 4, joined: [p(6)], vibe: 'Chill', platform: 'pc', mic: true, startsIn: '15 min' },
  { id: 8, gameId: 'lethalcompany', host: p(11), title: 'Scrap run with chaos energy, proximity chat', rank: 'Any', size: 4, joined: [p(4), p(1)], vibe: 'Chill', platform: 'pc', mic: true, startsIn: 'Now' },
  { id: 9, gameId: 'mariokart', host: p(12), title: '150cc online cups, friend code in chat', rank: 'Any', size: 4, joined: [p(6)], vibe: 'Chill', platform: 'switch', mic: false, startsIn: 'Now' },
  { id: 10, gameId: 'tekken8', host: p(13), title: 'FT5 sets, want to lab punishes after', rank: 'Garyu+', size: 2, joined: [], vibe: 'Competitive', platform: 'playstation', mic: true, startsIn: '20 min' },
  { id: 11, gameId: 'rust', host: p(14), title: 'Wipe day zerg, need farmers and a builder', rank: 'Any', size: 6, joined: [p(8), p(5)], vibe: 'Competitive', platform: 'xbox', mic: true, startsIn: '1 hr' },
  { id: 12, gameId: 'pubgm', host: p(3), title: 'Conqueror push squad, Erangel only', rank: 'Ace+', size: 4, joined: [p(9)], vibe: 'Competitive', platform: 'mobile', mic: true, startsIn: 'Now' },
];

// Unread message counts per game room.
export const ROOM_UNREAD = { valorant: 4, mlbb: 12, apex: 2, lol: 7 };

export const totalUnread = Object.values(ROOM_UNREAD).reduce((a, b) => a + b, 0);
