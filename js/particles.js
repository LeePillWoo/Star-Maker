function initBgStars() {
  state.bgStars = Array.from({ length: 220 }, () => ({
    x: Math.random() * REF_W, y: Math.random() * REF_H,
    r: Math.random() * 1.1 + 0.15,
    base: Math.random() * 0.55 + 0.15,
    speed: Math.random() * 0.018 + 0.004,
    offset: Math.random() * Math.PI * 2,
  }));
}

function emitParticles(rx, ry, n = 2, color = '215,230,255') {
  for (let i = 0; i < n; i++) {
    const a  = Math.random() * Math.PI * 2;
    const sp = Math.random() * 0.7 + 0.15;
    state.particles.push({
      x: rx, y: ry,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      alpha: 0.75, r: Math.random() * 1.4 + 0.4, color,
    });
  }
}

function emitBurst(rx, ry, n = 14, color = '255,240,160') {
  for (let i = 0; i < n; i++) {
    const a  = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const sp = Math.random() * 2.2 + 0.6;
    state.particles.push({
      x: rx, y: ry,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      alpha: 1.0, r: Math.random() * 2.8 + 0.8, color,
    });
  }
}

function tickParticles() {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.97; p.vy *= 0.97;
    p.alpha -= 0.026;
    if (p.alpha <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.flashConns.length - 1; i >= 0; i--) {
    state.flashConns[i].alpha -= 0.040;
    if (state.flashConns[i].alpha <= 0) state.flashConns.splice(i, 1);
  }
  for (let i = state.connFlashes.length - 1; i >= 0; i--) {
    state.connFlashes[i].alpha -= 0.020;
    if (state.connFlashes[i].alpha <= 0) state.connFlashes.splice(i, 1);
  }
}
