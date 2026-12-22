import {ThemeToggle} from './Theme';
import { GAMES_LIBRARY, GAME_CATEGORIES } from './gamesLibrary';
import { getGameName } from './ArcadeGame';

export default function AboutPage({onBack}){
  const categories=GAME_CATEGORIES.filter(c=>c.id!=='all'&&c.count>0);
  return <div className="info-page">
    <div className="info-nav"><button className="back-btn" onClick={onBack}>← Back to Games</button><ThemeToggle/></div>
    <article className="info-content">
      <h1>About Reaction Arcade</h1>
      <p className="info-lead">A hand-built browser playground with {GAMES_LIBRARY.length} free games across {categories.length} categories. Explore different rules, test your skills and play without installing anything or creating an account.</p>
      <section><h2>Find your kind of game</h2><p>Reaction Arcade started as a single reaction-time test and grew into a collection of skill, puzzle and arcade challenges. Each listed game is intended to offer its own playable objective, not simply a different name for the same challenge.</p>
      <ul className="info-list">{categories.map(c=><li key={c.id}><strong>{c.label} ({c.count})</strong>: {GAMES_LIBRARY.filter(g=>g.category===c.id).slice(0,3).map(getGameName).join(', ')}.</li>)}</ul></section>
      <section><h2>A personal playground</h2><ul className="info-list"><li>Find games using search, categories or alphabetical sorting.</li><li>Save your favorites, return to recently played games, or try the daily pick.</li><li>Personal game scores are kept in this browser where supported.</li><li>Local multiplayer games let players compete on the same device. They are not online matchmaking.</li></ul></section>
      <section><h2>Made independently</h2><p>Built and maintained by <strong>Sai Aman Zakirsha</strong>. The website uses React and Vite, with browser-based gameplay and local storage. Follow development on <a href="https://youtube.com/@amanshift" target="_blank" rel="noreferrer">YouTube</a> or explore the public source on <a href="https://github.com/AmanByte1/reaction-game" target="_blank" rel="noreferrer">GitHub</a>.</p></section>
    </article>
  </div>;
}

