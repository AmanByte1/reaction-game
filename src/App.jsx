import { useEffect, useState } from 'react';
import ReactionGame from './ReactionGame';
import BoxCatchGame from './BoxCatchGame';
import GameCatalog from './GameCatalog';
import ArcadeGame from './ArcadeGame';
import SplitScreenDuel from './SplitScreenDuel';
import AboutPage from './AboutPage';
import PrivacyPage from './PrivacyPage';
import ContactPage from './ContactPage';
import HowToPlay from './HowToPlay';
import { GAMES_LIBRARY } from './gamesLibrary';
import StartupBoundary from './StartupBoundary';
import {ThemeProvider} from './Theme';

function ArcadeApp() {
  const [currentGame, setCurrentGame] = useState(() => GAMES_LIBRARY.find(g=>g.id===new URLSearchParams(window.location.search).get('game'))?.id ?? null);
  const [category, setCategory] = useState(null);
  const [page, setPage] = useState(null); // 'about' | 'privacy' | 'contact' | 'howtoplay'

  useEffect(() => { window.scrollTo(0, 0); }, [currentGame, page]);

  const handleGameSelect = (gameId) => {
    const url = new URL(window.location.href);
    url.searchParams.set("game",gameId);
    window.history.replaceState(window.history.state,"",url.href);
    setCurrentGame(gameId);
    setPage(null);
  };

  const handleBackToMenu = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('game');
    window.history.replaceState(window.history.state,'',url.href);
    setCurrentGame(null);
    setCategory(null);
    setPage(null);
  };

  // Info pages
  if (page === 'about')    return <AboutPage    onBack={handleBackToMenu} />;
  if (page === 'privacy')  return <PrivacyPage  onBack={handleBackToMenu} />;
  if (page === 'contact')  return <ContactPage  onBack={handleBackToMenu} />;
  if (page === 'howtoplay') return <HowToPlay   onBack={handleBackToMenu} />;

  // Render selected game
  if (currentGame === 'reaction') {
    return <ReactionGame onBack={handleBackToMenu} />;
  }

  if (currentGame === 'boxcatch') {
    return <BoxCatchGame onBack={handleBackToMenu} />;
  }

  const selectedConfig = currentGame && GAMES_LIBRARY.find(g => g.id === currentGame);
  if (selectedConfig?.id === 'split-screen-duel') {
    return <SplitScreenDuel game={selectedConfig} onBack={handleBackToMenu} />;
  }

  if (currentGame && currentGame !== 'reaction' && currentGame !== 'boxcatch') {
    const gameConfig = GAMES_LIBRARY.find(g => g.id === currentGame);
    if (gameConfig) {
      return <ArcadeGame key={gameConfig.id} game={gameConfig} onBack={handleBackToMenu} />;
    }
  }

  // Show game catalog/menu
  return (
    <GameCatalog
      onGameSelect={handleGameSelect}
      category={category}
      onCategoryChange={setCategory}
      onPageNavigate={setPage}
    />
  );
}

export default function App() {
  return <ThemeProvider><StartupBoundary><ArcadeApp /></StartupBoundary></ThemeProvider>;
}
