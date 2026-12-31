let audioCtx = null;
let noiseBuffer = null;
let soundEnabled = true;

function getAudioCtx() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer) return noiseBuffer;
  const length = ctx.sampleRate * 0.5;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

window.playBurstSound = function () {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Deep cracker thump
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(110 + Math.random() * 50, now);
  osc.frequency.exponentialRampToValueAtTime(32, now + 0.18);

  oscGain.gain.setValueAtTime(0.32, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);

  // 2. Crisp burst + sizzle
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(900 + Math.random() * 900, now);
  filter.Q.value = 0.8;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.24, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.38);
};

function playCelebrationChime() {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + i * 0.085;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.48);
  });
}

// Top-right mute/unmute button
const soundControls = document.getElementById('topControls');
const soundBtn = document.createElement('button');
soundBtn.className = 'pill-btn';
soundBtn.id = 'soundBtn';
soundBtn.textContent = 'Sound: ON';
soundControls.appendChild(soundBtn);

soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? 'Sound: ON' : 'Sound: OFF';
  if (soundEnabled) {
    playCelebrationChime();
  }
});

// Celebrate button pe chime trigger karo
const celebrateBtn = document.getElementById('burstBtn');
if (celebrateBtn) {
  celebrateBtn.addEventListener('click', () => {
    playCelebrationChime();
  });
}
