import { useEffect, useState } from 'react';
import { GAMES_LIBRARY, GAME_CATEGORIES, getGamesByCategory } from './gamesLibrary';
import { GameLogo, getGameLogoStyle, getGameName } from './ArcadeGame';

const FAVORITES = 'reaction-arcade:favorites:v1';
const RECENT = 'reaction-arcade:recent:v1';
const allIds = new Set(GAMES_LIBRARY.map(g => g.id));
const find = id => GAMES_LIBRARY.find(g => g.id === id);
function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter(id => allIds.has(id)))] : [];
  } catch { return []; }
}
function writeList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* Continue playing if storage is unavailable. */ }
}

export default function GameCatalog({ onGameSelect, category, onCategoryChange, onPageNavigate }) {
  const [query, setQuery] = useState('');
  const [shelf, setShelf] = useState('all');
  const [favorites, setFavorites] = useState(() => readList(FAVORITES));
  const [recent, setRecent] = useState(() => readList(RECENT));
  const selectedCategory = category || 'all';
  const games = shelf === 'favorites' ? favorites.map(find) : shelf === 'recent' ? recent.map(find) : getGamesByCategory(selectedCategory);
  const q = query.trim().toLowerCase();
  const filtered = games.filter(g => [getGameName(g), g.label, g.category, g.description, g.id].some(s => s.toLowerCase().includes(q)));
  const featured = find('reaction');
  const continueGame = recent[0] ? find(recent[0]) : find('boxcatch');
  const date = new Date();
  const daily = GAMES_LIBRARY[Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) % GAMES_LIBRARY.length];
  const title = shelf === 'favorites' ? 'Favorites' : shelf === 'recent' ? 'Recently played' : selectedCategory === 'all' ? 'Explore all games' : selectedCategory + ' games';

  useEffect(() => { writeList(FAVORITES, favorites); }, [favorites]);
  useEffect(() => { writeList(RECENT, recent); }, [recent]);

  function play(id) {
    const next = [id, ...recent.filter(g => g !== id)].slice(0, 12);
    setRecent(next);
    writeList(RECENT, next);
    onGameSelect(id);
  }
  function toggleFavorite(id) {
    const next = favorites.includes(id) ? favorites.filter(g => g !== id) : [...favorites, id];
    setFavorites(next);
    writeList(FAVORITES, next);
  }
  function chooseCategory(id) {
    setShelf('all'); onCategoryChange(id === 'all' ? null : id); setQuery('');
  }
  function chooseShelf(id) {
    setShelf(id); onCategoryChange(null); setQuery('');
  }
  function surprise() {
    const pool = filtered.length ? filtered : GAMES_LIBRARY;
    play(pool[Math.floor(Math.random() * pool.length)].id);
  }
  return (
    <div className="game-catalog arcade-refresh">
      <header className="catalog-header">
        <div className="header-top">
          <h1><span className="brand-logo" aria-hidden="true">RA</span> Reaction Arcade</h1>
          <p className="subtitle">{GAMES_LIBRARY.length} free browser games · No download needed</p>
        </div>
        <div className="arcade-header-actions">
          <label className="arcade-search">
            <i className="bi bi-search" aria-hidden="true" />
            <input type="search" aria-label="Search games" placeholder="Find a game…" value={query} onChange={e => setQuery(e.target.value)} />
          </label>
          <button className="arcade-surprise" onClick={surprise} title="Play a random game"><i className="bi bi-shuffle" aria-hidden="true" /> <span>Surprise me</span></button>
        </div>
      </header>

      {!q && shelf === 'all' && selectedCategory === 'all' && (
        <section className="arcade-feature-zone" aria-label="Featured games">
          <article className="arcade-feature-main">
            <div className="arcade-feature-copy">
              <span className="arcade-overline"><span className="arcade-dot" /> THE CLASSIC REFLEX CHALLENGE</span>
              <h2>Ready.<br />Set. <em>React.</em></h2>
              <p>Wait for green, tap as fast as you can and beat your best reaction time.</p>
              <button className="arcade-primary" onClick={() => play(featured.id)}><i className="bi bi-play-fill" aria-hidden="true" /> Play Reaction Battle</button>
            </div>
            <div className="arcade-hero-art" aria-hidden="true">
              <div className="arcade-ring ring-one"/><div className="arcade-ring ring-two"/>
              <div className="arcade-pulse"><i className="bi bi-lightning-charge-fill"/></div>
              <span>REFLEX TEST</span><strong>GO!</strong><small>EVERY MILLISECOND COUNTS</small>
            </div>
          </article>
          <div className="arcade-feature-side">
            {[{game: continueGame, label: recent.length ? 'CONTINUE PLAYING' : 'QUICK PLAY'}, {game:daily,label:'DAILY PICK'}].map(({game,label}) => (
              <button key={label} className="arcade-feature-mini" onClick={() => play(game.id)}>
                <GameLogo game={game} className="game-logo" style={getGameLogoStyle(game)}/>
                <span><small>{label}</small><strong>{getGameName(game)}</strong><span>{game.description}</span></span>
                <i className="bi bi-arrow-right" aria-hidden="true"/>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="catalog-container">
        <aside className="categories-sidebar">
          <h3>YOUR LIBRARY</h3>
          <div className="category-list arcade-personal">
            <button className={`category-btn ${shelf === 'favorites' ? 'active' : ''}`} aria-pressed={shelf === 'favorites'} onClick={() => chooseShelf('favorites')}><i className="bi bi-star" aria-hidden="true" /> Favorites <span className="cat-count">{favorites.length}</span></button>
            <button className={`category-btn ${shelf === 'recent' ? 'active' : ''}`} aria-pressed={shelf === 'recent'} onClick={() => chooseShelf('recent')}><i className="bi bi-clock-history" aria-hidden="true" /> Recent <span className="cat-count">{recent.length}</span></button>
          </div>
          <h3>DISCOVER</h3>
          <div className="category-list">
            {GAME_CATEGORIES.map(cat => (
              <button key={cat.id} className={`category-btn ${shelf === 'all' && selectedCategory === cat.id ? 'active' : ''}`} aria-pressed={shelf === 'all' && selectedCategory === cat.id} onClick={() => chooseCategory(cat.id)}>
                <span className="cat-label">{cat.label}</span><span className="cat-count">{cat.count}</span>
              </button>
            ))}
          </div>
        </aside>

        <main className="games-main">
          <div className="catalog-header-secondary">
            <div><h2>{title}</h2><p className="game-count" aria-live="polite">{filtered.length} game{filtered.length !== 1 ? 's' : ''}{q ? ' found' : ' available'}</p></div>
            {!!q && <button className="arcade-clear" onClick={() => setQuery('')}>Clear search</button>}
          </div>
          <div className="games-grid">
            {filtered.length ? filtered.map(game => {
              const saved = favorites.includes(game.id);
              return (
                <article key={game.id} className="arcade-card">
                  <button className="arcade-card-play" aria-label={`Play ${getGameName(game)}`} onClick={() => play(game.id)}>
                    <div className="arcade-card-art" style={getGameLogoStyle(game)}><GameLogo game={game} className="game-logo" style={getGameLogoStyle(game)} /></div>
                    <span className="arcade-card-body">
                      <span className="arcade-card-category">{game.category}</span>
                      <strong>{getGameName(game)}</strong>
                      <small>{game.description}</small>
                      <span className="arcade-card-action">PLAY <i className="bi bi-arrow-up-right" aria-hidden="true"/></span>
                    </span>
                  </button>
                  <button className={`arcade-save ${saved ? 'saved' : ''}`} aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${getGameName(game)} ${saved ? 'from' : 'to'} favorites`} onClick={() => toggleFavorite(game.id)}><i className={saved ? 'bi bi-star-fill' : 'bi bi-star'} aria-hidden="true"/></button>
                </article>
              );
            }) : (
              <div className="arcade-empty">
                <i className={shelf === 'favorites' ? 'bi bi-star' : shelf === 'recent' ? 'bi bi-clock-history' : 'bi bi-search'} aria-hidden="true"/>
                <strong>{q ? 'No matching games' : shelf === 'favorites' ? 'Your favorites will appear here' : 'Your recently played games will appear here'}</strong>
                <p>{q ? 'Try a different keyword or browse the full library.' : 'Explore the arcade and make it yours.'}</p>
                <button className="arcade-primary" onClick={() => chooseCategory('all')}>Browse all games</button>
              </div>
            )}
          </div>
        </main>
      </div>

      <footer className="catalog-footer">
        <div className="footer-top">
          <p><span className="status-mark" aria-hidden="true">●</span> Play in your browser · Personal scores are stored on this device</p>
          <p className="creator-about">Created by <strong>Sai Aman Zakirsha</strong>{' '}<a href="https://youtube.com/@amanshift?si=fesbTinHNwQ4Slp6" target="_blank" rel="noreferrer">YouTube</a>{' · '}<a href="https://github.com/AmanByte1/reaction-game" target="_blank" rel="noreferrer">GitHub</a></p>
        </div>
        <nav className="footer-nav" aria-label="Site pages">
          <a className="footer-nav-btn" href="/reaction-time-test.html">Reaction Time Guide</a>
          {Object.entries({about:'About',howtoplay:'How to Play',contact:'Contact',privacy:'Privacy Policy'}).map(([id,label]) => <button key={id} className="footer-nav-btn" onClick={() => onPageNavigate(id)}>{label}</button>)}
        </nav>
      </footer>
    </div>
  );
}

