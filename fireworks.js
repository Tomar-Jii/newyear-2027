const canvas = document.getElementById('fw');
const card = document.querySelector('.card');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.z = 24;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

window.fwColors = window.fwColors || ['#ffd166', '#ff6b6b', '#4ecdc4', '#a78bfa', '#38bdf8', '#f472b6'];

// Soft glowing spark texture (no external image needed)
function createSparkTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.3, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.2)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const sparkTex = createSparkTexture();

// 1. 3D Starfield
const starCount = 700;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 90;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 90;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.42,
  map: sparkTex,
  transparent: true,
  opacity: 0.75,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// 2. 3D Orbiting Glowing Rings (syncs with theme color)
const ringGroup = new THREE.Group();
const ringMat1 = new THREE.MeshBasicMaterial({
  color: 0xffd166,
  wireframe: true,
  transparent: true,
  opacity: 0.16
});
const ringMat2 = new THREE.MeshBasicMaterial({
  color: 0xff6b6b,
  wireframe: true,
  transparent: true,
  opacity: 0.13
});
const ring1 = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.25, 10, 48), ringMat1);
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.18, 8, 54), ringMat2);
ring1.rotation.x = Math.PI / 3;
ring2.rotation.y = Math.PI / 4;
ringGroup.add(ring1, ring2);
ringGroup.position.z = -8;
scene.add(ringGroup);

// Screen (x, y) -> 3D world point
function screenTo3D(x, y, targetZ = 0) {
  const ndcX = (x / window.innerWidth) * 2 - 1;
  const ndcY = -(y / window.innerHeight) * 2 + 1;
  const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
  const dir = vec.sub(camera.position).normalize();
  const dist = (targetZ - camera.position.z) / dir.z;
  return camera.position.clone().add(dir.multiplyScalar(dist));
}

// 3. 3D Spherical Fireworks
const activeBursts = [];

function burst(x, y, count = 80, playSound = false) {
  if (activeBursts.length > 14) return;
  if (playSound && typeof window.playBurstSound === 'function') {
    window.playBurstSound();
  }

  const palette = window.fwColors;
  const color = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
  const depthZ = (Math.random() - 0.5) * 10 - 2;
  const origin = screenTo3D(x, y, depthZ);

  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y;
    positions[i * 3 + 2] = origin.z;

    // Uniform 3D sphere burst
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const speed = 0.14 + Math.random() * 0.24;

    velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
    velocities[i * 3 + 2] = Math.cos(phi) * speed;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color,
    size: 0.75,
    map: sparkTex,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);
  activeBursts.push({ points, geo, mat, velocities, decay: 0.013 + Math.random() * 0.008 });
}
window.burst = burst;

function megaBurst(playSound = false) {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      burst(
        window.innerWidth * (0.15 + Math.random() * 0.7),
        window.innerHeight * (0.15 + Math.random() * 0.5),
        95,
        playSound
      );
    }, i * 150);
  }
}

// 4. Interactive 3D Parallax (Touch / Mouse)
let targetX = 0, targetY = 0;
document.addEventListener('pointermove', (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetY = (e.clientY / window.innerHeight - 0.5) * 2;
});

document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, input')) return;
  burst(e.clientX, e.clientY, 85, true);
});

const burstBtn = document.getElementById('burstBtn');
if (burstBtn) {
  burstBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    megaBurst(true);
  });
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

setInterval(() => {
  burst(
    window.innerWidth * (0.15 + Math.random() * 0.7),
    window.innerHeight * (0.15 + Math.random() * 0.5),
    70,
    false
  );
}, 1250);

megaBurst(false);

// Animation loop
const tmpCol1 = new THREE.Color();
const tmpCol2 = new THREE.Color();

function animate(time) {
  requestAnimationFrame(animate);
  const t = time * 0.001;

  // Smooth camera parallax + gentle float
  camera.position.x += (targetX * 3.5 + Math.sin(t * 0.4) * 0.8 - camera.position.x) * 0.05;
  camera.position.y += (-targetY * 2.5 + Math.cos(t * 0.3) * 0.5 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, -4);

  // Subtle 3D tilt on glass card
  if (card && t > 0.9) {
    card.style.transform = `perspective(900px) rotateY(${targetX * 6}deg) rotateX(${-targetY * 6}deg)`;
  }

  // Move starfield forward in 3D space
  const sp = starGeo.attributes.position.array;
  for (let i = 0; i < starCount; i++) {
    sp[i * 3 + 2] += 0.06;
    if (sp[i * 3 + 2] > 28) sp[i * 3 + 2] = -60;
  }
  starGeo.attributes.position.needsUpdate = true;

  // Rotate rings & match active theme color
  ring1.rotation.z += 0.004;
  ring1.rotation.y += 0.003;
  ring2.rotation.x -= 0.003;
  ring2.rotation.z -= 0.002;
  if (window.fwColors && window.fwColors.length >= 2) {
    tmpCol1.set(window.fwColors[0]);
    tmpCol2.set(window.fwColors[1]);
    ringMat1.color.lerp(tmpCol1, 0.05);
    ringMat2.color.lerp(tmpCol2, 0.05);
  }

  // Update 3D fireworks particles
  for (let i = activeBursts.length - 1; i >= 0; i--) {
    const b = activeBursts[i];
    const pos = b.geo.attributes.position.array;
    const vel = b.velocities;
    const len = pos.length / 3;

    for (let j = 0; j < len; j++) {
      const idx = j * 3;
      pos[idx] += vel[idx];
      pos[idx + 1] += vel[idx + 1];
      pos[idx + 2] += vel[idx + 2];

      vel[idx] *= 0.975;
      vel[idx + 1] = vel[idx + 1] * 0.975 - 0.0045;
      vel[idx + 2] *= 0.975;
    }
    b.geo.attributes.position.needsUpdate = true;
    b.mat.opacity -= b.decay;

    if (b.mat.opacity <= 0) {
      scene.remove(b.points);
      b.geo.dispose();
      b.mat.dispose();
      activeBursts.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}
animate(0);
