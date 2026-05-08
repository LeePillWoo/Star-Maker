const state = {
  currentLevelIndex: 0,
  stars: [],
  connections: [],
  targetConnections: [],
  dragStart: null,
  mouseX: 0,
  mouseY: 0,
  particles: [],
  flashConns: [],
  connFlashes: [],
  bgStars: [],
  showNumbers: false,
  beginnerMode: false,
  beginnerStep: 0,
  // One-stroke state
  strokeCurrent: null,
  visitedStars: new Set(),
  usedEdges: new Set(),
  validStartNodes: [],
  // Long-press hint
  pressStart: 0,
  // Stuck / fade state
  stuckStart: 0,
  fadeAlpha: 0,
  isFading: false,
};
