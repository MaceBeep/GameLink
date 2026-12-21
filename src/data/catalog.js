import {
  GiPistolGun, GiMagicSwirl, GiCrossedSwords, GiMining, GiRocket, GiCastle,
  GiTargetShot, GiRaceCar, GiSoccerBall, GiSwordman,
} from 'react-icons/gi';
import {
  FaDesktop, FaMobileAlt, FaPlaystation, FaXbox, FaFire, FaCouch, FaStopwatch,
  FaBookOpen, FaCompass, FaDumbbell, FaMedal, FaUserFriends,
} from 'react-icons/fa';

const steam = (appId) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg`;
const local = (id) => `${process.env.PUBLIC_URL}/games/${id}.jpg`;

export const GAMES = [
  { id: 'valorant', name: 'Valorant', genre: 'Tactical FPS', online: 2431, icon: GiPistolGun, image: local('valorant'), from: '#ff4655', to: '#5c0d1a' },
  { id: 'genshin', name: 'Genshin Impact', genre: 'Action RPG', online: 1822, icon: GiMagicSwirl, image: local('genshin'), from: '#5b8af5', to: '#1b2466' },
  { id: 'mlbb', name: 'Mobile Legends', genre: 'MOBA', online: 3104, icon: GiCrossedSwords, image: local('mlbb'), from: '#ff9800', to: '#6b2a00' },
  { id: 'minecraft', name: 'Minecraft', genre: 'Sandbox', online: 1530, icon: GiMining, image: local('minecraft'), from: '#5fbf3a', to: '#1a420f' },
  { id: 'fortnite', name: 'Fortnite', genre: 'Battle Royale', online: 2012, icon: GiRocket, image: local('fortnite'), from: '#00c2e8', to: '#33108f' },
  { id: 'lol', name: 'League of Legends', genre: 'MOBA', online: 2720, icon: GiCastle, image: local('lol'), from: '#d4a843', to: '#0a2d36' },
  { id: 'apex', name: 'Apex Legends', genre: 'Battle Royale', online: 1675, icon: GiTargetShot, image: steam(1172470), from: '#e33b3b', to: '#360909' },
  { id: 'rocketleague', name: 'Rocket League', genre: 'Sports', online: 980, icon: GiRaceCar, image: steam(252950), from: '#2f8cff', to: '#3d1a00' },
  { id: 'eafc', name: 'EA Sports FC', genre: 'Sports', online: 1410, icon: GiSoccerBall, image: steam(2669320), from: '#21d07a', to: '#062b1a' },
  { id: 'eldenring', name: 'Elden Ring', genre: 'Souls-like', online: 760, icon: GiSwordman, image: steam(1245620), from: '#c9a86a', to: '#231a0c' },
];

export const getGame = (id) => GAMES.find(g => g.id === id) || GAMES[0];

export const PLATFORMS = [
  { id: 'pc', label: 'PC', icon: FaDesktop },
  { id: 'playstation', label: 'PlayStation', icon: FaPlaystation },
  { id: 'xbox', label: 'Xbox', icon: FaXbox },
  { id: 'mobile', label: 'Mobile', icon: FaMobileAlt },
];

export const getPlatform = (id) => PLATFORMS.find(p => p.id === id) || PLATFORMS[0];

export const PLAY_STYLES = [
  { id: 'Competitive', icon: FaFire },
  { id: 'Casual', icon: FaCouch },
  { id: 'Speedrunner', icon: FaStopwatch },
  { id: 'Story Lover', icon: FaBookOpen },
  { id: 'Explorer', icon: FaCompass },
  { id: 'Grinder', icon: FaDumbbell },
  { id: 'Completionist', icon: FaMedal },
  { id: 'Social', icon: FaUserFriends },
];

export const STATUSES = [
  { id: 'online', label: 'Online' },
  { id: 'ingame', label: 'In Game' },
  { id: 'away', label: 'Away' },
  { id: 'dnd', label: 'Do Not Disturb' },
];

export const PLAYERS = [
  { id: 1, name: 'AceSniper', colors: ['#ff4655', '#7a1020'], level: 42, status: 'ingame', platform: 'pc', games: ['valorant', 'apex'], style: 'Competitive', rank: 'Immortal 2', match: 94 },
  { id: 2, name: 'ZhongliMain', colors: ['#f5c451', '#8a5a00'], level: 37, status: 'online', platform: 'pc', games: ['genshin', 'eldenring'], style: 'Explorer', rank: 'AR 58', match: 88 },
  { id: 3, name: 'MythicPush', colors: ['#ff9800', '#c2185b'], level: 51, status: 'online', platform: 'mobile', games: ['mlbb', 'valorant'], style: 'Competitive', rank: 'Mythic', match: 91 },
  { id: 4, name: 'BlockMaster', colors: ['#5fbf3a', '#0f5132'], level: 19, status: 'away', platform: 'pc', games: ['minecraft', 'fortnite'], style: 'Casual', rank: 'Builder', match: 72 },
  { id: 5, name: 'ApexPred', colors: ['#e33b3b', '#2b0a3d'], level: 63, status: 'ingame', platform: 'playstation', games: ['apex', 'fortnite'], style: 'Grinder', rank: 'Predator', match: 85 },
  { id: 6, name: 'CozyPixel', colors: ['#f472b6', '#7c3aed'], level: 14, status: 'offline', platform: 'pc', games: ['minecraft', 'genshin'], style: 'Casual', rank: 'Unranked', match: 67 },
  { id: 7, name: 'PSWarrior', colors: ['#2f8cff', '#0b1d4d'], level: 28, status: 'online', platform: 'playstation', games: ['eafc', 'rocketleague'], style: 'Social', rank: 'Div 3', match: 79 },
  { id: 8, name: 'XboxElite', colors: ['#21d07a', '#0b3d22'], level: 45, status: 'away', platform: 'xbox', games: ['fortnite', 'apex'], style: 'Competitive', rank: 'Champion', match: 82 },
  { id: 9, name: 'LuneTide', colors: ['#5b8af5', '#a855f7'], level: 33, status: 'online', platform: 'mobile', games: ['mlbb', 'genshin'], style: 'Social', rank: 'Mythical Glory', match: 90 },
  { id: 10, name: 'TarnishedOne', colors: ['#c9a86a', '#3d2a10'], level: 57, status: 'dnd', platform: 'pc', games: ['eldenring', 'lol'], style: 'Completionist', rank: 'Diamond I', match: 76 },
];
