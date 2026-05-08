function loop(ts) {
  const snapStar = getSnapTarget();
  tickParticles();
  tickStuckCheck();
  tickFade();
  render(ts, snapStar);
  requestAnimationFrame(loop);
}

initBgStars();
loadLevel(Math.floor(Math.random() * LEVELS.length));
requestAnimationFrame(loop);
