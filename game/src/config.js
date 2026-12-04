// FLIPWORDS tuning: one place for every number the game plays by.
export const CFG = {
  width: 1280,
  height: 720,
  roundsPerGame: 10,
  lives: 3,
  secondsPerRound: 15,
  maxHintsPerRound: 2,
  hintCost: 15,
  pointsPerLetter: 10,
  pointsPerSecondLeft: 5,
  pointsPerStreak: 5,
  feedbackSeconds: 1.9,
  // Difficulty bands by shown-word length.
  easyMaxLen: 4, // rounds 1-3: words of 3-4 letters
  mediumMaxLen: 5, // rounds 4-7: words of 4-5 letters
  // rounds 8-10: words of 5+ letters (hard pool)
  colors: {
    bg: '#141a2e',
    bgDeep: '#0d1120',
    panel: '#1d2440',
    panelEdge: '#39436e',
    ink: '#f4f1e6',
    dim: '#aab0c6',
    gold: '#f5b942',
    goldDeep: '#d9941f',
    green: '#58d68d',
    red: '#ff6b6b',
    blue: '#6ec6ff',
    tile: '#232c4d',
    tileEdge: '#4a568a',
    tileGhost: '#2c3a66',
  },
};
