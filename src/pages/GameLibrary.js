import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaFire, FaSortAlphaDown, FaTimes, FaThLarge, FaStream, FaArrowRight } from 'react-icons/fa';
import { GiGamepad } from 'react-icons/gi';
import PageMotion from '../components/PageMotion';
import GameArt from '../components/GameArt';
import GameCard from '../components/GameCard';
import GenreBar from '../components/GenreBar';
import Rail from '../components/Rail';
import useTint from '../hooks/useTint';
import { GAMES, GENRES, PLATFORMS, byOnline, getGenre, gamesInGenre } from '../data/catalog';
import './GameLibrary.css';

// Grid results are rendered a page at a time; more load as you scroll.
const PAGE_SIZE = 48;

const SORTS = [
  { id: 'popular', label: 'Most active', icon: FaFire },
  { id: 'az', label: 'A–Z', icon: FaSortAlphaDown },
];

const TOP = [...GAMES].sort(byOnline).slice(0, 10);
const TOTAL_ONLINE = GAMES.reduce((sum, g) => sum + g.online, 0);

// Two rows of box art that drift behind the header.
const WITH_COVERS = GAMES.filter(g => g.cover).sort(byOnline);
const WALL = [WITH_COVERS.slice(0, 9), WITH_COVERS.slice(9, 18)];

function GameLibrary() {
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || 'all';
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('popular');
  const [view, setView] = useState('rails');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [wallPaused, setWallPaused] = useState(false);
  const heroRef = useRef(null);
  const moreRef = useRef(null);

  const activeGenre = genre === 'all' ? null : getGenre(genre);
  useTint(activeGenre?.color);

  const setGenre = (id) => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('genre'); else next.set('genre', id);
    setParams(next, { replace: true });
  };

  const filtering = genre !== 'all' || platform !== 'all' || query.trim() !== '';
  const showRails = view === 'rails' && !filtering;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = gamesInGenre(genre).filter(g =>
      (platform === 'all' || g.platforms.includes(platform)) &&
      (!q || g.name.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) => (sort === 'az' ? a.name.localeCompare(b.name) : byOnline(a, b)));
  }, [genre, platform, query, sort]);

  // New filters start from the first page again.
  useEffect(() => { setLimit(PAGE_SIZE); }, [genre, platform, query, sort, view]);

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

  const clearAll = () => { setQuery(''); setPlatform('all'); setGenre('all'); };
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
          <h1 className="page-title"><GiGamepad className="lib-title-icon" /> Game Library</h1>
          <p className="page-sub">
            {GAMES.length} games across PC, PlayStation, Xbox, Switch and mobile · <b>{TOTAL_ONLINE.toLocaleString()}</b> players online
          </p>
          <div className="lib-platform-count">
            {PLATFORMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={`lib-plat-stat ${platform === id ? 'is-active' : ''}`}
                onClick={() => setPlatform(platform === id ? 'all' : id)}
                aria-label={`Filter by ${label}`}
                aria-pressed={platform === id}
              >
                <Icon /> <span>{label}</span> <b>{GAMES.filter(g => g.platforms.includes(id)).length}</b>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="lib-controls glass glass--solid">
        <GenreBar value={genre} onChange={setGenre} pillId="lib-genre-pill" />
        <div className="lib-row">
          <label className="lib-search">
            <FaSearch />
            <input
              className="input"
              placeholder="Search games…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Search games"
            />
            {query && <button className="lib-search-clear" onClick={() => setQuery('')} aria-label="Clear search"><FaTimes /></button>}
          </label>
          <div className="chip-row">
            <button className={`chip ${platform === 'all' ? 'chip--active' : ''}`} onClick={() => setPlatform('all')}>All platforms</button>
            {PLATFORMS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`chip ${platform === id ? 'chip--active' : ''}`} onClick={() => setPlatform(id)}>
                <Icon /> {label}
              </button>
            ))}
          </div>
          <div className="lib-sort">
            {SORTS.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`chip ${sort === id ? 'chip--active' : ''}`} onClick={() => setSort(id)}>
                <Icon /> {label}
              </button>
            ))}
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
            <span>{visible.length} {visible.length === 1 ? 'game' : 'games'}</span>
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

          {visible.length === 0 && (
            <div className="empty-state glass">
              <FaSearch />
              <h3>No games match</h3>
              <p>Try another genre, platform or search.</p>
              <button className="btn btn--ghost" onClick={clearAll}>Clear filters</button>
            </div>
          )}
        </>
      )}
    </PageMotion>
  );
}

export default GameLibrary;
