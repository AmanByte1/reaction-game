import {ThemeToggle} from './Theme';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GAMES_LIBRARY, GAME_CATEGORIES, getGamesByCategory } from './gamesLibrary';
import { GameLogo, getGameLogoStyle, getGameName } from './ArcadeGame';
import './Brand.css';

const FAVORITES = 'reaction-arcade:favorites:v1';
const RECENT = 'reaction-arcade:recent:v1';
const allIds = new Set(GAMES_LIBRARY.map(g => g.id));
const find = id => GAMES_LIBRARY.find(g => g.id === id);
const categoryIcons = {all:'bi-grid-fill',Reaction:'bi-lightning-charge-fill',Action:'bi-rocket-takeoff-fill',Puzzle:'bi-puzzle-fill',Arcade:'bi-joystick',Sports:'bi-dribbble',Brain:'bi-lightbulb-fill',Music:'bi-music-note-beamed',Multiplayer:'bi-people-fill'};
function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? [...new Set(value.filter(id => allIds.has(id)))] : [];
  } catch { return []; }
}
function writeList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* Storage can be unavailable; the arcade still works. */ }
}
function Icon({name, ...props}) {
  return <i className={`bi ${name}`} aria-hidden="true" {...props}/>;
}
function Art({game, compact=false}) {
  return <span className={`v3-art ${compact?'v3-art-compact':''}`} data-category={game.category.toLowerCase()} style={getGameLogoStyle(game)} aria-hidden="true">
    <span className="v3-art-grid"/>
    <span className="v3-art-orbit"/>
    <span className="v3-art-deco v3-art-deco-a"/>
    <span className="v3-art-deco v3-art-deco-b"/>
    <GameLogo game={game} className="v3-game-symbol" style={getGameLogoStyle(game)}/>
    {!compact && <span className="v3-art-number">{game.category.slice(0,3).toUpperCase()}<span>+</span></span>}
  </span>;
}
function HeroArt() {
  return <svg className="v3-hero-art" viewBox="0 0 420 290" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="v3a" x1="46" y1="27" x2="359" y2="263" gradientUnits="userSpaceOnUse"><stop stopColor="#f4ffb3"/><stop offset="1" stopColor="#bbf454"/></linearGradient>
      <linearGradient id="v3b" x1="80" y1="280" x2="289" y2="69" gradientUnits="userSpaceOnUse"><stop stopColor="#1c1b6e"/><stop offset="1" stopColor="#5d52ff"/></linearGradient>
      <pattern id="v3mesh" width="19" height="19" patternUnits="userSpaceOnUse"><path d="M0 19L19 0" stroke="#fff" strokeOpacity=".08"/></pattern>
    </defs>
    <circle cx="236" cy="144" r="123" stroke="#b6a9ff" strokeOpacity=".5" strokeWidth="1.4" strokeDasharray="3 8"/>
    <circle cx="236" cy="144" r="98" stroke="#d2caff" strokeOpacity=".4"/>
    <ellipse cx="234" cy="251" rx="132" ry="15" fill="#1c177b" fillOpacity=".45"/>
    <path d="M89 63L321 22 374 81 133 127Z" fill="#2d2795" stroke="#afa7ff" strokeOpacity=".6"/>
    <path d="M89 63L321 22 374 81 133 127Z" fill="url(#v3mesh)"/>
    <rect x="109" y="52" width="230" height="169" rx="26" transform="rotate(-9 109 52)" fill="url(#v3b)" stroke="#a8a1ff" strokeWidth="2"/>
    <rect x="128" y="67" width="188" height="126" rx="15" transform="rotate(-9 128 67)" fill="#17154c"/>
    <path d="M191 128H212L226 92 246 153 261 126H283" stroke="#c8fc73" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-9 237 123)"/>
    <circle cx="221" cy="199" r="4" fill="#cbc4ff"/><circle cx="234" cy="197" r="4" fill="#cbc4ff"/><circle cx="247" cy="195" r="4" fill="#cbc4ff"/>
    <g transform="rotate(14 306 171)"><rect x="253" y="118" width="111" height="111" rx="22" fill="#211b76"/><rect x="249" y="108" width="111" height="111" rx="22" fill="url(#v3a)" stroke="#163806" strokeWidth="2"/><path d="M309 122L275 170H302L286 204 334 151H305Z" fill="#26390b"/></g>
    <g transform="rotate(-14 130 203)"><rect x="77" y="159" width="94" height="95" rx="24" fill="#27247d"/><rect x="73" y="150" width="94" height="95" rx="24" fill="#ff7fb7" stroke="#36132e" strokeWidth="2"/><circle cx="120" cy="197" r="29" stroke="#421632" strokeWidth="7"/><circle cx="120" cy="197" r="14" stroke="#421632" strokeWidth="6"/><circle cx="120" cy="197" r="4" fill="#421632"/></g>
    <path d="M59 93v27M45 106h28M360 36v24M348 48h24M353 242v20M343 252h21" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75"/>
    <circle cx="68" cy="60" r="5" fill="#f2ff9b"/><circle cx="389" cy="139" r="4" fill="#ff8dc3"/>
  </svg>;
}

export default function GameCatalog({onGameSelect, category, onCategoryChange, onPageNavigate}) {
  const [query,setQuery] = useState('');
  const [shelf,setShelf] = useState('all');
  const [sort,setSort] = useState('featured');
  const [favorites,setFavorites] = useState(() => readList(FAVORITES));
  const [recent,setRecent] = useState(() => readList(RECENT));
  const searchRef = useRef(null);
  const selectedCategory=category||'all';
  const q=query.trim().toLowerCase();
  const games=useMemo(()=>shelf==='favorites'?favorites.map(find):shelf==='recent'?recent.map(find):getGamesByCategory(selectedCategory),[shelf,selectedCategory,favorites,recent]);
  const filtered=useMemo(()=>{
    const result=games.filter(g=>g && [getGameName(g),g.label,g.category,g.description,g.id].some(s=>String(s).toLowerCase().includes(q)));
    return sort==='name' ? [...result].sort((a,b)=>getGameName(a).localeCompare(getGameName(b))) : result;
  },[games,q,sort]);
  const featured=find('reaction')||GAMES_LIBRARY[0];
  const continueGame=find(recent[0])||find('boxcatch')||GAMES_LIBRARY[1];
  const now=new Date();
  const daily=GAMES_LIBRARY[Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)%GAMES_LIBRARY.length];
  const title=shelf==='favorites'?'Your favorites':shelf==='recent'?'Recently played':selectedCategory==='all'?'All games':selectedCategory+' games';
  const isHome=shelf==='all'&&selectedCategory==='all'&&!q;

  useEffect(()=>{writeList(FAVORITES,favorites)},[favorites]);
  useEffect(()=>{writeList(RECENT,recent)},[recent]);
  useEffect(()=>{
    function shortcuts(event){
      if(event.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)&&!event.altKey&&!event.metaKey&&!event.ctrlKey){
        event.preventDefault();searchRef.current?.focus();
      }else if(event.key==='Escape'&&document.activeElement===searchRef.current){setQuery('');searchRef.current?.blur();}
    }
    window.addEventListener('keydown',shortcuts);return()=>window.removeEventListener('keydown',shortcuts);
  },[]);

  function play(id) {
    const next=[id,...recent.filter(g=>g!==id)].slice(0,12);
    setRecent(next);writeList(RECENT,next);onGameSelect(id);
  }
  function toggleFavorite(id){
    const next=favorites.includes(id)?favorites.filter(g=>g!==id):[...favorites,id];
    setFavorites(next);writeList(FAVORITES,next);
  }
  function chooseCategory(id){setShelf('all');onCategoryChange(id==='all'?null:id);setQuery('');setSort('featured')}
  function chooseShelf(id){setShelf(id);onCategoryChange(null);setQuery('');setSort('featured')}
  function surprise(){const pool=filtered.length?filtered:GAMES_LIBRARY;play(pool[Math.floor(Math.random()*pool.length)].id)}

  return <div className="game-catalog arcade-v3">
    <header className="v3-topbar">
      <button className="v3-brand" aria-label="Reaction Arcade home" onClick={()=>chooseCategory('all')}>
        <img className="ra-brand-mark" src="/favicon.svg" width="46" height="46" alt="" aria-hidden="true"/>
        <span className="ra-brand-wordmark">reaction<span>arcade<span className="v3-brand-period">.</span></span><small>THE BROWSER PLAYGROUND</small></span>
      </button>
      <label className="v3-search"><Icon name="bi-search"/><input ref={searchRef} type="search" aria-label="Search games" placeholder="Find your next game" value={query} onChange={e=>setQuery(e.target.value)}/>{query?<button type="button" aria-label="Clear search" onClick={()=>setQuery('')}><Icon name="bi-x-lg"/></button>:<kbd aria-hidden="true">/</kbd>}</label>
      <div className="v3-header-actions"><ThemeToggle/><button type="button" className="v3-surprise" onClick={surprise}><Icon name="bi-shuffle"/> <span>Surprise me</span></button></div>
    </header>
    <div className="v3-shell">
      <aside className="v3-sidebar">
        <nav aria-label="Your library">
          <h2>PLAY</h2>
          <button className={`v3-nav ${isHome?'selected':''}`} aria-pressed={isHome} onClick={()=>chooseCategory('all')}><Icon name="bi-house-door-fill"/><span>Discover</span></button>
          <button className={`v3-nav ${shelf==='favorites'?'selected':''}`} aria-pressed={shelf==='favorites'} onClick={()=>chooseShelf('favorites')}><Icon name="bi-star-fill"/><span>Favorites</span><small>{favorites.length}</small></button>
          <button className={`v3-nav ${shelf==='recent'?'selected':''}`} aria-pressed={shelf==='recent'} onClick={()=>chooseShelf('recent')}><Icon name="bi-clock-history"/><span>Recent</span><small>{recent.length}</small></button>
        </nav>
        <nav aria-label="Game categories" className="v3-category-nav">
          <h2>CATEGORIES</h2>
          {GAME_CATEGORIES.filter(c=>c.id!=='all').map(cat=><button key={cat.id} className={`v3-nav ${shelf==='all'&&selectedCategory===cat.id?'selected':''}`} aria-pressed={shelf==='all'&&selectedCategory===cat.id} onClick={()=>chooseCategory(cat.id)}><Icon name={categoryIcons[cat.id]||'bi-controller'}/><span>{cat.label}</span><small>{cat.count}</small></button>)}
        </nav>
        <div className="v3-sidebar-note"><Icon name="bi-controller"/><strong>{GAMES_LIBRARY.length} ways to play.</strong><p>Free browser games. No account needed.</p></div>
      </aside>
      <main className="v3-main" id="game-list">
        {isHome&&<section className="v3-hero-row" aria-label="Featured games">
          <article className="v3-hero">
            <div className="v3-hero-copy"><span className="v3-eyebrow"><span/> FEATURED • ORIGINAL</span><h1>Reaction Arcade.<br/><em>Big reflexes.</em></h1><p>Play {GAMES_LIBRARY.length} free reaction games, puzzles and arcade classics. Test your reaction time and beat your personal best, right in your browser.</p><button className="v3-hero-button" onClick={()=>play(featured.id)}><Icon name="bi-play-fill"/> Play Reaction Battle <Icon name="bi-arrow-up-right" className="bi bi-arrow-up-right"/></button></div>
            <HeroArt/>
            <div className="v3-hero-index">001 / PLAY</div>
          </article>
          <div className="v3-side-features">
            <button className="v3-spotlight v3-daily" onClick={()=>play(daily.id)}>
              <span className="v3-spotlight-copy"><span className="v3-spotlight-label"><Icon name="bi-calendar-event"/> DAILY PICK</span><strong>{getGameName(daily)}</strong><small>{daily.description}</small><span className="v3-spotlight-play">Play now <Icon name="bi-arrow-right"/></span></span><Art game={daily} compact/>
            </button>
            <button className="v3-spotlight v3-continue" onClick={()=>play(continueGame.id)}>
              <span className="v3-spotlight-copy"><span className="v3-spotlight-label"><Icon name={recent.length?'bi-clock-history':'bi-play-circle'}/> {recent.length?'PICK UP & PLAY':'QUICK PLAY'}</span><strong>{getGameName(continueGame)}</strong><small>{continueGame.description}</small><span className="v3-spotlight-play">Jump in <Icon name="bi-arrow-right"/></span></span><Art game={continueGame} compact/>
            </button>
          </div>
        </section>}
        <section className="v3-library" aria-label="Game library">
          <div className="v3-library-heading">
            <div><span className="v3-section-label">{q?'SEARCH RESULTS':'THE COLLECTION'}</span><h2>{title}<span>.</span></h2><p aria-live="polite">{filtered.length} game{filtered.length!==1?'s':''}{q?' matching your search':' to discover'}{selectedCategory!=='all'&&shelf==='all'?' in '+selectedCategory:''}</p></div>
            <label className="v3-sort"><span>Sort</span><select aria-label="Sort games" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">{shelf==='recent'?'Most recent':'Featured'}</option><option value="name">Name A–Z</option></select></label>
          </div>
          <div className="v3-grid">
            {filtered.length?filtered.map(game=>{
              const saved=favorites.includes(game.id);
              return <article key={game.id} className="v3-card">
                <button className="v3-card-play" aria-label={`Play ${getGameName(game)}`} onClick={()=>play(game.id)}>
                  <Art game={game}/>
                  <span className="v3-card-info"><span className="v3-card-category"><Icon name={categoryIcons[game.category]||'bi-controller'}/>{game.category}</span><strong>{getGameName(game)}</strong><small>{game.description}</small></span>
                  <span className="v3-card-bottom"><span>Play now</span><Icon name="bi-arrow-up-right"/></span>
                </button>
                <button className={`v3-save ${saved?'saved':''}`} aria-pressed={saved} aria-label={`${saved?'Remove':'Save'} ${getGameName(game)} ${saved?'from':'to'} favorites`} onClick={()=>toggleFavorite(game.id)}><Icon name={saved?'bi-star-fill':'bi-star'}/></button>
              </article>
            }):<div className="v3-empty"><Icon name={q?'bi-search':shelf==='favorites'?'bi-star':'bi-clock-history'}/><h3>{q?'Nothing matched that search.':shelf==='favorites'?'Save games you love.':'Your next adventure awaits.'}</h3><p>{q?'Try another keyword or discover the full collection.':'Play and explore the arcade to build your personal collection.'}</p><button className="v3-surprise" onClick={()=>chooseCategory('all')}>Browse all games</button></div>}
          </div>
        </section>
        {isHome&&<section className="v3-library" aria-labelledby="arcade-about-heading">
          <div className="v3-library-heading"><div><span className="v3-section-label">PLAY FREE ONLINE</span><h2 id="arcade-about-heading">Find your next reaction game<span>.</span></h2><p>Reaction Arcade by AmanShift is a collection of {GAMES_LIBRARY.length} mini games for mobile and desktop. Try Reaction Battle to measure your visual reaction time in milliseconds, Box Catch to tap targets before they disappear, or Go / No-Go to practise quick decisions. Explore puzzles, memory, sports, arcade and local two-player games for different kinds of challenges.</p><p>Games run in your browser: no app installation or account is required. Personal scores and favorites are saved on your device. For a step-by-step explanation and fair comparison tips, read the <a href="/reaction-time-test.html">free reaction time test guide</a>.</p></div></div>
        </section>}
        <footer className="v3-footer">
          <div><strong>Reaction Arcade<span>.</span></strong><p>Hand-built by Sai Aman Zakirsha. Personal scores and favorites stay on this device.</p></div>
          <nav aria-label="Site pages"><a href="/reaction-time-test.html">Reaction time guide</a>{Object.entries({about:'About',howtoplay:'How to Play',contact:'Contact',privacy:'Privacy Policy'}).map(([id,label])=><button key={id} onClick={()=>onPageNavigate(id)}>{label}</button>)}<a href="https://github.com/AmanByte1/reaction-game" target="_blank" rel="noreferrer">GitHub</a><a href="https://youtube.com/@amanshift?si=fesbTinHNwQ4Slp6" target="_blank" rel="noreferrer">YouTube</a></nav>
        </footer>
      </main>
    </div>
  </div>;
}

