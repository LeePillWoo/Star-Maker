// ── Mouse ────────────────────────────────────────────────────────────────────
canvas.addEventListener('mousedown', e => {
  if (e.button !== 0) return;
  const r = toRef(e.clientX, e.clientY);
  const s = nearStar(r.x, r.y);
  if (!s) return;

  state.dragStart  = s;
  state.pressStart = Date.now();

  if (state.strokeCurrent === null) {
    state.strokeCurrent = s.id;
    state.visitedStars.add(s.id);
    playDragStartSound();
  } else if (s.id === state.strokeCurrent) {
    playDragStartSound();
  }
});

canvas.addEventListener('mousemove', e => {
  state.mouseX = e.clientX;
  state.mouseY = e.clientY;
  if (!state.dragStart) return;
  const r = toRef(state.mouseX, state.mouseY);
  emitParticles(r.x, r.y, 1);
  const snap = getSnapTarget();
  if (snap) {
    const ok = tryStrokeConnect(snap);
    if (ok) state.dragStart = starById(state.strokeCurrent);
  }
});

canvas.addEventListener('mouseup', e => {
  if (!state.dragStart) return;
  if (state.dragStart.id === state.strokeCurrent) {
    const r = toRef(e.clientX, e.clientY);
    const end = nearStar(r.x, r.y, SNAP_RADIUS);
    if (end && end.id !== state.strokeCurrent) tryStrokeConnect(end);
  }
  state.dragStart = null;
  state.pressStart = 0;
});

canvas.addEventListener('mouseleave', () => { state.dragStart = null; });

// Right-click undoes the last stroke segment
canvas.addEventListener('contextmenu', e => {
  e.preventDefault();
  undoLastStroke();
});

// ── Touch ────────────────────────────────────────────────────────────────────
canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  const t = e.touches[0], r = toRef(t.clientX, t.clientY);
  const s = nearStar(r.x, r.y);
  state.mouseX = t.clientX; state.mouseY = t.clientY;
  if (!s) return;

  state.dragStart  = s;
  state.pressStart = Date.now();

  if (state.strokeCurrent === null) {
    state.strokeCurrent = s.id;
    state.visitedStars.add(s.id);
    playDragStartSound();
  } else if (s.id === state.strokeCurrent) {
    playDragStartSound();
  }
}, { passive: false });

canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  const t = e.touches[0];
  state.mouseX = t.clientX; state.mouseY = t.clientY;
  if (!state.dragStart) return;
  const r = toRef(state.mouseX, state.mouseY);
  emitParticles(r.x, r.y, 1);
  const snap = getSnapTarget();
  if (snap) {
    const ok = tryStrokeConnect(snap);
    if (ok) state.dragStart = starById(state.strokeCurrent);
  }
}, { passive: false });

canvas.addEventListener('touchend', e => {
  e.preventDefault();
  if (!state.dragStart) return;
  if (state.dragStart.id === state.strokeCurrent) {
    const t = e.changedTouches[0], r = toRef(t.clientX, t.clientY);
    const end = nearStar(r.x, r.y, SNAP_RADIUS);
    if (end && end.id !== state.strokeCurrent) tryStrokeConnect(end);
  }
  state.dragStart = null;
  state.pressStart = 0;
}, { passive: false });

// ── Buttons ───────────────────────────────────────────────────────────────────
document.getElementById('reset-btn').addEventListener('click', () => {
  loadLevel(state.currentLevelIndex);
});
document.getElementById('btn-retry').addEventListener('click', () => {
  loadLevel(state.currentLevelIndex);
});
document.getElementById('btn-next').addEventListener('click', () => {
  let next;
  do { next = Math.floor(Math.random() * LEVELS.length); } while (next === state.currentLevelIndex);
  state.currentLevelIndex = next;
  loadLevel(next);
});

document.getElementById('btn-numbers').addEventListener('click', () => {
  state.showNumbers = !state.showNumbers;
  document.getElementById('btn-numbers').classList.toggle('active', state.showNumbers);
  playModeToggleSound(state.showNumbers);
});

document.getElementById('btn-beginner').addEventListener('click', () => {
  state.beginnerMode = !state.beginnerMode;
  document.getElementById('btn-beginner').classList.toggle('active', state.beginnerMode);
  playModeToggleSound(state.beginnerMode);
  if (state.beginnerMode) {
    loadLevel(state.currentLevelIndex);
  } else {
    document.getElementById('beginner-hint').classList.remove('visible');
  }
});
