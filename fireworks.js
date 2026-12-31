const canvas = document.getElementById('fw');
const ctx = canvas.getContext('2d');
let w, h;

const resize = () => {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
};
window.addEventListener('resize', resize);
resize();

const particles = [];
window.fwColors = ['#ffd166', '#ff6b6b', '#4ecdc4', '#a78bfa', '#38bdf8', '#f472b6'];

function burst(x, y, count = 48, playSound = false) {
  const palette = window.fwColors;
  const color = palette[Math.floor(Math.random() * palette.length)];
  if (playSound && typeof window.playBurstSound === 'function') {
    window.playBurstSound();
  }
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 5 + 2;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.015 + 0.012,
      size: Math.random() * 2.5 + 1.2,
      color
    });
  }
}

function megaBurst(playSound = false) {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      burst(w * (0.15 + Math.random() * 0.7), h * (0.15 + Math.random() * 0.45), 60, playSound);
    }, i * 140);
  }
}

document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, input')) return;
  burst(e.clientX, e.clientY, 50, true);
});

document.getElementById('burstBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  megaBurst(true);
});

setInterval(() => {
  burst(w * (0.15 + Math.random() * 0.7), h * (0.15 + Math.random() * 0.45), 40, false);
}, 1150);

megaBurst(false);

function animate() {
  ctx.fillStyle = 'rgba(5, 8, 22, 0.2)';
  ctx.fillRect(0, 0, w, h);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}
animate();
