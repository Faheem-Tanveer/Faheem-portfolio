/* =========================================================
   FAHEEM MIR — PORTFOLIO  v3 · script.js
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. CUSTOM CURSOR ─────────────────────────────────────
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  (function animateCursor() {
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateCursor);
  })();

  // ── 2. FULL-PAGE STAR CANVAS ─────────────────────────────
  // Stars drift across the whole viewport (canvas is position:fixed).
  // Mouse attracts nearby stars. Shooting stars streak through every few seconds.
  const canvas = document.getElementById('bgCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H, stars = [];
  const STAR_COUNT = 140;
  const LINK_DIST  = 100;
  const MOUSE_DIST = 160;
  let mouse   = { x: -9999, y: -9999 };
  let shooters = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); buildStars(); });

  function buildStars() {
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r:  Math.random() * 1.3 + 0.35,
      a:  Math.random() * 0.7 + 0.15,
    }));
  }
  buildStars();

  // Mouse tracked globally (not just over canvas)
  document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function spawnShooter() {
    const angle = Math.random() * 0.4 + 0.1;
    const speed = Math.random() * 6 + 5;
    shooters.push({
      x: Math.random() * W * 0.7,
      y: Math.random() * H * 0.4,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: Math.random() * 120 + 60,
      life: 1,
    });
  }
  function scheduleShooter() {
    spawnShooter();
    setTimeout(scheduleShooter, Math.random() * 4000 + 3000);
  }
  setTimeout(scheduleShooter, 2000);

  function drawBg() {
    ctx.clearRect(0, 0, W, H);

    // Stars
    for (const s of stars) {
      const dx = mouse.x - s.x, dy = mouse.y - s.y;
      const d  = Math.hypot(dx, dy);
      if (d < MOUSE_DIST && d > 0) { s.vx += (dx / d) * 0.015; s.vy += (dy / d) * 0.015; }
      const spd = Math.hypot(s.vx, s.vy);
      if (spd > 1.0) { s.vx /= spd; s.vy /= spd; }
      s.x += s.vx; s.y += s.vy;
      if (s.x < 0) s.x = W; if (s.x > W) s.x = 0;
      if (s.y < 0) s.y = H; if (s.y > H) s.y = 0;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180,220,255,${s.a * 0.65})`;
      ctx.fill();
    }

    // Constellation lines
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const d = Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y);
        if (d < LINK_DIST) {
          ctx.beginPath();
          ctx.moveTo(stars[i].x, stars[i].y);
          ctx.lineTo(stars[j].x, stars[j].y);
          ctx.strokeStyle = `rgba(0,229,255,${(1 - d / LINK_DIST) * 0.12})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Shooting stars
    shooters = shooters.filter(s => s.life > 0);
    for (const s of shooters) {
      s.x += s.vx; s.y += s.vy;
      s.life -= 0.018;
      const mag = Math.hypot(s.vx, s.vy);
      const tx = s.x - (s.vx / mag) * s.len;
      const ty = s.y - (s.vy / mag) * s.len;
      const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
      g.addColorStop(0,   `rgba(0,229,255,${s.life * 0.9})`);
      g.addColorStop(0.3, `rgba(200,240,255,${s.life * 0.4})`);
      g.addColorStop(1,   'rgba(0,229,255,0)');
      ctx.beginPath();
      ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty);
      ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${s.life})`;
      ctx.fill();
    }

    requestAnimationFrame(drawBg);
  }
  drawBg();

  // ── 3. TYPING EFFECT ─────────────────────────────────────
  const taglines = [
    'CS student. Security nerd. Builder.',
    'I make distributed systems argue less.',
    'Curiosity-driven. Coffee-powered.',
    'From Kashmir to Kubernetes.',
    'Breaking things to understand them.',
    'Internship-ready · Summer 2026 🚀',
  ];
  const typedEl = document.getElementById('typedText');
  let tIdx = 0, cIdx = 0, deleting = false;

  function typeLoop() {
    const cur = taglines[tIdx];
    if (!deleting) {
      typedEl.textContent = cur.slice(0, ++cIdx);
      if (cIdx === cur.length) { deleting = true; setTimeout(typeLoop, 2200); return; }
    } else {
      typedEl.textContent = cur.slice(0, --cIdx);
      if (cIdx === 0) { deleting = false; tIdx = (tIdx + 1) % taglines.length; }
    }
    setTimeout(typeLoop, deleting ? 38 : 68);
  }
  setTimeout(typeLoop, 1400);

  // ── 4. SCROLL REVEAL ─────────────────────────────────────
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // ── 5. SKILL BAR FILL ────────────────────────────────────
  const barObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.width + '%';
        barObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.skill-fill').forEach(b => barObs.observe(b));

  // ── 6. CARD 3D TILT ──────────────────────────────────────
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top  - r.height / 2) / (r.height / 2)) * -5;
      const ry = ((e.clientX - r.left - r.width  / 2) / (r.width  / 2)) *  5;
      card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  // ── 7. NAVBAR SCROLL STATE ───────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // ── 8. MOBILE NAV ────────────────────────────────────────
  const burger   = document.getElementById('navBurger');
  const navLinks = document.querySelector('.nav-links');
  burger.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(l => l.addEventListener('click', () => navLinks.classList.remove('open')));

  // ── 9. THEME TOGGLE ──────────────────────────────────────
  const themeBtn  = document.getElementById('themeToggle');
  const themeIcon = themeBtn.querySelector('i');
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light');
    themeIcon.className = 'bx bx-sun';
  }
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    themeIcon.className = isLight ? 'bx bx-sun' : 'bx bx-moon';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });

  // ── 10. TERMINAL FUN FACTS ───────────────────────────────
  const facts = [
    '> I once fixed a RAFT election bug at 2am. Felt like solving a Rubik\'s cube blindfolded.',
    '> Kashmir has the best autumn in the world. This is not debatable.',
    '> I can explain Byzantine fault tolerance better than my own sleep schedule.',
    '> Docker containers feel like tiny parallel universes to me.',
    '> My ideal weekend: mountains + laptop + absolutely no meetings.',
    '> I read geopolitics briefings the way others read sports scores.',
    '> "Debugging" traces back to Grace Hopper finding an actual moth in a relay. Legends only.',
    '> Debugged a network stack while eating biryani. Both were equally rewarding.',
    '> Kubernetes YAML files are ancient scrolls — powerful, cryptic, and deeply unforgiving.',
    '> Best code review I ever got: "This works but it\'s held together by faith."',
    '> Good architecture is just common sense at scale.',
    '> Dal Lake at sunrise > any lo-fi playlist. Hard facts.',
  ];
  const factBtn = document.getElementById('factBtn');
  const termOut = document.getElementById('termOutput');
  let lastFact = -1;

  factBtn.addEventListener('click', () => {
    let idx;
    do { idx = Math.floor(Math.random() * facts.length); } while (idx === lastFact);
    lastFact = idx;
    termOut.textContent = '';
    let i = 0;
    (function typeChar() {
      if (i < facts[idx].length) { termOut.textContent += facts[idx][i++]; setTimeout(typeChar, 16); }
    })();
  });

  // ── 11. ACTIVE NAV HIGHLIGHT ON SCROLL ───────────────────
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        const a = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('section[id]').forEach(s => sectionObs.observe(s));

});

// ── 12. AVATAR SLIDESHOW ─────────────────────────────────
// Outside DOMContentLoaded so it runs after images can load
const avatars = document.querySelectorAll('.avatar-frame .avatar');
if (avatars.length > 0) {
  // First image already has .active from HTML
  let current = 0;
  setInterval(() => {
    avatars[current].classList.remove('active');
    current = (current + 1) % avatars.length;
    avatars[current].classList.add('active');
  }, 2500);
}
