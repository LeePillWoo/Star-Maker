const edgeKey = (a, b) => [a,b].sort().join('-');

function updateCounter() {
  const correct = state.connections.filter(c =>
    state.targetConnections.some(([a,b]) => edgeKey(a,b) === edgeKey(c.startId, c.endId))
  ).length;
  document.getElementById('counter').textContent = `${correct} / ${state.targetConnections.length}`;
}

function updateBeginnerHint() {
  const el = document.getElementById('beginner-hint');
  if (!state.beginnerMode || state.beginnerStep >= state.targetConnections.length) {
    el.classList.remove('visible'); return;
  }
  const [a, b] = state.targetConnections[state.beginnerStep];
  el.textContent = `connect  ${a}  →  ${b}  · step ${state.beginnerStep+1}/${state.targetConnections.length}`;
  el.classList.add('visible');
}

function loadLevel(idx) {
  const lv = LEVELS[idx];
  state.stars             = lv.stars.map(s => ({
    ...s,
    hue:     Math.random() * 360,
    hueRate: 8 + Math.random() * 22,
  }));
  state.targetConnections = lv.targetConnections;
  state.connections       = [];
  state.particles         = [];
  state.flashConns        = [];
  state.connFlashes       = [];
  state.dragStart         = null;
  state.beginnerStep      = 0;
  state.strokeCurrent     = null;
  state.visitedStars      = new Set();
  state.usedEdges         = new Set();
  state.stuckStart        = 0;
  state.isFading          = false;
  state.fadeAlpha         = 0;
  // Compute valid 한붓그리기 starting nodes (odd-degree nodes of the target graph)
  const deg = {};
  for (const [a,b] of lv.targetConnections) {
    deg[a] = (deg[a] || 0) + 1;
    deg[b] = (deg[b] || 0) + 1;
  }
  state.validStartNodes = Object.entries(deg)
    .filter(([,d]) => d % 2 === 1)
    .map(([id]) => parseInt(id));
  document.getElementById('level-name').textContent = `Level ${lv.level} — ${lv.name}`;
  document.getElementById('clear-sub').textContent  = lv.name.toUpperCase();
  document.getElementById('clear-screen').classList.remove('visible');
  document.getElementById('hint').textContent = DEFAULT_HINT;
  updateCounter();
  updateBeginnerHint();
}

function checkWin() {
  // Win when all constellation edges are drawn (extra free-play edges are fine)
  return state.targetConnections.length > 0 &&
    state.targetConnections.every(([a,b]) => state.usedEdges.has(edgeKey(a,b)));
}

function triggerWin() {
  playWinSound();
  state.stars.forEach((s, i) => {
    setTimeout(() => {
      const hue = s.hue !== undefined ? Math.round(s.hue) : 200;
      emitBurst(s.x, s.y, 14, hslToRgbStr(hue, 90, 82));
    }, i * 110);
  });
  setTimeout(() => document.getElementById('clear-screen').classList.add('visible'), 1200);
}

function isValidNext(nextId) {
  if (state.strokeCurrent === null) return true;
  const k = edgeKey(state.strokeCurrent, nextId);
  if (state.usedEdges.has(k)) return false;
  return state.targetConnections.some(([a,b]) =>
    (a===state.strokeCurrent && b===nextId) || (b===state.strokeCurrent && a===nextId)
  );
}

// Returns true if current pen position has no moves left at all (all star pairs used)
function isStuck() {
  if (state.strokeCurrent === null || checkWin()) return false;
  return !state.stars.some(s => {
    if (s.id === state.strokeCurrent) return false;
    return !state.usedEdges.has(edgeKey(state.strokeCurrent, s.id));
  });
}

function tryStrokeConnect(nextStar) {
  if (!state.dragStart || !nextStar) return false;
  if (nextStar.id === state.strokeCurrent) return false;

  const cur = starById(state.strokeCurrent);
  if (!cur) return false;

  // Only rule: can't reuse the same edge (한붓그리기 core)
  const k = edgeKey(cur.id, nextStar.id);
  if (state.usedEdges.has(k)) {
    state.flashConns.push({ startId: cur.id, endId: nextStar.id, alpha: 0.5 });
    return false;
  }

  state.usedEdges.add(k);
  state.connections.push({ startId: cur.id, endId: nextStar.id });
  state.connFlashes.push({ startId: cur.id, endId: nextStar.id, alpha: 1.0 });
  state.visitedStars.add(nextStar.id);
  state.strokeCurrent = nextStar.id;

  const curHue = cur.hue !== undefined ? cur.hue : 200;
  const nxtHue = nextStar.hue !== undefined ? nextStar.hue : 200;
  emitParticles(cur.x, cur.y, 5, hslToRgbStr(curHue, 85, 78));
  emitParticles(nextStar.x, nextStar.y, 6, hslToRgbStr(nxtHue, 85, 78));
  playConnectSound(state.usedEdges.size % 8);

  updateCounter();
  if (checkWin()) triggerWin();
  return true;
}

function tickStuckCheck() {
  if (checkWin()) return;
  if (!isStuck()) {
    if (state.stuckStart !== 0) {
      document.getElementById('hint').textContent = DEFAULT_HINT;
      state.stuckStart = 0;
    }
    return;
  }
  if (state.isFading) return;

  const now = Date.now();
  if (state.stuckStart === 0) {
    state.stuckStart = now;
    playStuckSound();
  }

  const elapsed = now - state.stuckStart;
  const remainSec = Math.max(0, Math.ceil((2000 - elapsed) / 1000));
  document.getElementById('hint').textContent = remainSec > 0
    ? `no moves left · resetting in ${remainSec}s`
    : 'resetting...';

  if (elapsed >= 2000) {
    state.isFading = true;
    state.stuckStart = 0;
  }
}

function tickFade() {
  if (state.isFading) {
    state.fadeAlpha = Math.min(1, state.fadeAlpha + 0.038);
    if (state.fadeAlpha >= 1) {
      loadLevel(state.currentLevelIndex);
    }
  }
}

function undoLastStroke() {
  if (state.connections.length === 0) return;
  const last = state.connections.pop();
  state.usedEdges.delete(edgeKey(last.startId, last.endId));
  state.strokeCurrent = last.startId;
  playRemoveSound();
  updateCounter();
}
