import { GAMES_LIBRARY, GAME_CATEGORIES } from './gamesLibrary';
import { getGameName } from './ArcadeGame';

export default function HowToPlay({onBack}){
  return <div className="info-page">
    <button className="back-btn" onClick={onBack}>← Back to Games</button>
    <article className="info-content">
      <h1>How to play</h1>
      <p className="info-lead">Discover the arcade, choose from {GAMES_LIBRARY.length} games and learn the rules as you play.</p>
      <section><h2>Start exploring</h2><ol className="info-list"><li>Use the category navigation or search bar to find a game. On desktop, press <code>/</code> to jump into search.</li><li>Select a game card. Read its own objective and controls before starting.</li><li>Save a favorite using the star on its card, or open Recent to return to games you have tried.</li><li>Use the return button in a game to go back to the library.</li></ol></section>
      <section><h2>Original games</h2><ul className="info-list"><li><strong>Reaction Battle:</strong> Click to begin, wait for green, then tap as quickly as possible. An early tap ends that attempt. Try Normal or Pro mode and compare multiple results on the same device.</li><li><strong>Box Catch:</strong> Choose your time limit and press Start. Tap each new target before it disappears; more successful hits increase your score.</li><li><strong>Split Screen Duel:</strong> If available, two players use their respective halves of one screen. Wait for the signal and react before your opponent.</li></ul><p>Visual reaction times depend partly on device, display, browser and input timing. Compare your attempts consistently rather than using a browser game as a health assessment.</p><p><a href="/reaction-time-test.html">Read the full reaction time guide and begin a test.</a></p></section>
      <section><h2>What you can try</h2>{GAME_CATEGORIES.filter(c=>c.id!=='all'&&c.count>0).map(c=><div key={c.id}><h3>{c.label}</h3><ul className="info-list">{GAMES_LIBRARY.filter(g=>g.category===c.id).map(g=><li key={g.id}><strong>{getGameName(g)}:</strong> {Array.isArray(g.instructions) ? g.instructions.join(" ") : (g.instructions || g.description)}</li>)}</ul></div>)}</section>
      <section><h2>Controls and scores</h2><p>Use the controls shown by each game. Some use taps or clicks, others include keyboard or on-screen movement controls. Local multiplayer shares one device. Supported personal scores and favorites are saved in your browser; clearing browser storage can remove them.</p><button className="info-btn" onClick={onBack}>Discover games</button></section>
    </article>
  </div>;
}

