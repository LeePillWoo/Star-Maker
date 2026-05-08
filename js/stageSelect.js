const CATEGORY_LABEL = {
  constellation: '✦ Constellation',
  tieniping:     '💕 Tieniping',
  pokemon:       '⚡ Pokémon',
  animal:        '🐾 Animal',
};

function drawLevelPreview(canvas, lv) {
  const c2 = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = 18;

  const xs = lv.stars.map(s => s.x), ys = lv.stars.map(s => s.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rX = maxX - minX || 1, rY = maxY - minY || 1;
  const scale = Math.min((W - pad*2) / rX, (H - pad*2) / rY);
  const ox = (W - rX*scale) / 2 - minX*scale;
  const oy = (H - rY*scale) / 2 - minY*scale;
  const px = x => x*scale + ox;
  const py = y => y*scale + oy;

  // Background
  const bg = c2.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*0.7);
  bg.addColorStop(0,'#0b0d24'); bg.addColorStop(1,'#040509');
  c2.fillStyle = bg; c2.fillRect(0,0,W,H);

  // Connections
  c2.save();
  c2.strokeStyle = 'rgba(130,185,255,0.55)';
  c2.shadowColor = 'rgba(100,170,255,0.4)'; c2.shadowBlur = 5;
  c2.lineWidth = 1;
  lv.targetConnections.forEach(([a,b]) => {
    const A = lv.stars.find(s=>s.id===a), B = lv.stars.find(s=>s.id===b);
    if (!A||!B) return;
    c2.beginPath(); c2.moveTo(px(A.x),py(A.y)); c2.lineTo(px(B.x),py(B.y));
    c2.stroke();
  });
  c2.restore();

  // Stars
  lv.stars.forEach((s, i) => {
    const hue = (i * 37 + 180) % 360; // stable preview colors
    c2.save();
    const gx = px(s.x), gy = py(s.y);
    const g = c2.createRadialGradient(gx,gy,0,gx,gy,7);
    g.addColorStop(0, `hsla(${hue},90%,75%,0.35)`);
    g.addColorStop(1, `hsla(${hue},90%,75%,0)`);
    c2.beginPath(); c2.arc(gx,gy,7,0,Math.PI*2);
    c2.fillStyle = g; c2.fill();
    c2.beginPath(); c2.arc(gx,gy,2.2,0,Math.PI*2);
    c2.fillStyle = `hsla(${hue},60%,96%,0.95)`;
    c2.shadowColor = `hsla(${hue},90%,85%,0.9)`; c2.shadowBlur = 7;
    c2.fill(); c2.restore();
  });
}

function buildStageGrid() {
  const grid = document.getElementById('stage-grid');
  grid.innerHTML = '';

  LEVELS.forEach((lv, idx) => {
    const card = document.createElement('div');
    card.className = 'stage-card';
    card.dataset.idx = idx;
    if (idx === state.currentLevelIndex) card.classList.add('current');

    const cvs = document.createElement('canvas');
    cvs.className = 'stage-preview';
    cvs.width = 200; cvs.height = 140;

    const info = document.createElement('div');
    info.className = 'stage-card-info';
    info.innerHTML = `
      <div class="stage-card-num">LEVEL ${lv.level}</div>
      <div class="stage-card-name">${lv.name}</div>
      <div class="stage-card-cat cat-${lv.category||'constellation'}">${CATEGORY_LABEL[lv.category]||'✦'}</div>
    `;

    card.appendChild(cvs);
    card.appendChild(info);
    grid.appendChild(card);

    // Draw after DOM insertion so canvas has layout
    requestAnimationFrame(() => drawLevelPreview(cvs, lv));

    card.addEventListener('click', () => {
      state.currentLevelIndex = idx;
      loadLevel(idx);
      hideStageSelect();
      playModeToggleSound(true);
    });
  });
}

function showStageSelect() {
  buildStageGrid();
  document.getElementById('stage-select-overlay').classList.add('visible');
}

function hideStageSelect() {
  document.getElementById('stage-select-overlay').classList.remove('visible');
}

// ── Button wiring ─────────────────────────────────────────────────────────────
document.getElementById('btn-stages').addEventListener('click', showStageSelect);
document.getElementById('stage-close-btn').addEventListener('click', hideStageSelect);
document.getElementById('stage-select-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('stage-select-overlay')) hideStageSelect();
});
// ESC key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hideStageSelect();
});
