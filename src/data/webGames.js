// "Search every game": finds games that aren't in the catalog by looking them up in
// Wikipedia's video game articles (any article with a video game infobox), so retro,
// obscure and brand-new titles can still be added to profiles and opened.
import { GAMES, findGame, registerWebGames } from './catalog';

const API = 'https://en.wikipedia.org/w/api.php';
const WIKI_FILES = 'https://upload.wikimedia.org/wikipedia/';
const cache = new Map();

// Genre keywords, checked in order against the article's short description and opening lines.
const GENRE_WORDS = [
  ['battleroyale', /battle royale/],
  ['moba', /multiplayer online battle arena|\bmoba\b/],
  ['soulslike', /souls-?like/],
  ['roguelike', /rogue-?(like|lite)/],
  ['horror', /horror/],
  ['fighting', /fighting|beat 'em up|brawler/],
  ['racing', /racing|kart\b/],
  ['rhythm', /rhythm|music video game|dance game/],
  ['sports', /sports|football|soccer|basketball|baseball|golf|tennis|hockey|skateboard|wrestling|boxing/],
  ['puzzle', /puzzle/],
  ['platformer', /platform(er| game| video game)/],
  ['mmo', /massively multiplayer|\bmmo/],
  ['strategy', /strategy|tactics|tactical|card game|tower defense|\b4x\b/],
  ['survival', /survival/],
  ['sandbox', /sandbox/],
  ['cozy', /simulation|life sim|farming|city-building|management/],
  ['party', /party game|party video game/],
  ['shooter', /shooter|shoot 'em up|shooting/],
  ['rpg', /role-playing|\brpg\b/],
  ['action', /action|adventure|hack and slash/],
];

const PLATFORM_WORDS = [
  ['pc', /windows|\bpc\b|macos|mac os|linux|ms-dos|\bdos\b|steam|amiga|commodore|zx spectrum/],
  ['playstation', /playstation|\bps[1-5]\b|\bpsp\b/],
  ['xbox', /xbox/],
  ['switch', /nintendo|switch|wii|game ?boy|gamecube|\bnes\b|famicom|\bds\b|\b3ds\b/],
  ['mobile', /\bios\b|android|mobile|iphone/],
];

const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const CATALOG_NAMES = new Set(GAMES.map(g => norm(g.name)));

// "Half-Life 2 (2004 video game)" -> "Half-Life 2"
const cleanTitle = (title) => title.replace(/\s*\((?:\d{4} )?(?:video |computer |arcade |mobile )?game\)$/i, '').trim();

function toStored(page) {
  const description = page.description || '';
  const extract = page.extract || '';
  const intro = extract.split(/(?<=\.)\s/).slice(0, 2).join(' ');
  // Genre from the opening lines; platforms are often only named a sentence or two later.
  const text = `${description} ${intro}`.toLowerCase();
  const genres = GENRE_WORDS.filter(([, re]) => re.test(text)).map(([id]) => id).slice(0, 2);
  const platforms = PLATFORM_WORDS.filter(([, re]) => re.test(`${description} ${extract}`.toLowerCase())).map(([id]) => id);
  const year = +((`${description} ${intro}`.match(/\b(19[5-9]\d|20[0-4]\d)\b/) || [])[1] || 0);
  const image = page.thumbnail || page.original;
  const src = image && image.source.split('?')[0];
  return {
    id: `w${page.pageid}`,
    name: cleanTitle(page.title),
    genres: genres.length ? genres : ['action'],
    platforms,
    year,
    online: 12 + (page.pageid % 240),
    img: src ? (src.startsWith(WIKI_FILES) ? src.slice(WIKI_FILES.length) : src) : null,
    r: image ? +(image.width / image.height).toFixed(3) : null,
    k: src && /logo|\.svg$/i.test(src) ? 'l' : undefined,
    title: page.title,
    blurb: intro,
  };
}

// Leaves out cancelled, unannounced and fan-made games.
const isPlayable = (page) =>
  !/cancel|unreleased|upcoming|fan-?(made|developed|game)|fangame|rom hack/i.test(`${page.description || ''} ${(page.extract || '').slice(0, 200)}`);

function query(params, signal) {
  const qs = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    redirects: '1',
    prop: 'pageimages|description|extracts',
    piprop: 'thumbnail|original',
    pithumbsize: '500',
    pilicense: 'any',
    exintro: '1',
    explaintext: '1',
    exsentences: '4',
    exlimit: '20',
    ...params,
  });
  return fetch(`${API}?${qs}`, { signal })
    .then(r => {
      if (!r.ok) throw new Error(`Encyclopedia search failed (${r.status})`);
      return r.json();
    })
    .then(j => ((j.query && j.query.pages) || []).filter(p => !p.missing));
}

/**
 * Games matching the search that the catalog doesn't already have, best match first.
 * Resolves to game objects that work everywhere a catalog game does.
 */
export async function searchWebGames(text, { signal } = {}) {
  const q = text.trim();
  if (q.length < 2) return [];
  const key = q.toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const pages = await query({
    generator: 'search',
    gsrsearch: `hastemplate:"Infobox video game" ${q}`,
    gsrnamespace: '0',
    gsrlimit: '24',
  }, signal);
  const stored = pages
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .filter(isPlayable)
    .map(toStored)
    .filter(s => !CATALOG_NAMES.has(norm(s.name)));
  // Full-text search also returns articles that merely mention the words. Titles that contain
  // them go first, and when there are enough of those, the rest are dropped.
  const words = norm(q).split(' ').filter(Boolean);
  const titleScore = (s) => {
    const name = norm(s.name);
    const hits = words.filter(w => name.includes(w)).length;
    return hits === words.length ? 2 : hits > 0 ? 1 : 0;
  };
  let ranked = stored.map((s, i) => ({ s, i, score: titleScore(s) }))
    .sort((a, b) => b.score - a.score || a.i - b.i);
  if (ranked.filter(r => r.score > 0).length >= 3) ranked = ranked.filter(r => r.score > 0);
  const games = registerWebGames(ranked.map(r => r.s));
  cache.set(key, games);
  return games;
}

// One web game by id ("w12345"), for links to a game that isn't remembered on this device.
export async function loadWebGame(id, { signal } = {}) {
  const known = findGame(id);
  if (known) return known;
  const pages = await query({ pageids: id.slice(1) }, signal);
  if (!pages.length) return null;
  return registerWebGames([toStored(pages[0])])[0] || null;
}

export const wikipediaUrl = (game) =>
  game.web ? `https://en.wikipedia.org/wiki/${encodeURIComponent(game.web.title.replace(/ /g, '_'))}` : null;
