import UniqueGames from './UniqueGames';

const mechanicIcons = {
  'core-reaction': 'bi-lightning-charge-fill',
  'stroop': 'bi-palette-fill',
  'number-hunt': 'bi-123',
  'moving-target': 'bi-bullseye',
  'stop-meter': 'bi-stopwatch-fill',
  'go-no-go': 'bi-sign-stop-lights-fill',
  'core-boxcatch': 'bi-box-seam-fill',
  'road': 'bi-car-front-fill',
  'meteor': 'bi-rocket-takeoff-fill',
  'runner': 'bi-person-walking',
  'treasure': 'bi-gem',
  'snake': 'bi-bezier2',
  'breakout': 'bi-bricks',
  'pong': 'bi-tablet-landscape',
  'flappy': 'bi-feather',
  'invaders': 'bi-robot',
  'maze': 'bi-diagram-3-fill',
  'blocks': 'bi-stack',
  'slider': 'bi-grid-3x3',
  'match-three': 'bi-stars',
  'lights-out': 'bi-lightbulb-off-fill',
  'sudoku': 'bi-grid-3x3-gap-fill',
  'scramble': 'bi-sort-alpha-down',
  'merge': 'bi-plus-square-fill',
  'mines': 'bi-exclamation-triangle-fill',
  'pipes': 'bi-plug-fill',
  'pairs': 'bi-suit-club-fill',
  'math': 'bi-calculator-fill',
  'code': 'bi-lock-fill',
  'logic': 'bi-toggles',
  'trivia': 'bi-question-circle-fill',
  'sequence': 'bi-list-ol',
  'flash-grid': 'bi-eye-fill',
  'basketball': 'bi-dribbble',
  'penalty': 'bi-arrow-up-right-circle-fill',
  'golf': 'bi-flag-fill',
  'rhythm': 'bi-soundwave',
  'melody': 'bi-music-note-list',
  'pitch': 'bi-music-note',
  'split': 'bi-arrows-expand-vertical',
  'tic': 'bi-x-square-fill',
  'connect': 'bi-circle-square',
  'nim': 'bi-diamond-fill',
  'reversi': 'bi-circle-half',
};

export function getGameName(game) {
  return game.emoji ? game.label.replace(`${game.emoji} `, '') : game.label;
}

export function getGameMark(game) {
  return getGameName(game).split(/\s+/).map((word) => word[0]).join('').slice(0, 3).toUpperCase();
}

export function getGameIcon(game) {
  if (mechanicIcons[game.mechanic]) return mechanicIcons[game.mechanic];
  const iconMap = {
    reaction: 'bi-lightning-charge-fill', memory: 'bi-grid-3x3-gap-fill', color: 'bi-palette-fill', sound: 'bi-volume-up-fill',
    speed: 'bi-stopwatch-fill', visual: 'bi-eye-fill', flash: 'bi-brightness-high-fill', number: 'bi-123', light: 'bi-lightbulb-fill',
    target: 'bi-bullseye', pattern: 'bi-diagram-3-fill', sequence: 'bi-list-ol', box: 'bi-box-fill', ball: 'bi-circle-fill',
    brick: 'bi-bricks', asteroid: 'bi-meteor-fill', survival: 'bi-shield-fill-check', platform: 'bi-controller', enemy: 'bi-bug-fill',
    power: 'bi-lightning-fill', flight: 'bi-airplane-fill', combo: 'bi-fire', shield: 'bi-shield-fill', race: 'bi-speedometer2',
    treasure: 'bi-gem', wave: 'bi-water', fire: 'bi-fire', match: 'bi-stars', slider: 'bi-sliders', shape: 'bi-hexagon-fill',
    logic: 'bi-bezier2', word: 'bi-input-cursor-text', sudoku: 'bi-grid-3x3', pipe: 'bi-sign-turn-right-fill', block: 'bi-stack',
    gravity: 'bi-arrow-down-circle-fill', path: 'bi-signpost-2-fill', rotation: 'bi-arrow-repeat', cascade: 'bi-rainbow', symmetry: 'bi-intersect',
    bridge: 'bi-bridge', space: 'bi-stars', pac: 'bi-circle-half', snake: 'bi-bezier', dino: 'bi-egg-fill', bird: 'bi-feather-fill',
    zombie: 'bi-person-x-fill', meteor: 'bi-meteor', robot: 'bi-robot', alien: 'bi-person-raised-hand', missile: 'bi-rocket-fill',
    pong: 'bi-tablet-landscape', galaga: 'bi-stars', dig: 'bi-hammer', time: 'bi-clock-fill', donkey: 'bi-arrow-up-circle-fill',
    basketball: 'bi-dribbble', soccer: 'bi-circle', tennis: 'bi-circle-fill', golf: 'bi-flag-fill', bowling: 'bi-circle-half',
    hockey: 'bi-slash-circle', badminton: 'bi-wind', volleyball: 'bi-circle', archery: 'bi-bullseye', billiards: 'bi-circle-fill',
    dart: 'bi-arrow-up-right', ping: 'bi-tablet', cricket: 'bi-slash-lg', baseball: 'bi-circle-fill', football: 'bi-shield-fill',
    iq: 'bi-mortarboard-fill', math: 'bi-calculator-fill', trivia: 'bi-question-circle-fill', spot: 'bi-search', focus: 'bi-eye-fill',
    solve: 'bi-puzzle-fill', gate: 'bi-toggles', equation: 'bi-rulers', code: 'bi-lock-fill', 'visual-memory': 'bi-camera-fill',
    riddle: 'bi-chat-quote-fill', geography: 'bi-globe-americas', science: 'bi-beaker-fill', piano: 'bi-music-note-list', rhythm: 'bi-music-note-beamed',
    beat: 'bi-soundwave', note: 'bi-music-note', drum: 'bi-disc-fill', guitar: 'bi-music-note', music: 'bi-mic-fill', tempo: 'bi-stopwatch-fill',
    melody: 'bi-music-note-list', duel: 'bi-people-fill', grid: 'bi-grid-3x3-gap-fill', quick: 'bi-hand-index-fill', split: 'bi-arrows-expand-vertical',
    quad: 'bi-people-fill', four: 'bi-signpost-split-fill', quiz: 'bi-patch-question-fill',
  };
  const match = Object.keys(iconMap).find((key) => game.id.includes(key));
  return iconMap[match] || (game.category === 'Multiplayer' ? 'bi-people-fill' : 'bi-controller');
}

export function getGameLogoStyle(game) {
  const hash = [...game.id].reduce((total, character) => total * 33 + character.charCodeAt(0), 7);
  const hue = Math.abs(hash) % 360;
  const angle = (Math.abs(hash >> 4) % 7) - 3;
  const radius = `${8 + (Math.abs(hash >> 8) % 18)}% ${18 + (Math.abs(hash >> 12) % 22)}% ${10 + (Math.abs(hash >> 16) % 20)}% ${20 + (Math.abs(hash >> 20) % 18)}%`;
  return { '--logo-hue': hue, '--logo-angle': `${angle}deg`, '--logo-radius': radius };
}

export function GameLogo({ game, className = '', style }) {
  return (
    <span className={`${className} game-logo-shell`} style={style} aria-hidden="true">
      <i className={`bi ${getGameIcon(game)}`} />
      <span className="logo-fallback">{getGameMark(game)}</span>
    </span>
  );
}

export default UniqueGames;
