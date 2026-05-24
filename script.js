/* ============================================================
   BIRTHDAY SURPRISE — script.js
   Cinematic · Romantic · Dark Pink Matrix Theme
   ============================================================ */

/* ── Romantic messages for popup cards ──────────────────────── */
const MESSAGES = [
  "Every moment with you feels like a dream I never want to wake from. 💖",
  "You make the world more beautiful just by being in it. ✨",
  "Wishing you a birthday as magical and rare as you truly are. 🌹",
  "Here's to you — the most extraordinary person I know. 🥂",
  "May this year bring you everything your heart quietly hopes for. 💫",
  "You deserve a love as endless as the stars. ❤️",
  "Happy Birthday — the world got so much brighter the day you arrived. 🌸",
  "Every photo here holds a piece of my favourite memories. Thank you for being you. 💝",
];

/* 8 source images — duplicated across the heart curve in buildGallery() */

/* ============================================================
   MATRIX RAIN
   ============================================================ */
(function initMatrix() {
  const canvas  = document.getElementById('matrixCanvas');
  const ctx     = canvas.getContext('2d');
  const CHARS   = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789♥✿❀';
  const FONT_SZ = 14;
  let cols, drops;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    cols  = Math.floor(canvas.width / FONT_SZ);
    drops = Array(cols).fill(1);
  }

  function draw() {
    /* semi-transparent black fade */
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = FONT_SZ + 'px monospace';

    drops.forEach((y, i) => {
      /* randomise between bright pink and deep red for depth */
      const bright = Math.random() > 0.93;
      ctx.fillStyle = bright
        ? '#ff9fc8'                       // bright lead char
        : `hsl(${330 + Math.random() * 30}, 100%, ${28 + Math.random() * 22}%)`;

      const char = CHARS[Math.floor(Math.random() * CHARS.length)];
      ctx.fillText(char, i * FONT_SZ, y * FONT_SZ);

      /* reset drop randomly to stagger columns */
      if (y * FONT_SZ > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    });
  }

  resize();
  window.addEventListener('resize', resize);
  setInterval(draw, 40); // ~25 fps – smooth but lightweight
})();

/* ============================================================
   SCREEN HELPERS
   ============================================================ */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);

  /* Gallery needs special layout so it scrolls normally */
  if (id === 'galleryScreen') {
    document.querySelectorAll('.screen').forEach(s => {
      s.style.position = 'fixed';
    });
    el.style.position = 'relative';
    el.style.inset = 'auto';
    el.style.width = '100%';
    el.style.minHeight = '100vh';
    window.scrollTo(0, 0);
  } else {
    el.style.position = 'fixed';
    el.style.inset = '0';
  }

  el.classList.add('active');
}

/* ============================================================
   START → COUNTDOWN
   ============================================================ */
function startExperience() {
  const name = document.getElementById('nameInput').value.trim();
  if (!name) {
    document.getElementById('nameInput').focus();
    document.getElementById('nameInput').style.borderColor = '#ff1a3c';
    setTimeout(() => document.getElementById('nameInput').style.borderColor = '#ff2d78', 600);
    return;
  }

  /* Attempt to play music on user gesture */
  const music = document.getElementById('bgMusic');
  music.volume = 0.45;
  music.play().catch(() => {}); // silently ignore autoplay block

  window._bdayName = name;
  showScreen('countdownScreen');
  runCountdown();
}

/* ============================================================
   COUNTDOWN 3 → 2 → 1
   ============================================================ */
function runCountdown() {
  const el = document.getElementById('countdownNumber');
  const sequence = [
    { n: '3', cls: 'count-3' },
    { n: '2', cls: 'count-2' },
    { n: '1', cls: 'count-1' },
  ];
  let i = 0;

  function next() {
    if (i >= sequence.length) {
      setTimeout(runBirthdayReveal, 200);
      return;
    }
    const { n, cls } = sequence[i];
    el.textContent = n;
    el.className   = 'countdown-number ' + cls;
    /* Re-trigger pop animation */
    el.style.animation = 'none';
    el.offsetHeight;                       // reflow
    el.style.animation = 'countPop 0.6s cubic-bezier(0.34,1.56,0.64,1) both';
    i++;
    setTimeout(next, 1000);
  }

  next();
}

/* ============================================================
   BIRTHDAY WORD REVEAL — one word at a time like countdown
   ============================================================ */
function runBirthdayReveal() {
  showScreen('birthdayScreen');

  /* Dim the matrix for this screen */
  document.getElementById('matrixCanvas').classList.add('dim');

  /* Reset all words */
  ['word1','word2','word3'].forEach(id => {
    const el = document.getElementById(id);
    el.classList.remove('active', 'show');
  });
  document.getElementById('personalMsg').classList.remove('show');
  document.getElementById('stickerWrap').classList.remove('show');

  const sequence = ['word1', 'word2', 'word3'];

  function showWord(idx) {
    if (idx > 0) {
      /* Hide previous word with a quick fade */
      const prev = document.getElementById(sequence[idx - 1]);
      prev.style.transition = 'opacity 0.3s ease';
      prev.style.opacity = '0';
      setTimeout(() => { prev.classList.remove('active'); prev.style.opacity = ''; prev.style.transition = ''; }, 300);
    }

    if (idx >= sequence.length) {
      /* All words done — show personal message + sticker */
      setTimeout(() => {
        const msg = document.getElementById('personalMsg');
        msg.textContent = `Happy Birthday ${window._bdayName} ❤️`;
        msg.classList.add('show');
      }, 200);

      setTimeout(() => {
        document.getElementById('stickerWrap').classList.add('show');
      }, 900);

      /* Transition to gallery */
      setTimeout(() => {
        document.getElementById('matrixCanvas').classList.remove('dim');
        buildGallery();
      }, 4200);
      return;
    }

    const el = document.getElementById(sequence[idx]);
    /* Re-trigger animation */
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = '';
    el.classList.add('active');

    setTimeout(() => showWord(idx + 1), 1100);
  }

  showWord(0);
}

/* ============================================================
   HEART GALLERY — true parametric heart, photos duplicated
   ============================================================ */
function buildGallery() {
  showScreen('galleryScreen');

  const container = document.getElementById('heartGallery');
  container.innerHTML = '';

  /* ── Parametric heart curve ─────────────────────────────────
     x(t) = 16 sin³(t)
     y(t) = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
     We sample N points around the curve and place photos there.
  ────────────────────────────────────────────────────────── */
  const TOTAL_PHOTOS = 24; // duplicates of 8 images across the curve
  const IMG_COUNT    = 8;
  const SIZE_PX      = 68; // photo diameter in px (will be overridden responsive)

  /* Container size (set in CSS as min(600px, 96vw)) */
  const containerW = container.offsetWidth  || Math.min(600, window.innerWidth * 0.96);
  const containerH = container.offsetHeight || containerW * 0.97;

  /* Heart curve scale + centering */
  const scaleX = containerW  / 36;   // 16 * 2.25 ≈ 36
  const scaleY = containerH  / 30;   // 13 * 2.3  ≈ 30
  const cx     = containerW  / 2;
  const cy     = containerH  / 2 + containerH * 0.05; // slight downward shift (heart is top-heavy)

  /* Responsive photo size */
  const photoSize = Math.max(52, Math.min(78, containerW / 9));

  /* Sample points along the heart */
  const points = [];
  for (let i = 0; i < TOTAL_PHOTOS; i++) {
    const t = (2 * Math.PI * i) / TOTAL_PHOTOS - Math.PI / 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    points.push({
      x: cx + hx * scaleX - photoSize / 2,
      y: cy + hy * scaleY - photoSize / 2,
    });
  }

  /* Build and place each photo */
  points.forEach((pos, idx) => {
    const imgIndex = (idx % IMG_COUNT) + 1;
    const img      = document.createElement('img');

    img.src       = `img${imgIndex}.jpg`;
    img.alt       = `Memory ${imgIndex}`;
    img.className = 'heart-photo';

    img.style.width  = photoSize + 'px';
    img.style.height = photoSize + 'px';
    img.style.left   = pos.x + 'px';
    img.style.top    = pos.y + 'px';

    /* Entrance: fly in from a random outward direction */
    const angle  = Math.random() * Math.PI * 2;
    const dist   = 120 + Math.random() * 160;
    const ix     = Math.cos(angle) * dist;
    const iy     = Math.sin(angle) * dist;
    const ir     = (Math.random() - 0.5) * 90;
    img.style.setProperty('--ix', ix + 'px');
    img.style.setProperty('--iy', iy + 'px');
    img.style.setProperty('--ir', ir + 'deg');

    /* Stagger the float phase so they don't all bob in sync */
    img.style.animationDelay = `${(idx * 0.18) % 3.8}s`;

    /* Click handler */
    img.addEventListener('click', (e) => {
      spawnHearts(e.clientX, e.clientY);
      openPopup(idx % IMG_COUNT);
    });

    container.appendChild(img);

    /* Staggered entrance — each photo flies into position */
    setTimeout(() => img.classList.add('show'), 80 + idx * 95);
  });
}

/* ============================================================
   FLOATING HEARTS EXPLOSION
   ============================================================ */
function spawnHearts(x, y) {
  const container = document.getElementById('heartsContainer');
  const EMOJIS    = ['❤️', '💖', '💗', '💓', '💕', '🌸', '✨'];
  const COUNT     = 18;

  for (let i = 0; i < COUNT; i++) {
    const h  = document.createElement('span');
    h.className   = 'floating-heart';
    h.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

    const angle = (Math.PI * 2 / COUNT) * i + (Math.random() - 0.5) * 0.6;
    const dist  = 80 + Math.random() * 120;
    const dx    = Math.cos(angle) * dist;
    const dy    = Math.sin(angle) * dist - 60; // bias upward

    h.style.left = (x - 12) + 'px';
    h.style.top  = (y - 12) + 'px';
    h.style.setProperty('--dx', dx + 'px');
    h.style.setProperty('--dy', dy + 'px');
    h.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
    h.style.animationDelay = (Math.random() * 0.2) + 's';
    h.style.fontSize       = (1 + Math.random() * 1.2) + 'rem';

    container.appendChild(h);
    setTimeout(() => h.remove(), 1800);
  }
}

/* ============================================================
   POPUP CARD
   ============================================================ */
let _popupTimer = null;

function openPopup(idx) {
  const overlay = document.getElementById('popup');
  document.getElementById('popupMsg').textContent = MESSAGES[idx % MESSAGES.length];
  overlay.classList.add('open');

  /* Auto-close after 5 seconds */
  clearTimeout(_popupTimer);
  _popupTimer = setTimeout(forceClosePopup, 5000);
}

function closePopup(e) {
  /* Only close if clicking the dark overlay, not the card itself */
  if (e.target === document.getElementById('popup')) {
    forceClosePopup();
  }
}

function forceClosePopup() {
  clearTimeout(_popupTimer);
  document.getElementById('popup').classList.remove('open');
}
