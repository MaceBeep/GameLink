import {
  GiPistolGun, GiMagicSwirl, GiCrossedSwords, GiMining, GiRocket, GiCastle,
  GiTargetShot, GiRaceCar, GiSoccerBall, GiSwordman, GiCrosshair, GiParachute,
  GiGhost, GiSpellBook, GiPunchBlast, GiBrokenSkull, GiCampfire, GiCube,
  GiTrophyCup, GiSteeringWheel, GiBoxingGlove, GiPartyPopper, GiChessKnight,
  GiHouse, GiSpiderWeb, GiDeathSkull, GiPirateFlag, GiMonkey, GiCardAceSpades,
  GiDinosaurRex, GiLightSabers, GiCyberEye, GiSamuraiHelmet, GiMushroom,
  GiBasketballBall, GiSpaceship, GiWolfHead, GiRobotGolem, GiFlame, GiTank,
  GiChicken, GiBatMask, GiOni, GiSpartanHelmet, GiDragonHead, GiJumpAcross,
  GiPerspectiveDiceSixFacesRandom, GiPuzzle, GiMusicalNotes, GiConsoleController,
} from 'react-icons/gi';
import {
  FaDesktop, FaMobileAlt, FaPlaystation, FaXbox, FaFire, FaCouch, FaStopwatch,
  FaBookOpen, FaCompass, FaDumbbell, FaMedal, FaUserFriends, FaBolt, FaGem, FaCompactDisc,
} from 'react-icons/fa';
import { BsNintendoSwitch } from 'react-icons/bs';
import GAME_ROWS from './games';

export const PLATFORMS = [
  { id: 'pc', label: 'PC', icon: FaDesktop },
  { id: 'playstation', label: 'PlayStation', icon: FaPlaystation },
  { id: 'xbox', label: 'Xbox', icon: FaXbox },
  { id: 'switch', label: 'Nintendo', icon: BsNintendoSwitch },
  { id: 'mobile', label: 'Mobile', icon: FaMobileAlt },
];

export const getPlatform = (id) => PLATFORMS.find(p => p.id === id) || PLATFORMS[0];

export const GENRES = [
  { id: 'shooter', label: 'Shooter', icon: GiCrosshair, color: '#ef4444' },
  { id: 'battleroyale', label: 'Battle Royale', icon: GiParachute, color: '#f97316' },
  { id: 'horror', label: 'Horror', icon: GiGhost, color: '#be123c' },
  { id: 'moba', label: 'MOBA', icon: GiCrossedSwords, color: '#f59e0b' },
  { id: 'rpg', label: 'RPG', icon: GiSpellBook, color: '#a855f7' },
  { id: 'action', label: 'Action-Adventure', icon: GiPunchBlast, color: '#3b82f6' },
  { id: 'soulslike', label: 'Souls-like', icon: GiBrokenSkull, color: '#c9a86a' },
  { id: 'platformer', label: 'Platformer', icon: GiJumpAcross, color: '#facc15' },
  { id: 'roguelike', label: 'Roguelike', icon: GiPerspectiveDiceSixFacesRandom, color: '#d946ef' },
  { id: 'survival', label: 'Survival', icon: GiCampfire, color: '#fb923c' },
  { id: 'sandbox', label: 'Sandbox', icon: GiCube, color: '#22c55e' },
  { id: 'sports', label: 'Sports', icon: GiTrophyCup, color: '#10b981' },
  { id: 'racing', label: 'Racing', icon: GiSteeringWheel, color: '#06b6d4' },
  { id: 'fighting', label: 'Fighting', icon: GiBoxingGlove, color: '#e11d48' },
  { id: 'party', label: 'Party & Co-op', icon: GiPartyPopper, color: '#ec4899' },
  { id: 'strategy', label: 'Strategy & Cards', icon: GiChessKnight, color: '#6366f1' },
  { id: 'puzzle', label: 'Puzzle', icon: GiPuzzle, color: '#2dd4bf' },
  { id: 'rhythm', label: 'Rhythm & Music', icon: GiMusicalNotes, color: '#38bdf8' },
  { id: 'mmo', label: 'MMO', icon: GiCastle, color: '#8b5cf6' },
  { id: 'cozy', label: 'Cozy & Sim', icon: GiHouse, color: '#84cc16' },
];

export const getGenre = (id) => GENRES.find(g => g.id === id) || GENRES[0];

// Release eras, newest first.
export const ERAS = [
  { id: 'new', label: 'New releases', range: '2025–2026', icon: FaBolt, color: '#f472b6', test: (y) => y >= 2025 },
  { id: 'modern', label: 'Modern', range: '2010–2024', icon: FaGem, color: '#818cf8', test: (y) => y >= 2010 && y < 2025 },
  { id: 'classic', label: '2000s classics', range: '2000–2009', icon: FaCompactDisc, color: '#22d3ee', test: (y) => y >= 2000 && y < 2010 },
  { id: 'retro', label: 'Retro', range: 'Before 2000', icon: GiConsoleController, color: '#facc15', test: (y) => y > 0 && y < 2000 },
];

export const getEra = (id) => ERAS.find(e => e.id === id) || null;
export const eraOf = (game) => ERAS.find(e => e.test(game.year || 0)) || null;

// ---------- Art ----------
// Pictures are linked from where they officially live, never copied into the repo:
//   number               Steam app id, standard image paths (header, cover, hero, logo)
//   { s, c, h, d, ... }  Steam app with newer hashed paths (c = cover, h = hero, d = header;
//                        nc / nh / nl = no cover / hero / logo)
//   { w, r, k }          Wikipedia image (box art, or k: 'l' for a logo), r = width / height
//   { i, sh }            App Store icon, plus a landscape screenshot when there is one
const STEAM = 'https://cdn.cloudflare.steamstatic.com/steam/apps';
const STEAM_ASSETS = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps';
const WIKI = 'https://upload.wikimedia.org/wikipedia/';
const APPLE = 'https://is1-ssl.mzstatic.com/image/thumb/';

function steamArt(id, o = {}) {
  const at = (file) => `${STEAM}/${id}/${file}`;
  const hashed = (path) => `${STEAM_ASSETS}/${id}/${path}`;
  return {
    steamId: id,
    image: o.d ? hashed(o.d) : at('header.jpg'),
    cover: o.nc ? undefined : o.c ? hashed(o.c) : at('library_600x900.jpg'),
    hero: o.nh ? undefined : o.h ? hashed(o.h) : at('library_hero.jpg'),
    logo: o.nl ? undefined : at('logo.png'),
  };
}

export function artFrom(spec) {
  if (spec == null) return {};
  if (typeof spec === 'number') return steamArt(spec);
  if (spec.s) return steamArt(spec.s, spec);
  if (spec.w) {
    const src = /^https?:/.test(spec.w) ? spec.w : WIKI + spec.w;
    const logo = spec.k === 'l';
    return { poster: { src, ratio: spec.r || 0.7, kind: logo ? 'logo' : 'box' }, ...(logo ? { logo: src } : {}) };
  }
  if (spec.i) return { poster: { src: APPLE + spec.i, ratio: 1, kind: 'icon' }, ...(spec.sh ? { shot: APPLE + spec.sh } : {}) };
  return {};
}

// ---------- Games ----------
// Platform shorthand in games.js: P = PC, S = PlayStation, X = Xbox, N = Nintendo, M = Mobile
const PLATFORM_CODES = { P: 'pc', S: 'playstation', X: 'xbox', N: 'switch', M: 'mobile' };

// Hand-picked fallback icons (shown when a game has no picture); others use their genre's icon.
const ICONS = {
  valorant: GiPistolGun, destiny2: GiSpaceship, deltaforce: GiTank, battlefield6: GiTank, warframe: GiRobotGolem,
  deeprock: GiMining, l4d2: GiDeathSkull, apex: GiTargetShot, fortnite: GiRocket, pubg: GiChicken, pubgm: GiChicken,
  freefire: GiFlame, naraka: GiSamuraiHelmet, dbd: GiDeathSkull, revillage: GiWolfHead, deadspace: GiSpaceship,
  lol: GiCastle, dota2: GiDragonHead, genshin: GiMagicSwirl, hsr: GiSpaceship, bg3: GiDragonHead, cyberpunk: GiCyberEye,
  witcher3: GiWolfHead, diablo4: GiDeathSkull, starfield: GiSpaceship, dragonsdogma2: GiDragonHead,
  monsterhunter: GiDinosaurRex, eldenring: GiSwordman, darksouls3: GiFlame, sekiro: GiSamuraiHelmet, wukong: GiMonkey,
  hollowknight: GiBatMask, godofwar: GiSpartanHelmet, ghostoftsushima: GiSamuraiHelmet, spiderman2: GiSpiderWeb,
  jedisurvivor: GiLightSabers, spacemarine2: GiSpartanHelmet, detroit: GiRobotGolem, hades: GiFlame, hades2: GiFlame,
  seaofthieves: GiPirateFlag, minecraft: GiMining, eafc: GiSoccerBall, rocketleague: GiRaceCar,
  nba2k: GiBasketballBall, efootball: GiSoccerBall, rematch: GiSoccerBall, forza: GiRaceCar, mariokart: GiRaceCar,
  granturismo: GiRaceCar, tekken8: GiOni, mk1: GiDragonHead, amongus: GiSpaceship, aoe4: GiCastle,
  clashroyale: GiCardAceSpades, marvelsnap: GiCardAceSpades, balatro: GiCardAceSpades, masterduel: GiCardAceSpades,
  animalcrossing: GiMushroom,
};

function makeGame({ id, name, genres, platforms, year, online, art, from, to, icon, ...extra }) {
  return {
    id,
    name,
    genres,
    genre: getGenre(genres[0]).label,
    platforms,
    year,
    online,
    ...art,
    from,
    to,
    icon: icon || ICONS[id] || getGenre(genres[0]).icon,
    ...extra,
  };
}

export const GAMES = GAME_ROWS.map(([id, name, genres, codes, year, online, art, from, to]) => makeGame({
  id,
  name,
  genres: genres.split(' '),
  platforms: codes.split('').map(c => PLATFORM_CODES[c]),
  year,
  online,
  art: artFrom(art),
  from,
  to,
}));

const INDEX = new Map(GAMES.map(g => [g.id, g]));

// ---------- Games found through "search every game" ----------
// They are not part of the catalog, so they are kept here (and in localStorage) once seen,
// which lets profiles, rooms and game pages show them after a reload.
const WEB_KEY = 'forgelink:web-games';
const WEB_LIMIT = 300;
const webGames = new Map();

export const isWebGameId = (id) => typeof id === 'string' && /^w\d+$/.test(id);

export function webGameFromStored(s) {
  const genre = getGenre(s.genres[0]);
  return makeGame({
    id: s.id,
    name: s.name,
    genres: s.genres,
    platforms: s.platforms,
    year: s.year,
    online: s.online,
    art: s.img ? artFrom({ w: s.img, r: s.r, k: s.k }) : {},
    from: genre.color,
    to: '#0b0b16',
    web: { title: s.title, blurb: s.blurb, stored: s },
  });
}

function saveWebGames() {
  try {
    const list = [...webGames.values()].slice(-WEB_LIMIT).map(g => g.web.stored);
    localStorage.setItem(WEB_KEY, JSON.stringify(list));
  } catch {
    // Storage full or unavailable: web games just won't survive a reload.
  }
}

try {
  const saved = JSON.parse(localStorage.getItem(WEB_KEY)) || [];
  saved.forEach(s => webGames.set(s.id, webGameFromStored(s)));
} catch {
  // Corrupt or missing storage: start empty.
}

// Remember web games (stored compact form). Returns the game objects.
export function registerWebGames(storedList) {
  const games = storedList.map(s => {
    const g = webGameFromStored(s);
    webGames.delete(g.id);
    webGames.set(g.id, g);
    return g;
  });
  if (games.length) saveWebGames();
  return games;
}

// A game by id, or undefined when it isn't known.
export const findGame = (id) => INDEX.get(id) || webGames.get(id);

export const getGame = (id) => findGame(id) || GAMES[0];

export const gamesInGenre = (genreId) =>
  genreId === 'all' ? GAMES : GAMES.filter(g => g.genres.includes(genreId));

export const gamesInEra = (eraId) => {
  const era = getEra(eraId);
  return era ? GAMES.filter(g => era.test(g.year || 0)) : GAMES;
};

export const byOnline = (a, b) => b.online - a.online;

// "PC, PlayStation and Xbox"
export const platformList = (game) => {
  const labels = game.platforms.map(id => getPlatform(id).label);
  if (!labels.length) return 'classic hardware';
  return labels.length > 1 ? `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}` : labels[0];
};

export const similarGames = (game, count = 12) =>
  GAMES.filter(g => g.id !== game.id && g.genres.includes(game.genres[0])).sort(byOnline).slice(0, count);


// Hand-picked spotlight for the home carousel.
export const FEATURED = [
  { id: 'arcraiders', kicker: 'Most played this season', tagline: 'Scavenge a surface overrun by machines, then decide who you trust on the way out.' },
  { id: 'battlefield6', kicker: 'All-out war', tagline: 'Huge maps, buildings that crumble and squads of four. Bring a friend who can fly.' },
  { id: 'silksong', kicker: 'Community favourite', tagline: 'Climb a haunted kingdom of silk and song as Hornet, with sharper moves and fiercer foes.' },
  { id: 'clairobscur', kicker: 'Story of the year', tagline: 'Lead the last expedition against the Paintress in a turn-based RPG you play in real time.' },
  { id: 'phasmophobia', kicker: 'Horror night', tagline: 'Grab the EMF reader and your bravest friends. Something is waiting in the house.' },
  { id: 'helldivers2', kicker: 'Squad pick', tagline: 'Drop in with three friends and spread managed democracy, one airstrike at a time.' },
  { id: 'monsterhunter', kicker: 'Hunt together', tagline: 'Track colossal beasts across living ecosystems and forge new gear from every hunt.' },
];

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
  { id: 1, name: 'AceSniper', colors: ['#ff4655', '#7a1020'], level: 42, status: 'ingame', platform: 'pc', games: ['valorant', 'cs2', 'apex'], style: 'Competitive', rank: 'Immortal 2', match: 94 },
  { id: 2, name: 'ZhongliMain', colors: ['#f5c451', '#8a5a00'], level: 37, status: 'online', platform: 'pc', games: ['genshin', 'hsr', 'eldenring'], style: 'Explorer', rank: 'AR 58', match: 88 },
  { id: 3, name: 'MythicPush', colors: ['#ff9800', '#c2185b'], level: 51, status: 'online', platform: 'mobile', games: ['mlbb', 'pubgm', 'codm'], style: 'Competitive', rank: 'Mythic', match: 91 },
  { id: 4, name: 'BlockMaster', colors: ['#5fbf3a', '#0f5132'], level: 19, status: 'away', platform: 'pc', games: ['minecraft', 'terraria', 'fortnite'], style: 'Casual', rank: 'Builder', match: 72 },
  { id: 5, name: 'ApexPred', colors: ['#e33b3b', '#2b0a3d'], level: 63, status: 'ingame', platform: 'playstation', games: ['apex', 'fortnite', 'cod'], style: 'Grinder', rank: 'Predator', match: 85 },
  { id: 6, name: 'CozyPixel', colors: ['#f472b6', '#7c3aed'], level: 14, status: 'offline', platform: 'switch', games: ['stardew', 'animalcrossing', 'minecraft'], style: 'Casual', rank: 'Unranked', match: 67 },
  { id: 7, name: 'PSWarrior', colors: ['#2f8cff', '#0b1d4d'], level: 28, status: 'online', platform: 'playstation', games: ['eafc', 'rocketleague', 'nba2k'], style: 'Social', rank: 'Div 3', match: 79 },
  { id: 8, name: 'XboxElite', colors: ['#21d07a', '#0b3d22'], level: 45, status: 'away', platform: 'xbox', games: ['halo', 'battlefield6', 'apex'], style: 'Competitive', rank: 'Champion', match: 82 },
  { id: 9, name: 'LuneTide', colors: ['#5b8af5', '#a855f7'], level: 33, status: 'online', platform: 'mobile', games: ['mlbb', 'genshin', 'pokemongo'], style: 'Social', rank: 'Mythical Glory', match: 90 },
  { id: 10, name: 'TarnishedOne', colors: ['#c9a86a', '#3d2a10'], level: 57, status: 'dnd', platform: 'pc', games: ['eldenring', 'sekiro', 'lol'], style: 'Completionist', rank: 'Diamond I', match: 76 },
  { id: 11, name: 'NightTerror', colors: ['#be123c', '#1a0505'], level: 31, status: 'online', platform: 'pc', games: ['phasmophobia', 'lethalcompany', 'dbd'], style: 'Social', rank: 'Ghost Hunter', match: 87 },
  { id: 12, name: 'KartQueen', colors: ['#ef4444', '#1e3a8a'], level: 22, status: 'ingame', platform: 'switch', games: ['mariokart', 'smash', 'splatoon3'], style: 'Casual', rank: 'Star Rank', match: 74 },
  { id: 13, name: 'ComboKing', colors: ['#f97316', '#4c1d95'], level: 48, status: 'online', platform: 'playstation', games: ['tekken8', 'sf6', 'mk1'], style: 'Competitive', rank: 'Tekken God', match: 80 },
  { id: 14, name: 'SurvivorZero', colors: ['#65a30d', '#0f1f05'], level: 39, status: 'away', platform: 'xbox', games: ['rust', 'dyinglight2', 'sonsoftheforest'], style: 'Grinder', rank: 'Veteran', match: 78 },
];
