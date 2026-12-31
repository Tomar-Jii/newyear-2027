const themes = [
  {
    name: 'Gold',
    vars: {
      '--bg-1': '#0b1026',
      '--bg-2': '#03040a',
      '--accent-1': '#ffd166',
      '--accent-2': '#ff6b6b',
      '--btn-text': '#111111',
      '--glow': 'rgba(255, 209, 102, 0.35)'
    },
    fw: ['#ffd166', '#ff6b6b', '#4ecdc4', '#a78bfa', '#38bdf8', '#f472b6']
  },
  {
    name: 'Neon',
    vars: {
      '--bg-1': '#0c122e',
      '--bg-2': '#02030a',
      '--accent-1': '#00f5d4',
      '--accent-2': '#9b5de5',
      '--btn-text': '#061018',
      '--glow': 'rgba(0, 245, 212, 0.38)'
    },
    fw: ['#00f5d4', '#00bbf9', '#9b5de5', '#f15bb5', '#fee440']
  },
  {
    name: 'Emerald',
    vars: {
      '--bg-1': '#07241e',
      '--bg-2': '#020b09',
      '--accent-1': '#34d399',
      '--accent-2': '#fbbf24',
      '--btn-text': '#061a14',
      '--glow': 'rgba(52, 211, 153, 0.35)'
    },
    fw: ['#34d399', '#10b981', '#fbbf24', '#a7f3d0', '#fef08a']
  },
  {
    name: 'Rose',
    vars: {
      '--bg-1': '#260816',
      '--bg-2': '#090206',
      '--accent-1': '#fb7185',
      '--accent-2': '#f59e0b',
      '--btn-text': '#1a060d',
      '--glow': 'rgba(251, 113, 133, 0.38)'
    },
    fw: ['#fb7185', '#f43f5e', '#f59e0b', '#fda4af', '#fde047']
  }
];

const shayaris = [
  "Purane saal ki thakan chhodo, nayi udaan bharo,\n2027 me har sapna sach ho, bas dil se aagaaz karo.",
  "Na gham rahe pichhle saal ka, na kal ki koi fikar,\nNaya saal laaye sukoon, khushiyan aur kaamyabi ka safar.",
  "Saal badla hai, par yaari aur jazba wahi rahe,\nHar mod pe saath khushiyon ka aur chehre pe hansi rahe.",
  "Nayi subah, naye iraade aur hausla buland rahe,\n2027 aapki zindagi ka sabse yaadgaar saal bane.",
  "Har din ek nayi umeed aur har shaam sukoon laye,\nNaye saal me aap jo chahein, wo sab haasil ho jaye."
];

let themeIdx = 0;
let shayariIdx = 0;

const root = document.documentElement;
const wishText = document.getElementById('wishText');
const topControls = document.getElementById('topControls');
const shayariControls = document.getElementById('shayariControls');

const themeBtn = document.createElement('button');
themeBtn.className = 'pill-btn';
themeBtn.id = 'themeBtn';
topControls.appendChild(themeBtn);

const shayariBtn = document.createElement('button');
shayariBtn.className = 'pill-btn';
shayariBtn.textContent = 'Next Shayari ↻';
shayariBtn.style.marginBottom = '1.15rem';
shayariControls.appendChild(shayariBtn);

function applyTheme(idx) {
  const t = themes[idx];
  Object.entries(t.vars).forEach(([key, val]) => {
    root.style.setProperty(key, val);
  });
  window.fwColors = t.fw;
  themeBtn.textContent = `Theme: ${t.name}`;
}

function applyShayari(idx) {
  wishText.style.transition = 'opacity 0.2s ease';
  wishText.style.opacity = '0';
  setTimeout(() => {
    wishText.textContent = shayaris[idx];
    wishText.style.opacity = '1';
  }, 180);
}

themeBtn.addEventListener('click', () => {
  themeIdx = (themeIdx + 1) % themes.length;
  applyTheme(themeIdx);
  if (typeof burst === 'function') {
    burst(window.innerWidth * 0.5, window.innerHeight * 0.25, 45, true);
  }
});

shayariBtn.addEventListener('click', () => {
  shayariIdx = (shayariIdx + 1) % shayaris.length;
  applyShayari(shayariIdx);
});

applyTheme(0);
wishText.textContent = shayaris[0];
