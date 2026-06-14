// ============================================================
// 👽 EXTRATERRESTRES — The Script
// ============================================================

(function() {
  'use strict';

  // ─── STARFIELD ───
  const canvas = document.getElementById('starsCanvas');
  const ctx = canvas.getContext('2d');
  let stars = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initStars();
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2.5 + 0.5,
        speed: Math.random() * 0.5 + 0.1,
        opacity: Math.random() * 0.8 + 0.2,
        twinkle: Math.random() * 0.05
      });
    }
  }

  function drawStars() {
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(s => {
      s.twinkle += 0.02;
      const alpha = s.opacity * (0.5 + 0.5 * Math.sin(s.twinkle));
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();

      // Move stars slowly
      s.y += s.speed;
      if (s.y > canvas.height) {
        s.y = 0;
        s.x = Math.random() * canvas.width;
      }
    });

    requestAnimationFrame(drawStars);
  }

  resize();
  window.addEventListener('resize', resize);
  drawStars();

  // ─── HEX TO RGB ───
  function hexToRgb(hex) {
    const s = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(hex);
    if (s) hex = '#' + s[1]+s[1] + s[2]+s[2] + s[3]+s[3];
    const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return r ? `${parseInt(r[1],16)},${parseInt(r[2],16)},${parseInt(r[3],16)}` : '0,255,136';
  }

  // ─── NAVBAR ───
  const navbar = document.getElementById('navbar');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const cur = window.scrollY;
    navbar.classList.toggle('hidden', cur > lastY && cur > 100);
    lastY = cur;
  });

  // ─── FILTERS ───
  const filterBtns = document.querySelectorAll('.filter-btn');
  let activeFilter = 'all';

  // Country-based filter mapping
  const countryMap = {
    usa: ['🇺🇸'],
    europe: ['🇧🇪', '🇬🇧', '🇪🇸', '🇫🇷', '🇷🇺', '🇨🇭'],
    latam: ['🇧🇷', '🇨🇱', '🇵🇪'],
    other: ['🇿🇼', '🇮🇷', '🇯🇵', '🇦🇺', '🇮🇳', '🇨🇳', '🇨🇦']
  };

  function getCountryGroup(flag) {
    for (const [group, flags] of Object.entries(countryMap)) {
      if (flags.some(f => flag.includes(f))) return group;
    }
    return 'other';
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderGrid();
    });
  });

  // ─── RENDER GRID ───
  const grid = document.getElementById('storiesGrid');

  function renderGrid() {
    const filtered = activeFilter === 'all'
      ? ufoStories
      : ufoStories.filter(s => {
          const group = getCountryGroup(s.location);
          return group === activeFilter;
        });

    grid.innerHTML = '';
    filtered.forEach((story, idx) => {
      const card = document.createElement('div');
      card.className = 'story-card';
      card.style.setProperty('--card-color', story.color);
      card.style.setProperty('--card-rgb', hexToRgb(story.color));
      card.dataset.idx = ufoStories.indexOf(story);

      card.innerHTML = `
        <div class="card-top">
          <span class="card-icon">${story.image}</span>
        </div>
        <div class="card-title">${story.title}</div>
        <div class="card-sub" style="color:${story.color}">${story.subtitle}</div>
        <div class="card-meta">${story.year} · ${story.location}</div>
        <div class="card-short">${story.short}</div>
        <div class="card-cred">${story.credibility}</div>
        <span class="card-number">#${('0' + story.id).slice(-2)}</span>
      `;

      card.addEventListener('click', () => openModal(ufoStories.indexOf(story)));
      grid.appendChild(card);
    });

    observeCards();
  }

  // ─── OBSERVER ───
  let observer;
  function observeCards() {
    if (observer) observer.disconnect();
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 60);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.story-card:not(.visible)').forEach(c => observer.observe(c));
  }

  // ─── MODAL ───
  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');

  function openModal(index) {
    const s = ufoStories[index];
    document.getElementById('modalIcon').textContent = s.image;
    document.getElementById('modalTitle').textContent = s.title;
    document.getElementById('modalSubtitle').textContent = s.subtitle;
    document.getElementById('modalYear').textContent = s.year;
    document.getElementById('modalLocation').textContent = s.location;
    document.getElementById('modalEvidence').textContent = s.evidence;
    document.getElementById('modalWitness').textContent = s.witness;
    document.getElementById('modalCred').textContent = s.credibility;

    // Typewriter
    const storyEl = document.getElementById('modalStory');
    storyEl.textContent = '';
    let i = 0;
    const text = s.full;
    function type() {
      if (i < text.length) {
        storyEl.textContent += text[i];
        i++;
        setTimeout(type, 2 + Math.random() * 4);
      }
    }

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    setTimeout(type, 250);
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ─── EASTER EGG ───
  const dot = document.getElementById('easterDot');
  let clicks = 0;
  dot.addEventListener('click', () => {
    clicks++;
    if (clicks >= 5) {
      clicks = 0;
      console.log('%c👽 EXTRATERRESTRES', 'font-size:28px; color:#00ff88; font-weight:bold; font-family:Orbitron');
      console.log('%cLa verdad está ahí fuera...', 'color:#4488ff; font-size:16px;');
      console.log('%c            ▄▄▄▄▄▄▄', 'color:#00ff88; font-size:12px');
      console.log('%c         ▄▀▀▀▀▀▀▀▀▀▀▀▀▄', 'color:#00ff88; font-size:12px');
      console.log('%c       ▄▀           ▀▄', 'color:#00ff88; font-size:12px');
      console.log('%c      █   ▄     ▄   █', 'color:#4488ff; font-size:12px');
      console.log('%c      █     ▀▀▀     █', 'color:#4488ff; font-size:12px');
      console.log('%c      ▀▄   ▀▀▀   ▄▀', 'color:#00ff88; font-size:12px');
      console.log('%c        ▀▄▄▄▄▄▄▄▀', 'color:#00ff88; font-size:12px');
      console.log('%c          ███████', 'color:#8833ff; font-size:10px');

      // Flash effect
      const flash = document.createElement('div');
      flash.style.cssText = 'position:fixed;inset:0;background:radial-gradient(circle,rgba(0,255,136,0.15),transparent);z-index:9999;pointer-events:none';
      flash.innerHTML = '<style>@keyframes f{0%{opacity:1}100%{opacity:0}}div{animation:f 2s ease forwards}</style>';
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 2000);
    }
  });

  // ─── KONAMI ───
  let konami = [];
  const kSeq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  document.addEventListener('keydown', (e) => {
    konami.push(e.key);
    if (konami.length > kSeq.length) konami.shift();
    if (konami.join(',') === kSeq.join(',')) {
      konami = [];
      document.body.style.filter = 'invert(1) hue-rotate(180deg)';
      document.body.style.transition = 'filter 0.5s';
      setTimeout(() => { document.body.style.filter = ''; }, 3000);
      console.log('%c🎮 X-FILES MODE ACTIVATED', 'color:#00ff88; font-size:14px');
    }
  });

  // ─── NAV BADGE ───
  document.getElementById('navBadge').textContent = `${ufoStories.length} CASOS`;

  // ─── CONSOLE ───
  console.log('%c👽 NO ESTAMOS SOLOS', 'font-size:22px; color:#00ff88; font-weight:bold; font-family:Orbitron');
  console.log('%c30 casos ovni documentados. Juzga tú mismo.', 'color:#999; font-size:13px');

  // ─── INIT ───
  renderGrid();
})();
