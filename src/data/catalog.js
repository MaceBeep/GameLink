import {
  GiPistolGun, GiMagicSwirl, GiCrossedSwords, GiMining, GiRocket, GiCastle,
  GiTargetShot, GiRaceCar, GiSoccerBall, GiSwordman, GiCrosshair, GiParachute,
  GiGhost, GiSpellBook, GiPunchBlast, GiBrokenSkull, GiCampfire, GiCube,
  GiTrophyCup, GiSteeringWheel, GiBoxingGlove, GiPartyPopper, GiChessKnight,
  GiHouse, GiSpiderWeb, GiDeathSkull, GiPirateFlag, GiMonkey, GiCardAceSpades,
  GiDinosaurRex, GiLightSabers, GiCyberEye, GiSamuraiHelmet, GiMushroom,
  GiBasketballBall, GiSpaceship, GiWolfHead, GiRobotGolem, GiFlame, GiTank,
  GiChicken, GiBatMask, GiOni, GiSpartanHelmet, GiDragonHead,
} from 'react-icons/gi';
import {
  FaDesktop, FaMobileAlt, FaPlaystation, FaXbox, FaFire, FaCouch, FaStopwatch,
  FaBookOpen, FaCompass, FaDumbbell, FaMedal, FaUserFriends,
} from 'react-icons/fa';
import { BsNintendoSwitch } from 'react-icons/bs';

const STEAM_CDN = 'https://cdn.cloudflare.steamstatic.com/steam/apps';
// Steam apps that have a header image but no library art (portrait cover, hero, logo).
const NO_LIBRARY_ART = new Set([319510]);

// Art sources. Steam games get the wide header, a portrait cover, a hero banner and a
// transparent logo. Other games read optional local files from public/game-art/
// (kept out of git); anything missing falls back to a generated poster.
const steam = (appId) => ({
  steamId: appId,
  image: `${STEAM_CDN}/${appId}/header.jpg`,
  ...(NO_LIBRARY_ART.has(appId) ? {} : {
    cover: `${STEAM_CDN}/${appId}/library_600x900.jpg`,
    hero: `${STEAM_CDN}/${appId}/library_hero.jpg`,
    logo: `${STEAM_CDN}/${appId}/logo.png`,
  }),
});
const local = (id) => ({ image: `${process.env.PUBLIC_URL}/game-art/${id}.jpg` });

export const PLATFORMS = [
  { id: 'pc', label: 'PC', icon: FaDesktop },
  { id: 'playstation', label: 'PlayStation', icon: FaPlaystation },
  { id: 'xbox', label: 'Xbox', icon: FaXbox },
  { id: 'switch', label: 'Switch', icon: BsNintendoSwitch },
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
  { id: 'survival', label: 'Survival', icon: GiCampfire, color: '#fb923c' },
  { id: 'sandbox', label: 'Sandbox', icon: GiCube, color: '#22c55e' },
  { id: 'sports', label: 'Sports', icon: GiTrophyCup, color: '#10b981' },
  { id: 'racing', label: 'Racing', icon: GiSteeringWheel, color: '#06b6d4' },
  { id: 'fighting', label: 'Fighting', icon: GiBoxingGlove, color: '#e11d48' },
  { id: 'party', label: 'Party & Co-op', icon: GiPartyPopper, color: '#ec4899' },
  { id: 'strategy', label: 'Strategy & Cards', icon: GiChessKnight, color: '#6366f1' },
  { id: 'mmo', label: 'MMO', icon: GiCastle, color: '#8b5cf6' },
  { id: 'cozy', label: 'Cozy & Sim', icon: GiHouse, color: '#84cc16' },
];

export const getGenre = (id) => GENRES.find(g => g.id === id) || GENRES[0];

// Platform shorthand: P = PC, S = PlayStation, X = Xbox, N = Nintendo Switch, M = Mobile
const PLATFORM_CODES = { P: 'pc', S: 'playstation', X: 'xbox', N: 'switch', M: 'mobile' };

const game = (id, name, genres, codes, online, art, from, to, icon) => ({
  id,
  name,
  genres,
  genre: getGenre(genres[0]).label,
  platforms: codes.split('').map(c => PLATFORM_CODES[c]),
  online,
  ...art,
  from,
  to,
  icon: icon || getGenre(genres[0]).icon,
});

export const GAMES = [
  // Shooters
  game('valorant', 'Valorant', ['shooter'], 'PSX', 2431, local('valorant'), '#ff4655', '#5c0d1a', GiPistolGun),
  game('cs2', 'Counter-Strike 2', ['shooter'], 'P', 3380, steam(730), '#e5a632', '#1b2430'),
  game('cod', 'Call of Duty', ['shooter', 'battleroyale'], 'PSX', 2875, steam(1938090), '#9ca3af', '#111827'),
  game('codm', 'Call of Duty: Mobile', ['shooter', 'battleroyale'], 'M', 2210, local('codm'), '#f59e0b', '#1f2937'),
  game('overwatch', 'Overwatch 2', ['shooter'], 'PSXN', 1540, steam(2357570), '#f99e1a', '#1e3a5f'),
  game('r6', 'Rainbow Six Siege', ['shooter'], 'PSX', 1205, steam(359550), '#60a5fa', '#0f172a'),
  game('marvelrivals', 'Marvel Rivals', ['shooter'], 'PSX', 1890, steam(2767030), '#facc15', '#7f1d1d'),
  game('destiny2', 'Destiny 2', ['shooter', 'mmo'], 'PSX', 860, steam(1085660), '#cbd5e1', '#1e293b', GiSpaceship),
  game('helldivers2', 'Helldivers 2', ['shooter', 'party'], 'PSX', 1120, steam(553850), '#fde047', '#1c1917'),
  game('thefinals', 'The Finals', ['shooter'], 'PSX', 640, steam(2073850), '#f43f5e', '#18181b'),
  game('deltaforce', 'Delta Force', ['shooter'], 'PSXM', 930, steam(2507950), '#84cc16', '#14532d', GiTank),
  game('battlefield6', 'Battlefield 6', ['shooter'], 'PSX', 1760, steam(2807960), '#fb923c', '#0c0a09', GiTank),
  game('halo', 'Halo Infinite', ['shooter'], 'PX', 540, steam(1240440), '#4ade80', '#0f2a1d'),
  game('tf2', 'Team Fortress 2', ['shooter'], 'P', 470, steam(440), '#f97316', '#7c2d12'),
  game('readyornot', 'Ready or Not', ['shooter'], 'PSX', 390, steam(1144200), '#94a3b8', '#020617'),
  game('hunt', 'Hunt: Showdown 1896', ['shooter', 'horror'], 'PSX', 410, steam(594650), '#b45309', '#1c1917'),
  game('tarkov', 'Escape from Tarkov', ['shooter', 'survival'], 'P', 720, local('tarkov'), '#a3a3a3', '#171717'),
  game('warframe', 'Warframe', ['shooter', 'rpg'], 'PSXNM', 830, steam(230410), '#67e8f9', '#164e63', GiRobotGolem),
  game('deeprock', 'Deep Rock Galactic', ['shooter', 'party'], 'PSX', 520, steam(548430), '#fbbf24', '#292524', GiMining),
  game('l4d2', 'Left 4 Dead 2', ['shooter', 'horror'], 'P', 350, steam(550), '#dc2626', '#1c1917', GiDeathSkull),

  // Battle Royale
  game('apex', 'Apex Legends', ['battleroyale', 'shooter'], 'PSXN', 1675, steam(1172470), '#e33b3b', '#360909', GiTargetShot),
  game('fortnite', 'Fortnite', ['battleroyale', 'shooter'], 'PSXNM', 2012, local('fortnite'), '#00c2e8', '#33108f', GiRocket),
  game('pubg', 'PUBG: Battlegrounds', ['battleroyale', 'shooter'], 'PSX', 1980, steam(578080), '#f2a900', '#1f1f1f', GiChicken),
  game('pubgm', 'PUBG Mobile', ['battleroyale', 'shooter'], 'M', 3420, local('pubgm'), '#f2a900', '#3b2a05', GiChicken),
  game('freefire', 'Free Fire', ['battleroyale', 'shooter'], 'M', 3010, local('freefire'), '#ff7a00', '#4a1d00', GiFlame),
  game('naraka', 'Naraka: Bladepoint', ['battleroyale', 'action'], 'PSX', 610, steam(1203220), '#f87171', '#450a0a', GiSamuraiHelmet),

  // Horror
  game('dbd', 'Dead by Daylight', ['horror'], 'PSXNM', 1340, steam(381210), '#dc2626', '#0a0a0a', GiDeathSkull),
  game('phasmophobia', 'Phasmophobia', ['horror', 'party'], 'PSX', 980, steam(739630), '#a5f3fc', '#0c1a1f'),
  game('lethalcompany', 'Lethal Company', ['horror', 'party'], 'P', 870, steam(1966720), '#f97316', '#1c0f05'),
  game('repo', 'R.E.P.O.', ['horror', 'party'], 'P', 760, steam(3241660), '#facc15', '#1a1405'),
  game('contentwarning', 'Content Warning', ['horror', 'party'], 'P', 330, steam(2881650), '#fde047', '#18181b'),
  game('outlasttrials', 'The Outlast Trials', ['horror', 'party'], 'PSX', 420, steam(1304930), '#22c55e', '#052e16'),
  game('devour', 'Devour', ['horror', 'party'], 'P', 310, steam(1274570), '#ef4444', '#1a0505'),
  game('re4', 'Resident Evil 4', ['horror', 'action'], 'PSX', 690, steam(2050650), '#b91c1c', '#1c1917'),
  game('revillage', 'Resident Evil Village', ['horror'], 'PSXN', 380, steam(1196590), '#94a3b8', '#0f172a', GiWolfHead),
  game('silenthill2', 'Silent Hill 2', ['horror'], 'PS', 450, steam(2124490), '#d6d3d1', '#292524'),
  game('deadspace', 'Dead Space', ['horror', 'shooter'], 'PSX', 360, steam(1693980), '#60a5fa', '#0b1120', GiSpaceship),
  game('alienisolation', 'Alien: Isolation', ['horror'], 'PSXNM', 220, steam(214490), '#4ade80', '#052e16'),
  game('outlast', 'Outlast', ['horror'], 'PSXN', 240, steam(238320), '#a3e635', '#0a0f05'),
  game('fnaf', "Five Nights at Freddy's", ['horror'], 'PSXNM', 520, steam(319510), '#f59e0b', '#1c1005'),
  game('amnesia', 'Amnesia: The Bunker', ['horror'], 'PSX', 180, steam(1944430), '#fbbf24', '#1c1205'),
  game('littlenightmares2', 'Little Nightmares II', ['horror', 'action'], 'PSXN', 260, steam(860510), '#fca5a5', '#1f0a0a'),
  game('pacify', 'Pacify', ['horror', 'party'], 'P', 150, steam(967050), '#e5e7eb', '#111827'),
  game('sonsoftheforest', 'Sons of the Forest', ['horror', 'survival'], 'P', 640, steam(1326470), '#65a30d', '#0f1f05'),
  game('tlou', 'The Last of Us Part I', ['horror', 'action'], 'PS', 470, steam(1888930), '#a3e635', '#1a2e05'),
  game('dyinglight2', 'Dying Light 2', ['horror', 'survival'], 'PSXN', 430, steam(534380), '#f97316', '#1c0a00'),

  // MOBA
  game('lol', 'League of Legends', ['moba'], 'P', 2720, local('lol'), '#d4a843', '#0a2d36', GiCastle),
  game('mlbb', 'Mobile Legends', ['moba'], 'M', 3104, local('mlbb'), '#ff9800', '#6b2a00'),
  game('dota2', 'Dota 2', ['moba'], 'P', 2150, steam(570), '#dc2626', '#1c0606', GiDragonHead),
  game('wildrift', 'LoL: Wild Rift', ['moba'], 'M', 1620, local('wildrift'), '#38bdf8', '#0c2a40'),
  game('hok', 'Honor of Kings', ['moba'], 'M', 2480, local('hok'), '#fbbf24', '#3f1d05'),
  game('pokemonunite', 'Pokémon UNITE', ['moba', 'party'], 'NM', 940, local('pokemonunite'), '#f97316', '#4c1d95'),

  // RPG
  game('genshin', 'Genshin Impact', ['rpg', 'action'], 'PSM', 1822, local('genshin'), '#5b8af5', '#1b2466', GiMagicSwirl),
  game('hsr', 'Honkai: Star Rail', ['rpg', 'strategy'], 'PSM', 1460, local('hsr'), '#c4b5fd', '#1e1b4b', GiSpaceship),
  game('bg3', "Baldur's Gate 3", ['rpg', 'strategy'], 'PSX', 980, steam(1086940), '#d4a843', '#1c1208', GiDragonHead),
  game('cyberpunk', 'Cyberpunk 2077', ['rpg', 'shooter'], 'PSXN', 870, steam(1091500), '#fcee0a', '#0a1a2a', GiCyberEye),
  game('witcher3', 'The Witcher 3', ['rpg', 'action'], 'PSXN', 520, steam(292030), '#e5e7eb', '#7f1d1d', GiWolfHead),
  game('diablo4', 'Diablo IV', ['rpg'], 'PSX', 760, steam(2344520), '#ef4444', '#1a0505', GiDeathSkull),
  game('poe2', 'Path of Exile 2', ['rpg'], 'PSX', 890, steam(2694490), '#d6b56d', '#1a1408'),
  game('persona5', 'Persona 5 Royal', ['rpg'], 'PSXN', 310, steam(1687950), '#ef4444', '#0a0a0a'),
  game('starfield', 'Starfield', ['rpg', 'action'], 'PSX', 290, steam(1716740), '#e2e8f0', '#0f172a', GiSpaceship),
  game('dragonsdogma2', "Dragon's Dogma 2", ['rpg', 'action'], 'PSX', 270, steam(2054970), '#fbbf24', '#2a1a05', GiDragonHead),
  game('monsterhunter', 'Monster Hunter Wilds', ['rpg', 'action', 'party'], 'PSX', 1150, steam(2246340), '#f59e0b', '#2a1405', GiDinosaurRex),
  game('pokemonsv', 'Pokémon Scarlet & Violet', ['rpg', 'cozy'], 'N', 680, local('pokemonsv'), '#f87171', '#6d28d9'),

  // Souls-like
  game('eldenring', 'Elden Ring', ['soulslike', 'rpg'], 'PSXN', 760, steam(1245620), '#c9a86a', '#231a0c', GiSwordman),
  game('darksouls3', 'Dark Souls III', ['soulslike', 'rpg'], 'PSX', 340, steam(374320), '#f97316', '#1c0f05', GiFlame),
  game('sekiro', 'Sekiro: Shadows Die Twice', ['soulslike', 'action'], 'PSX', 280, steam(814380), '#dc2626', '#1a0505', GiSamuraiHelmet),
  game('liesofp', 'Lies of P', ['soulslike', 'action'], 'PSX', 230, steam(1627720), '#fcd34d', '#1c1405'),
  game('wukong', 'Black Myth: Wukong', ['soulslike', 'action'], 'PSX', 620, steam(2358720), '#f59e0b', '#1f1505', GiMonkey),
  game('hollowknight', 'Hollow Knight', ['soulslike', 'action'], 'PSXN', 410, steam(367520), '#e0e7ff', '#0f172a', GiBatMask),

  // Action-Adventure
  game('gta5', 'Grand Theft Auto V', ['action', 'shooter'], 'PSX', 2340, steam(271590), '#22c55e', '#0a1f12'),
  game('rdr2', 'Red Dead Redemption 2', ['action', 'shooter'], 'PSX', 1040, steam(1174180), '#dc2626', '#1c0a05'),
  game('godofwar', 'God of War', ['action'], 'PS', 510, steam(1593500), '#e5e7eb', '#7f1d1d', GiSpartanHelmet),
  game('ghostoftsushima', 'Ghost of Tsushima', ['action'], 'PS', 470, steam(2215430), '#fca5a5', '#1f1205', GiSamuraiHelmet),
  game('spiderman2', "Marvel's Spider-Man 2", ['action'], 'PS', 590, steam(2651280), '#ef4444', '#1e1b4b', GiSpiderWeb),
  game('stellarblade', 'Stellar Blade', ['action'], 'PS', 380, steam(3489700), '#c4b5fd', '#1e1b2e'),
  game('jedisurvivor', 'Star Wars Jedi: Survivor', ['action'], 'PSX', 330, steam(1774580), '#60a5fa', '#0b1120', GiLightSabers),
  game('acvalhalla', "Assassin's Creed Valhalla", ['action', 'rpg'], 'PSX', 360, steam(2208920), '#93c5fd', '#0f172a'),
  game('spacemarine2', 'Space Marine 2', ['action', 'shooter', 'party'], 'PSX', 690, steam(2183900), '#60a5fa', '#0c1222', GiSpartanHelmet),
  game('zelda', 'Zelda: Tears of the Kingdom', ['action', 'rpg'], 'N', 820, local('zelda'), '#4ade80', '#0f3d2a'),
  game('detroit', 'Detroit: Become Human', ['action'], 'PS', 190, steam(1222140), '#38bdf8', '#0c1a2a', GiRobotGolem),
  game('hades', 'Hades', ['action', 'rpg'], 'PSXN', 440, steam(1145360), '#f87171', '#1f0a0a', GiFlame),
  game('hades2', 'Hades II', ['action', 'rpg'], 'PN', 520, steam(1145350), '#c084fc', '#1e0a2e'),
  game('cuphead', 'Cuphead', ['action', 'party'], 'PSXN', 260, steam(268910), '#fbbf24', '#7f1d1d'),

  // Survival
  game('rust', 'Rust', ['survival', 'shooter'], 'PSX', 1280, steam(252490), '#ce422b', '#1c0a05'),
  game('valheim', 'Valheim', ['survival', 'party'], 'PX', 560, steam(892970), '#fbbf24', '#1a1205'),
  game('palworld', 'Palworld', ['survival', 'party'], 'PSX', 840, steam(1623730), '#38bdf8', '#0c2a40'),
  game('seaofthieves', 'Sea of Thieves', ['survival', 'party'], 'PSX', 620, steam(1172620), '#2dd4bf', '#042f2e', GiPirateFlag),

  // Sandbox
  game('minecraft', 'Minecraft', ['sandbox', 'survival'], 'PSXNM', 1530, local('minecraft'), '#5fbf3a', '#1a420f', GiMining),
  game('roblox', 'Roblox', ['sandbox', 'party'], 'PSXM', 3250, local('roblox'), '#e5e7eb', '#1f2937'),
  game('terraria', 'Terraria', ['sandbox', 'survival'], 'PSXNM', 610, steam(105600), '#4ade80', '#0c2a40'),

  // Sports
  game('eafc', 'EA Sports FC', ['sports'], 'PSXN', 1410, steam(2669320), '#21d07a', '#062b1a', GiSoccerBall),
  game('rocketleague', 'Rocket League', ['sports', 'racing'], 'PSXN', 980, steam(252950), '#2f8cff', '#3d1a00', GiRaceCar),
  game('nba2k', 'NBA 2K25', ['sports'], 'PSXN', 720, steam(2878980), '#f97316', '#1e1b4b', GiBasketballBall),
  game('efootball', 'eFootball', ['sports'], 'PSXM', 1330, steam(1665460), '#3b82f6', '#0c1a3a', GiSoccerBall),
  game('rematch', 'Rematch', ['sports', 'party'], 'PSX', 410, steam(2138720), '#a3e635', '#14280a', GiSoccerBall),

  // Racing
  game('forza', 'Forza Horizon 5', ['racing'], 'PSX', 690, steam(1551360), '#f472b6', '#3b0a2a', GiRaceCar),
  game('mariokart', 'Mario Kart 8 Deluxe', ['racing', 'party'], 'N', 1180, local('mariokart'), '#ef4444', '#1e3a8a', GiRaceCar),
  game('granturismo', 'Gran Turismo 7', ['racing'], 'S', 380, local('granturismo'), '#60a5fa', '#0f172a', GiRaceCar),

  // Fighting
  game('sf6', 'Street Fighter 6', ['fighting'], 'PSX', 540, steam(1364780), '#f472b6', '#1e1b4b'),
  game('tekken8', 'Tekken 8', ['fighting'], 'PSX', 610, steam(1778820), '#f97316', '#1a0505', GiOni),
  game('mk1', 'Mortal Kombat 1', ['fighting'], 'PSXN', 430, steam(1971870), '#fbbf24', '#1c0a05', GiDragonHead),
  game('smash', 'Super Smash Bros. Ultimate', ['fighting', 'party'], 'N', 990, local('smash'), '#fbbf24', '#7f1d1d'),
  game('brawlhalla', 'Brawlhalla', ['fighting', 'party'], 'PSXNM', 470, steam(291550), '#60a5fa', '#1e1b4b'),

  // Party & Co-op
  game('amongus', 'Among Us', ['party'], 'PSXNM', 1060, steam(945360), '#ef4444', '#0b1023', GiSpaceship),
  game('fallguys', 'Fall Guys', ['party'], 'PSXNM', 880, steam(1097150), '#f472b6', '#4c1d95'),
  game('ittakestwo', 'It Takes Two', ['party', 'action'], 'PSXN', 420, steam(1426210), '#fb923c', '#1e3a8a'),
  game('overcooked2', 'Overcooked! 2', ['party'], 'PSXN', 290, steam(728880), '#fbbf24', '#7c2d12'),
  game('brawlstars', 'Brawl Stars', ['party', 'shooter'], 'M', 2690, local('brawlstars'), '#facc15', '#4c1d95'),
  game('splatoon3', 'Splatoon 3', ['shooter', 'party'], 'N', 760, local('splatoon3'), '#d9f99d', '#6d28d9'),

  // Strategy & Cards
  game('civ6', 'Civilization VI', ['strategy'], 'PSXNM', 540, steam(289070), '#fbbf24', '#0c2a40'),
  game('aoe4', 'Age of Empires IV', ['strategy'], 'PSX', 370, steam(1466860), '#d6b56d', '#1a1408', GiCastle),
  game('clashroyale', 'Clash Royale', ['strategy'], 'M', 2140, local('clashroyale'), '#60a5fa', '#7f1d1d', GiCardAceSpades),
  game('clashofclans', 'Clash of Clans', ['strategy'], 'M', 2380, local('clashofclans'), '#fbbf24', '#14532d'),
  game('marvelsnap', 'Marvel Snap', ['strategy'], 'PM', 690, steam(1997040), '#a78bfa', '#1e1b4b', GiCardAceSpades),
  game('balatro', 'Balatro', ['strategy'], 'PSXNM', 580, steam(2379780), '#ef4444', '#1e3a8a', GiCardAceSpades),
  game('masterduel', 'Yu-Gi-Oh! Master Duel', ['strategy'], 'PSXNM', 640, steam(1449850), '#fbbf24', '#1e1b4b', GiCardAceSpades),

  // MMO
  game('ffxiv', 'Final Fantasy XIV', ['mmo', 'rpg'], 'PSX', 790, steam(39210), '#93c5fd', '#0f172a'),

  // Cozy & Sim
  game('stardew', 'Stardew Valley', ['cozy', 'party'], 'PSXNM', 920, steam(413150), '#4ade80', '#1e3a8a'),
  game('animalcrossing', 'Animal Crossing: New Horizons', ['cozy'], 'N', 870, local('animalcrossing'), '#86efac', '#0c4a6e', GiMushroom),
  game('sims4', 'The Sims 4', ['cozy'], 'PSX', 1010, steam(1222670), '#4ade80', '#064e3b'),
  game('pokemongo', 'Pokémon GO', ['cozy', 'rpg'], 'M', 1950, local('pokemongo'), '#ef4444', '#1e3a8a'),
];

export const getGame = (id) => GAMES.find(g => g.id === id) || GAMES[0];

export const gamesInGenre = (genreId) =>
  genreId === 'all' ? GAMES : GAMES.filter(g => g.genres.includes(genreId));

export const byOnline = (a, b) => b.online - a.online;

// "PC, PlayStation and Xbox"
export const platformList = (game) => {
  const labels = game.platforms.map(id => getPlatform(id).label);
  return labels.length > 1 ? `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}` : labels[0];
};

export const similarGames = (game, count = 12) =>
  GAMES.filter(g => g.id !== game.id && g.genres.includes(game.genres[0])).sort(byOnline).slice(0, count);

// Hand-picked spotlight for the home carousel.
export const FEATURED = [
  { id: 'marvelrivals', kicker: 'Most played this week', tagline: 'Team up as heroes and villains in fast 6v6 brawls across arenas you can tear apart.' },
  { id: 'eldenring', kicker: 'Community favourite', tagline: 'Carve your own path through a vast, dangerous open world ruled by fallen demigods.' },
  { id: 'helldivers2', kicker: 'Squad pick', tagline: 'Drop in with three friends and spread managed democracy, one airstrike at a time.' },
  { id: 'phasmophobia', kicker: 'Horror night', tagline: 'Grab the EMF reader and your bravest friends. Something is waiting in the house.' },
  { id: 'monsterhunter', kicker: 'New season', tagline: 'Track colossal beasts across living ecosystems and forge new gear from every hunt.' },
  { id: 'cyberpunk', kicker: 'Story of the month', tagline: 'Chrome, choices and consequences in a neon open world that never sleeps.' },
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
