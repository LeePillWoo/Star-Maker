let time = 0;

// ── Background ──────────────────────────────────────────────────────────────
function drawBackground() {
  const g = ctx.createRadialGradient(W/2,H/2,0, W/2,H/2,Math.max(W,H)*0.82);
  g.addColorStop(0,'#08091a'); g.addColorStop(1,'#020208');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
}

function drawNebula() {
  const NEBULAE = [
    { bx:0.22, by:0.30, hue:210, r:0.32, speed:0.08 },
    { bx:0.75, by:0.65, hue:270, r:0.28, speed:0.11 },
    { bx:0.50, by:0.20, hue:185, r:0.25, speed:0.06 },
    { bx:0.35, by:0.72, hue:240, r:0.30, speed:0.09 },
  ];
  for (const n of NEBULAE) {
    const cx = (n.bx + Math.sin(time * n.speed + n.hue) * 0.04) * W;
    const cy = (n.by + Math.cos(time * n.speed * 1.3 + n.hue) * 0.04) * H;
    const r  = n.r * Math.max(W, H);
    const g  = ctx.createRadialGradient(cx,cy,0, cx,cy,r);
    g.addColorStop(0,   `hsla(${n.hue},60%,40%,0.042)`);
    g.addColorStop(0.5, `hsla(${n.hue},55%,35%,0.016)`);
    g.addColorStop(1,   `hsla(${n.hue},50%,30%,0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);
  }
}

function drawVignette() {
  const g = ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.32, W/2,H/2,Math.max(W,H)*0.75);
  g.addColorStop(0,'rgba(0,0,0,0)');
  g.addColorStop(1,'rgba(0,0,8,0.58)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);
}

function drawFadeOverlay() {
  if (state.fadeAlpha <= 0) return;
  ctx.fillStyle = `rgba(0,0,8,${state.fadeAlpha.toFixed(3)})`;
  ctx.fillRect(0,0,W,H);
}

function drawBgStars() {
  for (const s of state.bgStars) {
    const tw = Math.sin(time * s.speed * 60 + s.offset);
    const a  = Math.max(0.04, s.base + tw * 0.12);
    ctx.beginPath();
    ctx.arc(sx(s.x), sy(s.y), s.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    ctx.fill();
  }
}

// ── Electric Line ───────────────────────────────────────────────────────────
function drawElectricLine(A, B, idx) {
  const ax = sx(A.x), ay = sy(A.y);
  const bx = sx(B.x), by = sy(B.y);
  const dxR = B.x-A.x, dyR = B.y-A.y, lenR = Math.hypot(dxR,dyR);
  if (lenR < 0.5) return;
  const nxR = -dyR/lenR, nyR = dxR/lenR;
  const wobbleR = Math.sin(time * 3.1 + idx * 2.3) * 4;
  const cpx = sx((A.x+B.x)/2 + nxR * wobbleR);
  const cpy = sy((A.y+B.y)/2 + nyR * wobbleR);
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + idx * 1.7);
  const ls    = Math.min(scaleX, scaleY);

  // Outer plasma glow
  ctx.save();
  ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo(cpx,cpy,bx,by);
  ctx.strokeStyle = `rgba(60,140,255,${(0.06+0.04*pulse).toFixed(3)})`;
  ctx.lineWidth = 10 * ls; ctx.stroke(); ctx.restore();

  // Mid glow
  ctx.save();
  ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo(cpx,cpy,bx,by);
  ctx.strokeStyle = `rgba(120,190,255,${(0.24+0.10*pulse).toFixed(3)})`;
  ctx.shadowColor = 'rgba(100,175,255,0.45)'; ctx.shadowBlur = 10;
  ctx.lineWidth = 2.4 * ls; ctx.stroke(); ctx.restore();

  // Bright core
  ctx.save();
  ctx.beginPath(); ctx.moveTo(ax,ay); ctx.quadraticCurveTo(cpx,cpy,bx,by);
  ctx.strokeStyle = 'rgba(215,240,255,0.68)';
  ctx.shadowColor = 'rgba(170,225,255,0.72)'; ctx.shadowBlur = 6;
  ctx.lineWidth = 0.9 * ls; ctx.stroke(); ctx.restore();

  // Occasional arc spark
  if (Math.random() < 0.022) {
    const t = Math.random();
    const mt = 1-t;
    const qx = mt*mt*A.x + 2*mt*t*((A.x+B.x)/2 + nxR*wobbleR) + t*t*B.x;
    const qy = mt*mt*A.y + 2*mt*t*((A.y+B.y)/2 + nyR*wobbleR) + t*t*B.y;
    state.particles.push({ x:qx, y:qy,
      vx:nxR*(Math.random()-0.5)*0.9, vy:nyR*(Math.random()-0.5)*0.9,
      alpha:0.8, r:0.7, color:'190,232,255' });
  }
}

function drawConnections() {
  state.connections.forEach((c, i) => {
    const A = starById(c.startId), B = starById(c.endId);
    if (A && B) drawElectricLine(A, B, i);
  });
}

function drawConnFlashes() {
  for (const f of state.connFlashes) {
    const A = starById(f.startId), B = starById(f.endId);
    if (!A || !B) continue;
    const a = f.alpha;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(sx(A.x),sy(A.y)); ctx.lineTo(sx(B.x),sy(B.y));
    ctx.strokeStyle = `rgba(210,245,255,${a.toFixed(3)})`;
    ctx.shadowColor = `rgba(140,215,255,${a.toFixed(3)})`; ctx.shadowBlur = 26 * a;
    ctx.lineWidth = 4*a+0.5; ctx.stroke(); ctx.restore();
  }
}

function drawFlash() {
  for (const f of state.flashConns) {
    const A = starById(f.startId), B = starById(f.endId);
    if (!A || !B) continue;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(sx(A.x),sy(A.y)); ctx.lineTo(sx(B.x),sy(B.y));
    ctx.strokeStyle = `rgba(255,70,70,${f.alpha})`;
    ctx.shadowColor = 'rgba(255,40,40,0.9)'; ctx.shadowBlur = 16;
    ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }
}

function drawSnapIndicator(snapStar) {
  if (!snapStar) return;
  const px = sx(snapStar.x), py = sy(snapStar.y);
  const pulse = 0.5 + 0.5 * Math.sin(time * 9);
  ctx.save();
  ctx.beginPath(); ctx.arc(px, py, 15+5*pulse, 0, Math.PI*2);
  ctx.strokeStyle = `rgba(255,225,90,${0.65+0.35*pulse})`;
  ctx.shadowColor = 'rgba(255,205,50,0.9)'; ctx.shadowBlur = 16;
  ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
}

function drawDragLine(snapStar) {
  if (!state.dragStart) return;
  const isWrongStart = state.strokeCurrent !== null &&
    state.dragStart.id !== state.strokeCurrent;
  const endX = (snapStar && !isWrongStart) ? sx(snapStar.x) : state.mouseX;
  const endY = (snapStar && !isWrongStart) ? sy(snapStar.y) : state.mouseY;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sx(state.dragStart.x), sy(state.dragStart.y));
  ctx.lineTo(endX, endY);
  ctx.setLineDash([6,5]);
  if (isWrongStart) {
    ctx.strokeStyle = 'rgba(255,110,110,0.22)';
    ctx.shadowColor = 'rgba(255,80,80,0.12)';
  } else {
    ctx.strokeStyle = snapStar ? 'rgba(255,230,100,0.80)' : 'rgba(200,220,255,0.45)';
    ctx.shadowColor = snapStar ? 'rgba(255,210,50,0.6)' : 'rgba(180,215,255,0.28)';
  }
  ctx.shadowBlur = 8; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
}

// Highlight valid 한붓그리기 starting nodes before game begins
function drawValidStartIndicator() {
  if (state.strokeCurrent !== null) return;
  if (state.validStartNodes.length === 0) return;
  const ls = Math.min(scaleX, scaleY);
  const pulse = 0.5 + 0.5 * Math.sin(time * 3.2);
  for (const id of state.validStartNodes) {
    const star = starById(id);
    if (!star) continue;
    const px = sx(star.x), py = sy(star.y);
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, (13 + 5*pulse) * ls, 0, Math.PI*2);
    ctx.strokeStyle = `rgba(100,255,175,${(0.48 + 0.45*pulse).toFixed(3)})`;
    ctx.shadowColor = 'rgba(80,245,160,0.65)'; ctx.shadowBlur = 10;
    ctx.lineWidth = 1.5 * ls; ctx.stroke(); ctx.restore();
  }
}

function drawPenIndicator() {
  if (state.strokeCurrent === null) return;
  const star = starById(state.strokeCurrent);
  if (!star) return;
  const px = sx(star.x), py = sy(star.y);
  const stuck = isStuck();
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.5);
  ctx.save();
  ctx.beginPath(); ctx.arc(px, py, 14+4*pulse, 0, Math.PI*2);
  ctx.strokeStyle = stuck
    ? `rgba(255,90,90,${0.65+0.35*pulse})`
    : `rgba(255,215,80,${0.60+0.40*pulse})`;
  ctx.shadowColor = stuck ? 'rgba(255,50,50,0.75)' : 'rgba(255,195,50,0.80)';
  ctx.shadowBlur = 14; ctx.lineWidth = 2.0; ctx.stroke(); ctx.restore();
}

// ── Long-press attraction beams ──────────────────────────────────────────────
function drawAttractionBeams() {
  if (!state.dragStart || state.strokeCurrent === null) return;
  if (state.dragStart.id !== state.strokeCurrent) return;
  if (Date.now() - state.pressStart < 1200) return;

  const validTargets = state.stars.filter(s => {
    if (s.id === state.strokeCurrent) return false;
    const k = [state.strokeCurrent, s.id].sort().join('-');
    if (state.usedEdges.has(k)) return false;
    if (state.beginnerMode) {
      const [a,b] = state.targetConnections[state.beginnerStep] || [];
      return (state.strokeCurrent===a && s.id===b) || (state.strokeCurrent===b && s.id===a);
    }
    return state.targetConnections.some(([a,b]) =>
      (a===state.strokeCurrent && b===s.id) || (b===state.strokeCurrent && a===s.id)
    );
  });

  const from = starById(state.strokeCurrent);
  if (!from) return;
  for (const to of validTargets) _drawBeam(from, to);
}

function _drawBeam(from, to) {
  const fx = sx(from.x), fy = sy(from.y);
  const tx = sx(to.x), ty = sy(to.y);
  const ls = Math.min(scaleX, scaleY);

  // Soft flowing glow toward target
  const speed = 40*ls, dashLen = 7*ls, gapLen = 13*ls;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(fx,fy); ctx.lineTo(tx,ty);
  ctx.setLineDash([dashLen, gapLen]);
  ctx.lineDashOffset = -((time * speed) % (dashLen + gapLen));
  ctx.strokeStyle = 'rgba(255,215,70,0.42)';
  ctx.shadowColor = 'rgba(255,195,40,0.38)'; ctx.shadowBlur = 8;
  ctx.lineWidth = 1.4*ls; ctx.stroke(); ctx.restore();

  // Expanding ring at destination
  const ringT = (time * 1.6) % 1;
  ctx.save();
  ctx.beginPath(); ctx.arc(tx, ty, (6 + 17*ringT)*ls, 0, Math.PI*2);
  ctx.strokeStyle = `rgba(255,215,70,${((1-ringT)*0.70).toFixed(3)})`;
  ctx.shadowColor = 'rgba(255,195,40,0.55)'; ctx.shadowBlur = 9;
  ctx.lineWidth = 1.4*ls; ctx.stroke(); ctx.restore();
}

// ── Stars ────────────────────────────────────────────────────────────────────
function drawStars(snapStar) {
  const { beginnerMode, beginnerStep, targetConnections, showNumbers } = state;
  const nextPair = beginnerMode && beginnerStep < targetConnections.length
    ? targetConnections[beginnerStep] : null;
  const showNum = showNumbers || beginnerMode;
  const ls = Math.min(scaleX, scaleY);

  for (const s of state.stars) {
    const px = sx(s.x), py = sy(s.y);

    // Multi-frequency twinkle
    const t1 = Math.sin(time * 1.4  + s.id * 1.91);
    const t2 = Math.sin(time * 3.7  + s.id * 0.83);
    const t3 = Math.sin(time * 8.1  + s.id * 2.17);
    const tw = (t1*0.50 + t2*0.33 + t3*0.17 + 1) * 0.5;

    // Rare bright flare
    const fs = Math.sin(time * 0.59 + s.id * 3.14);
    const flare = fs > 0.92 ? Math.pow((fs-0.92)/0.08, 2) : 0;

    // Per-star shifting hue
    const hue = ((s.hue || 200) + time * (s.hueRate || 15)) % 360;
    const sat = Math.round(75 + tw * 18);

    const isDrag  = state.dragStart      && state.dragStart.id  === s.id;
    const isSnap  = snapStar             && snapStar.id         === s.id;
    const isNext  = nextPair && (nextPair[0]===s.id || nextPair[1]===s.id);
    const isVisit = state.visitedStars.has(s.id);
    const isCur   = state.strokeCurrent === s.id;

    // Outer nebula glow (colored per star)
    const nebulaR = (isNext ? 30 : isVisit ? 26 : 22) * ls;
    const nebulaA = (isNext ? 0.28 : isVisit ? 0.18 : 0.13) + tw*0.09 + flare*0.24;
    const g1 = ctx.createRadialGradient(px,py,0, px,py,nebulaR);
    g1.addColorStop(0, `hsla(${hue},${sat}%,72%,${nebulaA.toFixed(3)})`);
    g1.addColorStop(1, `hsla(${hue},${sat}%,72%,0)`);
    ctx.beginPath(); ctx.arc(px,py,nebulaR,0,Math.PI*2);
    ctx.fillStyle = g1; ctx.fill();

    // Inner corona
    const coronaR = (8 + tw*3)*ls;
    const g2 = ctx.createRadialGradient(px,py,0, px,py,coronaR);
    const coronaA = (0.18+tw*0.16).toFixed(3);
    g2.addColorStop(0, `hsla(${hue},60%,92%,${coronaA})`);
    g2.addColorStop(1, `hsla(${hue},60%,92%,0)`);
    ctx.beginPath(); ctx.arc(px,py,coronaR,0,Math.PI*2);
    ctx.fillStyle = g2; ctx.fill();

    // Core dot (stays near-white, just a tint)
    const coreR = (isDrag||isSnap ? 5 : isCur ? 4.5 : isNext ? 4.2 : 3.4)*ls;
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, coreR + flare*2*ls, 0, Math.PI*2);
    ctx.fillStyle = isNext
      ? `rgba(255,238,150,${(0.9+tw*0.1).toFixed(3)})`
      : `hsla(${hue},28%,97%,${(0.85+tw*0.12+flare*0.03).toFixed(3)})`;
    ctx.shadowColor = `hsla(${hue},85%,90%,0.95)`;
    ctx.shadowBlur = (isDrag ? 14 : isCur ? 12 : isNext ? 11 : 8)*ls + flare*22*ls;
    ctx.fill(); ctx.restore();

    // 8-point sparkle rays (colored)
    const rayLen = (3 + tw*9 + flare*20)*ls;
    if (rayLen > 1.5) {
      const rA = (0.22 + tw*0.50 + flare*0.28).toFixed(3);
      const r2 = 2.2*ls, dL = rayLen*0.55, dS = 1.6*ls;
      ctx.save();
      ctx.strokeStyle = `hsla(${hue},80%,92%,${rA})`;
      ctx.shadowColor  = `hsla(${hue},75%,85%,0.72)`;
      ctx.shadowBlur = 5; ctx.lineWidth = (0.7+flare*0.4)*ls;
      ctx.beginPath();
      ctx.moveTo(px,    py-r2); ctx.lineTo(px,    py-rayLen);
      ctx.moveTo(px,    py+r2); ctx.lineTo(px,    py+rayLen);
      ctx.moveTo(px-r2, py);    ctx.lineTo(px-rayLen, py);
      ctx.moveTo(px+r2, py);    ctx.lineTo(px+rayLen, py);
      ctx.moveTo(px+dS,py-dS); ctx.lineTo(px+dL,py-dL);
      ctx.moveTo(px-dS,py-dS); ctx.lineTo(px-dL,py-dL);
      ctx.moveTo(px+dS,py+dS); ctx.lineTo(px+dL,py+dL);
      ctx.moveTo(px-dS,py+dS); ctx.lineTo(px-dL,py+dL);
      ctx.stroke(); ctx.restore();
    }

    // Drag ring
    if (isDrag) {
      ctx.save();
      ctx.beginPath(); ctx.arc(px, py, 10*ls, 0, Math.PI*2);
      ctx.strokeStyle = `hsla(${hue},70%,88%,0.75)`;
      ctx.lineWidth = 1.4*ls;
      ctx.shadowColor = `hsla(${hue},80%,80%,0.5)`; ctx.shadowBlur = 6;
      ctx.stroke(); ctx.restore();
    }

    // Number label
    if (showNum) {
      ctx.save();
      ctx.font = `bold ${Math.round(9*ls+3)}px monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = isNext ? 'rgba(255,230,120,0.95)' : 'rgba(185,218,255,0.78)';
      ctx.shadowColor = isNext ? 'rgba(255,205,60,0.8)' : 'rgba(100,165,255,0.5)';
      ctx.shadowBlur = 5;
      ctx.fillText(s.id, px, py - 18*ls);
      ctx.restore();
    }
  }
}

function drawParticles() {
  for (const p of state.particles) {
    ctx.beginPath();
    ctx.arc(sx(p.x), sy(p.y), p.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(${p.color},${p.alpha.toFixed(3)})`;
    ctx.fill();
  }
}

// ── Main render ──────────────────────────────────────────────────────────────
function render(ts, snapStar) {
  time = ts / 1000;
  ctx.clearRect(0,0,W,H);
  drawBackground();
  drawNebula();
  drawBgStars();
  drawConnections();
  drawConnFlashes();
  drawFlash();
  drawVignette();
  drawValidStartIndicator();
  drawPenIndicator();
  drawAttractionBeams();
  drawSnapIndicator(snapStar);
  drawDragLine(snapStar);
  drawStars(snapStar);

  // Ambient sparkle particles
  if (Math.random() < 0.18) {
    state.particles.push({
      x: Math.random() * REF_W, y: Math.random() * REF_H,
      vx: (Math.random()-0.5)*0.06, vy: (Math.random()-0.5)*0.06,
      alpha: 0.18 + Math.random()*0.28, r: 0.25 + Math.random()*0.45,
      color: '210,228,255',
    });
  }

  drawParticles();
  drawFadeOverlay();
}
