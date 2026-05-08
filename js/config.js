const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');
let W, H, scaleX, scaleY;
const REF_W = 900, REF_H = 680;

const NEAR_RADIUS = 22;
const SNAP_RADIUS = 30;
const DEFAULT_HINT = 'click a star to begin · drag through stars · hold to see hints · right-click to undo';

function hslToRgbStr(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `${Math.round(f(0)*255)},${Math.round(f(8)*255)},${Math.round(f(4)*255)}`;
}

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
  scaleX = W / REF_W;
  scaleY = H / REF_H;
}
window.addEventListener('resize', resize);
resize();

const sx       = x    => x * scaleX;
const sy       = y    => y * scaleY;
const toRef    = (x,y) => ({ x: x / scaleX, y: y / scaleY });
const starById = id   => state.stars.find(s => s.id === id);

function nearStar(rx, ry, r = NEAR_RADIUS) {
  return state.stars.find(s => Math.hypot(s.x - rx, s.y - ry) < r);
}
function connExists(a, b) {
  return state.connections.some(c =>
    (c.startId===a && c.endId===b) || (c.startId===b && c.endId===a));
}
function ccw(A, B, C) {
  return (C.y - A.y) * (B.x - A.x) > (B.y - A.y) * (C.x - A.x);
}
function segmentsIntersect(A, B, C, D) {
  if (A.id===C.id || A.id===D.id || B.id===C.id || B.id===D.id) return false;
  return ccw(A,C,D) !== ccw(B,C,D) && ccw(A,B,C) !== ccw(A,B,D);
}
function wouldIntersect(A, B) {
  for (const c of state.connections) {
    const C = starById(c.startId), D = starById(c.endId);
    if (segmentsIntersect(A, B, C, D)) return true;
  }
  return false;
}
function ptSegDist(px, py, ax, ay, bx, by) {
  const dx=bx-ax, dy=by-ay, l2=dx*dx+dy*dy;
  if (l2===0) return Math.hypot(px-ax, py-ay);
  const t = Math.max(0, Math.min(1, ((px-ax)*dx+(py-ay)*dy)/l2));
  return Math.hypot(px-(ax+t*dx), py-(ay+t*dy));
}

// Snap preview: nearest star from current stroke position (any star, validated on release)
function getSnapTarget() {
  if (!state.dragStart || state.strokeCurrent === null) return null;
  if (state.dragStart.id !== state.strokeCurrent) return null;
  const ref = toRef(state.mouseX, state.mouseY);
  let best = null, bestDist = SNAP_RADIUS;
  for (const s of state.stars) {
    if (s.id === state.strokeCurrent) continue;
    const d = Math.hypot(s.x - ref.x, s.y - ref.y);
    if (d < bestDist) { bestDist = d; best = s; }
  }
  return best;
}
