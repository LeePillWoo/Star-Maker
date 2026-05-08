const AudioCtx = window.AudioContext || window.webkitAudioContext;
let _ac = null;

function getAC() {
  if (!_ac) _ac = new AudioCtx();
  if (_ac.state === 'suspended') _ac.resume();
  return _ac;
}

// C pentatonic scale (C4–E5)
const PENTA = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];

function _note(freq, type, dur, vol, delay = 0, freqEnd = null) {
  const ac = getAC();
  const t  = ac.currentTime + delay;
  const osc  = ac.createOscillator();
  const gain = ac.createGain();
  const filt = ac.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = 5000;
  osc.connect(filt); filt.connect(gain); gain.connect(ac.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.start(t); osc.stop(t + dur + 0.02);
}

// Star connected (musical pluck on pentatonic scale)
function playConnectSound(idx) {
  const freq = PENTA[idx % PENTA.length];
  _note(freq,      'sine',     0.55, 0.35);
  _note(freq * 2,  'sine',     0.3,  0.07);
}

// Intersection error (dissonant buzz)
function playErrorSound() {
  _note(148, 'sawtooth', 0.22, 0.10);
  _note(161, 'sawtooth', 0.22, 0.08);
}

// Drag started (subtle ascending tick)
function playDragStartSound() {
  _note(330, 'sine', 0.08, 0.12, 0, 520);
}

// Line removed (soft descending pop)
function playRemoveSound() {
  _note(400, 'triangle', 0.18, 0.18, 0, 180);
}

// Level complete (ascending arpeggio + sustained chord)
function playWinSound() {
  PENTA.slice(0, 6).forEach((f, i) => _note(f, 'sine', 0.7, 0.28, i * 0.11));
  [PENTA[0]*2, PENTA[2]*2, PENTA[4]*2].forEach(f => {
    _note(f,   'sine', 1.4, 0.22, 0.72);
    _note(f*2, 'sine', 1.0, 0.06, 0.72);
  });
}

// Mode toggle on/off
function playModeToggleSound(on) {
  _note(on ? 660 : 440, 'sine', 0.28, 0.18);
  if (on) _note(825, 'sine', 0.22, 0.10, 0.09);
}

// Beginner: wrong pair attempted
function playBeginnerWrongSound() {
  _note(220, 'square', 0.12, 0.08);
}

// Stuck: three gentle descending beeps
function playStuckSound() {
  _note(330, 'sine', 0.20, 0.13, 0.0, 290);
  _note(270, 'sine', 0.20, 0.11, 0.45, 240);
  _note(210, 'sine', 0.26, 0.09, 0.90, 180);
}
