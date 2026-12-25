import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaFire, FaSortAlphaDown, FaTimes, FaThLarge, FaStream, FaArrowRight, FaCalendarAlt, FaGlobeAmericas, FaLayerGroup, FaHistory, FaSort } from 'react-icons/fa';
import { GiGamepad } from 'react-icons/gi';
import PageMotion from '../components/PageMotion';
import GameArt from '../components/GameArt';
import GameCard from '../components/GameCard';
import GenreBar from '../components/GenreBar';
import Dropdown from '../components/Dropdown';
import Rail from '../components/Rail';
import useTint from '../hooks/useTint';
import { ERAS, GAMES, GENRES, PLATFORMS, byOnline, getEra, getGenre, gamesInGenre } from '../data/catalog';
import { searchWebGames } from '../data/webGames';
import './GameLibrary.css';

// Grid results are rendered a page at a time; more load as you scroll.
const PAGE_SIZE = 48;

const SORTS = [
  { id: 'popular', label: 'Most active', icon: FaFire, compare: byOnline },
  { id: 'newest', label: 'Newest', icon: FaCalendarAlt, compare: (a, b) => b.year - a.year || byOnline(a, b) },
  { id: 'az', label: 'A–Z', icon: FaSortAlphaDown, compare: (a, b) => a.name.localeCompare(b.name) },
];

const TOP = [...GAMES].sort(byOnline).slice(0, 10);
const TOTAL_ONLINE = GAMES.reduce((sum, g) => sum + g.online, 0);
const OLDEST = Math.min(...GAMES.map(g => g.year).filter(Boolean));
const PLATFORM_OPTIONS = [{ id: 'all', label: 'All platforms' }, ...PLATFORMS.map(p => ({ id: p.id, label: p.label, icon: p.icon }))];
const ERA_OPTIONS = [{ id: 'all', label: 'Any year' }, ...ERAS.map(e => ({ id: e.id, label: e.label, icon: e.icon, hint: e.range }))];
const ERA_RAILS = [
  { era: getEra('new'), title: 'New releases' },
  { era: getEra('retro'), title: 'Retro classics' },
];

// Looks the search up in the game encyclopedia too (debounced), for games the catalog doesn't have.
function useWebSearch(text) {
  const [state, setState] = useState({ status: 'idle', games: [], term: '' });
  useEffect(() => {
    const term = text.trim();
    if (term.length < 2) {
      setState({ status: 'idle', games: [], term: '' });
      return undefined;
    }
    const ctrl = new AbortController();
    setState(s => ({ ...s, status: 'loading' }));
    const timer = setTimeout(() => {
      searchWebGames(term, { signal: ctrl.signal })
        .then(games => setState({ status: 'done', games, term }))
        .catch(err => { if (err.name !== 'AbortError') setState({ status: 'error', games: [], term }); });
    }, 400);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [text]);
  return state;
}

// Two rows of box art that drift behind the header.
const WITH_COVERS = GAMES.filter(g => g.cover).sort(byOnline);
const WALL = [WITH_COVERS.slice(0, 9), WITH_COVERS.slice(9, 18)];

function GameLibrary() {
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || 'all';
  const era = getEra(params.get('era'));
  const urlQuery = params.get('q') || '';
  // The search box updates instantly; the address follows a moment later.
  const [query, setQueryText] = useState(urlQuery);
  const pushedQuery = useRef(urlQuery);
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('popular');
  const [view, setView] = useState('rails');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [wallPaused, setWallPaused] = useState(false);
  const heroRef = useRef(null);
  const moreRef = useRef(null);

  const activeGenre = genre === 'all' ? null : getGenre(genre);
  useTint(activeGenre?.color);

  // Genre, era and search live in the address, so they survive Back and can be linked to.
  // (Built from the live address, so quick successive changes don't undo each other.)
  const setParam = (key, value) => {
    const next = new URLSearchParams(window.location.search);
    if (!value || value === 'all') next.delete(key); else next.set(key, value);
    setParams(next, { replace: true });
  };
  const setGenre = (id) => setParam('genre', id);
  const setEra = (id) => setParam('era', id);
  const setQuery = setQueryText;

  // Copy the search into the address once typing pauses…
  useEffect(() => {
    if (query === pushedQuery.current) return undefined;
    const timer = setTimeout(() => {
      pushedQuery.current = query;
      setParam('q', query);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // …and follow the address when something else changes it (like quick search's "Search every game").
  useEffect(() => {
    if (urlQuery !== pushedQuery.current) {
      pushedQuery.current = urlQuery;
      setQueryText(urlQuery);
    }
  }, [urlQuery]);

  const filtering = genre !== 'all' || platform !== 'all' || !!era || query.trim() !== '';
  const showRails = view === 'rails' && !filtering;
  const web = useWebSearch(query);
  const searchingWeb = query.trim().length >= 2;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = gamesInGenre(genre).filter(g =>
      (platform === 'all' || g.platforms.includes(platform)) &&
      (!era || era.test(g.year)) &&
      (!q || g.name.toLowerCase().includes(q))
    );
    return [...list].sort(SORTS.find(s => s.id === sort).compare);
  }, [genre, platform, era, query, sort]);

  // New filters start from the first page again.
  useEffect(() => { setLimit(PAGE_SIZE); }, [genre, platform, era, query, sort, view]);

  // The drifting cover wall only animates while the header is on screen.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setWallPaused(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Load the next page of the grid when its end comes near.
  const hasMore = visible.length > limit;
  useEffect(() => {
    const el = moreRef.current;
    if (!hasMore || !el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLimit(n => n + PAGE_SIZE);
    }, { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, limit]);

  const clearAll = () => {
    setPlatform('all');
    setQueryText('');
    pushedQuery.current = '';
    setParams(new URLSearchParams(), { replace: true });
  };
  const genreTop = activeGenre && gamesInGenre(activeGenre.id).filter(g => g.hero).sort(byOnline)[0];

  return (
    <PageMotion>
      <section className="lib-hero" ref={heroRef} style={activeGenre ? { '--g': activeGenre.color } : undefined}>
        <div className={`lib-wall ${wallPaused ? 'is-paused' : ''}`} aria-hidden="true">
          {WALL.map((row, r) => (
            <div key={r} className={`lib-wall-row ${r % 2 ? 'is-reverse' : ''}`}>
              {[...row, ...row].map((g, i) => (
                <GameArt key={`${g.id}-${i}`} game={g} variant="cover" className="lib-wall-cover" />
              ))}
            </div>
          ))}
        </div>
        <div className="lib-hero-shade" />
        <div className="lib-hero-content">
          <h1 className="page-title"><GiGamepad /> Game Library</h1>
          <p className="page-sub">
            {GAMES.length} games from {OLDEST} to today, {TOTAL_ONLINE.toLocaleString()} players online. Search finds thousands more.
          </p>
        </div>
      </section>

      <div className="lib-controls glass glass--solid">
        <GenreBar value={genre} onChange={setGenre} pillId="lib-genre-pill" />
        <div className="lib-row">
          <label className="lib-search">
            <FaSearch />
            <input
              className="input"
              placeholder="Search any game, old or new…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Search games"
            />
            {query && <button className="lib-search-clear" onClick={() => setQuery('')} aria-label="Clear search"><FaTimes /></button>}
          </label>
          <Dropdown label="Platform" icon={FaLayerGroup} value={platform} options={PLATFORM_OPTIONS} onChange={setPlatform} />
          <Dropdown label="Release year" icon={FaHistory} value={era ? era.id : 'all'} options={ERA_OPTIONS} onChange={setEra} />
          <div className="lib-sort">
            <Dropdown
              label="Sort"
              icon={FaSort}
              value={sort}
              options={SORTS.map(s => ({ id: s.id, label: s.label, icon: s.icon }))}
              onChange={setSort}
              align="right"
              className="lib-sort-dd"
            />
            <span className="lib-view" role="group" aria-label="Layout">
              <button className={view === 'rails' ? 'is-active' : ''} onClick={() => setView('rails')} aria-label="Show rows" aria-pressed={view === 'rails'} title="Rows by genre"><FaStream /></button>
              <button className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')} aria-label="Show grid" aria-pressed={view === 'grid'} title="Grid"><FaThLarge /></button>
            </span>
          </div>
        </div>
      </div>

      {showRails ? (
        <div className="lib-rails">
          <Rail title="Most played right now" icon={FaFire} itemWidth="216px">
            {TOP.map((g, i) => <GameCard key={g.id} game={g} rank={i + 1} />)}
          </Rail>
          {ERA_RAILS.map(({ era: e, title }) => {
            const list = GAMES.filter(g => e.test(g.year)).sort(byOnline);
            return (
              <Rail
                key={e.id}
                title={title}
                icon={e.icon}
                className="lib-era-rail"
                style={{ '--era': e.color }}
                lazy
                action={<button className="btn btn--ghost btn--sm" onClick={() => setEra(e.id)}>See all {list.length} <FaArrowRight /></button>}
              >
                {list.slice(0, 14).map(g => <GameCard key={g.id} game={g} />)}
              </Rail>
            );
          })}
          {GENRES.map(gn => {
            const list = gamesInGenre(gn.id).sort(byOnline);
            return (
              <Rail
                key={gn.id}
                title={gn.label}
                icon={gn.icon}
                className="lib-genre-rail"
                lazy
                action={<button className="btn btn--ghost btn--sm" onClick={() => setGenre(gn.id)}>See all {list.length} <FaArrowRight /></button>}
              >
                {list.slice(0, 14).map(g => <GameCard key={g.id} game={g} />)}
              </Rail>
            );
          })}
        </div>
      ) : (
        <>
          {activeGenre && (
            <section className="lib-genre-banner" style={{ '--g': activeGenre.color }}>
              {genreTop && <GameArt game={genreTop} variant="hero" className="lib-genre-banner-art" />}
              <span className="lib-genre-banner-shade" />
              <span className="lib-genre-banner-icon"><activeGenre.icon /></span>
              <div>
                <h2>{activeGenre.label}</h2>
                <p>{gamesInGenre(activeGenre.id).length} games · {gamesInGenre(activeGenre.id).reduce((s, g) => s + g.online, 0).toLocaleString()} players online</p>
              </div>
            </section>
          )}

          <div className="lib-result-line">
            <span>{visible.length} {visible.length === 1 ? 'game' : 'games'}{era ? ` · ${era.label} (${era.range})` : ''}</span>
            {filtering && <button className="lib-clear" onClick={clearAll}><FaTimes /> Clear filters</button>}
          </div>

          <div className="lib-grid">
            {visible.slice(0, limit).map(g => <GameCard key={g.id} game={g} />)}
          </div>

          {hasMore && (
            <div className="lib-more" ref={moreRef}>
              <button className="btn btn--ghost" onClick={() => setLimit(n => n + PAGE_SIZE)}>
                Show more games <span className="lib-more-count">{visible.length - limit} left</span>
              </button>
            </div>
          )}

          {visible.length === 0 && !searchingWeb && (
            <div className="empty-state glass">
              <FaSearch />
              <h3>No games match</h3>
              <p>Try another genre, platform, era or search.</p>
              <button className="btn btn--ghost" onClick={clearAll}>Clear filters</button>
            </div>
          )}

          {searchingWeb && (
            <section className="lib-web" aria-live="polite" aria-busy={web.status === 'loading'}>
              <header className="lib-web-head">
                <span className="lib-web-icon"><FaGlobeAmericas /></span>
                <div>
                  <h2>More games</h2>
                  <p>{visible.length === 0 ? 'Nothing in the catalog matches, but these' : 'These'} turned up in Wikipedia's video game articles. Add any of them to your profile.</p>
                </div>
                {web.status === 'loading' && <span className="lib-web-spin" aria-label="Searching" />}
              </header>
              {web.status === 'error' && <p className="lib-web-note">Couldn't reach the game encyclopedia. Check your connection and try again.</p>}
              {web.status === 'done' && web.games.length === 0 && <p className="lib-web-note">No other games found for “{web.term}”.</p>}
              {web.games.length > 0 && (
                <div className={`lib-grid ${web.status === 'loading' ? 'is-stale' : ''}`}>
                  {web.games.map(g => <GameCard key={g.id} game={g} />)}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </PageMotion>
  );
}

export default GameLibrary;
