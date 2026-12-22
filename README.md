# Reaction Arcade

**Small games. Big reflexes.** A free browser arcade with **44 curated, rule-distinct games** in eight categories.

**[Play Reaction Arcade →](https://reactiongame.qzz.io/)**

## Game collection

| Category | Games | Highlights |
|---|---:|---|
| Reaction | 6 | Reaction Battle, Stroop Sprint, Number Hunt, Moving Target, Perfect Stop, Go / No-Go |
| Action | 5 | Box Catch, Neon Road, Meteor Dodge, Rooftop Runner, Treasure Sweep |
| Puzzle | 8 | Sliding Tiles, Gem Match, Lights Out, Mini Sudoku, Word Scramble, Merge 2048, Minefield, Pipe Circuit |
| Arcade | 7 | Snake, Brick Breaker, Pong, Sky Hopper, Space Invaders, Maze Munch, Block Fall |
| Sports | 3 | Hoop Shot, Penalty Shootout, Mini Golf |
| Brain | 7 | Memory Pairs, Math Quest, Code Breaker, Logic Gates, Trivia Lab, Sequence Solver, Flash Grid |
| Music | 3 | Rhythm Rush, Melody Memory, Pitch Match |
| Multiplayer | 5 | Split Screen Duel, Tic Tac Toe, Connect Four, Nim Duel, Reversi |

Multiplayer games run locally on a shared device, not through internet matchmaking. Different games use different rules, objectives and controls. The original Reaction Battle and Box Catch remain in the collection.

## Features

- Responsive game catalog with search, categories and alphabetical sorting
- Favorites and recent history saved in the browser
- Daily pick and random game discovery
- Personal scores stored locally where supported
- In-game instructions, on-screen controls and keyboard input where supported
- No account or installation required

## Run locally

Requires Node.js 20 or newer and npm.

```sh
git clone https://github.com/AmanByte1/reaction-game.git
cd reaction-game
npm ci
npm run dev
```

Create and preview a production build:

```sh
npm run build
npm run preview
```

The production files are generated in `dist/`. The GitHub Actions Pages workflow publishes the built site; the React source itself is not directly served by Pages.

## Project structure

- `src/gamesLibrary.js` — curated game registry and categories
- `src/GameCatalog.jsx` — catalog, favorites and recent history
- `src/App.jsx` — game and information-page navigation
- `src/UniqueGames.jsx` — game session shell and quick game mechanics
- `src/ArcadeCanvas.jsx` — action, arcade and sports mechanics
- `src/ArcadePuzzles.jsx` — puzzle and logic game mechanics
- `src/ArcadeMusic.jsx` — music mechanics
- `src/ArcadeMultiplayer.jsx` — local multiplayer mechanics
- `src/ReactionGame.jsx`, `src/BoxCatchGame.jsx`, `src/SplitScreenDuel.jsx` — original core games
- `src/style.css`, `src/UniqueGames.css` — styles and responsive layout

## Credits and license

Created and maintained by **Sai Aman Zakirsha** ([AmanShift on YouTube](https://youtube.com/@amanshift)). Built with ❤️ using React and modern web technologies.

This project is part of the Reaction Arcade collection. All rights reserved.


## Touch-native controls

Direct finger controls work inside the active playfield, with keyboard and on-screen controls available as alternatives. Swipe Snake/Maze; tap lanes or swipe Neon Road; drag to steer Meteor Dodge/Treasure Sweep or position paddles; hold and drag Space Invaders to fire and steer; tap Runner/Sky Hopper/Hoop Shot; aim and release Penalty Shootout or Mini Golf; swipe and tap Block Fall; swipe Merge 2048, Sliding Tiles and Gem Match; long-press Minefield cells to flag; tap Rhythm Rush lanes or piano pads. Individual game screens explain their controls.
