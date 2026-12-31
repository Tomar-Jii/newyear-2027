const params = new URLSearchParams(window.location.search);
const toName = params.get('to');
const fromName = params.get('from');

if (toName) {
  document.getElementById('greeting').textContent = `Happy New Year, ${toName}!`;
}
if (fromName) {
  document.getElementById('sender').textContent = `— Best wishes from ${fromName}`;
}

const nameInput = document.getElementById('nameInput');
const waShareBtn = document.getElementById('waShareBtn');
const copyLinkBtn = document.getElementById('copyLinkBtn');

function buildShareLink() {
  const myName = nameInput.value.trim();
  const base = `${window.location.origin}${window.location.pathname}`;
  return myName ? `${base}?from=${encodeURIComponent(myName)}` : base;
}

nameInput.addEventListener('input', () => {
  const val = nameInput.value.trim();
  document.getElementById('sender').textContent = val
    ? `— Best wishes from ${val}`
    : (fromName ? `— Best wishes from ${fromName}` : '');
});

waShareBtn.addEventListener('click', () => {
  const myName = nameInput.value.trim();
  const link = buildShareLink();
  const text = myName
    ? `${myName} ne aapko ek special Happy New Year 2027 surprise bheja hai ✨👇\n${link}`
    : `Happy New Year 2027! ✨ Ek special surprise aapke liye 👇\n${link}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
});

copyLinkBtn.addEventListener('click', async () => {
  const link = buildShareLink();
  try {
    await navigator.clipboard.writeText(link);
    copyLinkBtn.textContent = 'Copied! ✓';
  } catch {
    prompt('Yeh link copy kar lo:', link);
  }
  setTimeout(() => { copyLinkBtn.textContent = 'Copy Link'; }, 1800);
});
