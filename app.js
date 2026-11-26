/**
 * CONSTANT DANCE - Website
 * Dynamic Orb Physics, Cosmic Canvas, Magical Cursor, Autonomous Dancing Unicorn & Sound Synth
 */

document.addEventListener('DOMContentLoaded', () => {

  // Current language, 'en' or 'fr' (see section 7)
  let currentLang = 'en';

  // =========================================================================
  // 1. WEB AUDIO API - CELESTIAL SOUND SYNTHESIZER (ZERO ASSETS NEEDED)
  // =========================================================================
  let audioCtx = null;
  let soundEnabled = true;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // Play a soft crystalline chime for orbs / interactions
  function playChime(freq = 587.33, type = 'sine', duration = 0.6) {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      // Soft exponential decay
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  // Play a celestial chord when entering a realm
  function playChord() {
    if (!soundEnabled) return;
    const notes = [440, 554.37, 659.25, 880]; // A major celestial harmony
    notes.forEach((freq, i) => {
      setTimeout(() => playChime(freq, 'sine', 0.9), i * 70);
    });
  }

  // Sound Toggle Button
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIndicator = document.getElementById('soundIndicator');
  if (soundToggleBtn && soundIndicator) {
    soundToggleBtn.addEventListener('click', () => {
      initAudio();
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        soundIndicator.classList.remove('off');
        soundToggleBtn.classList.add('active');
        playChime(659.25, 'triangle', 0.4);
      } else {
        soundIndicator.classList.add('off');
        soundToggleBtn.classList.remove('active');
      }
    });
  }

  // First interaction initializes audio context
  window.addEventListener('click', () => initAudio(), { once: true });


  // =========================================================================
  // 2. MAGICAL CANVAS PARTICLES & STARDUST TRAIL SYSTEM
  // =========================================================================
  const canvas = document.getElementById('magicCanvas');
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Ambient Dust Particles
  const ambientParticles = [];
  const maxAmbient = 45;
  for (let i = 0; i < maxAmbient; i++) {
    ambientParticles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 0.8,
      alpha: Math.random() * 0.5 + 0.2,
      pulseSpeed: Math.random() * 0.02 + 0.005,
      hue: Math.random() > 0.5 ? 45 : 340 // gold or rose
    });
  }

  // Dynamic Stardust / Spark Particles (From cursor & clicks)
  const stardust = [];

  function addStardust(x, y, count = 2, isClick = false) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = isClick ? Math.random() * 5 + 2 : Math.random() * 1.5 + 0.5;
      const hue = isClick ? (Math.random() * 60 + 330) % 360 : (Math.random() > 0.5 ? 45 : 345);
      stardust.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isClick ? 1 : 0.2),
        size: isClick ? Math.random() * 4 + 2 : Math.random() * 2.5 + 1,
        life: 1,
        decay: isClick ? Math.random() * 0.02 + 0.015 : Math.random() * 0.035 + 0.02,
        hue: hue,
        isSpark: Math.random() > 0.4
      });
    }
  }

  // Animation Loop for Magic Canvas
  function renderCanvas() {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw & update ambient cosmic dust
    ambientParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha += Math.sin(Date.now() * p.pulseSpeed) * 0.005;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${Math.max(0.1, Math.min(0.8, p.alpha))})`;
      ctx.shadowBlur = p.size * 5;
      ctx.shadowColor = `hsla(${p.hue}, 90%, 60%, 0.6)`;
      ctx.fill();
      ctx.restore();
    });

    // 2. Draw & update stardust particles
    for (let i = stardust.length - 1; i >= 0; i--) {
      const s = stardust[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.03; // subtle gravity
      s.life -= s.decay;

      if (s.life <= 0) {
        stardust.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.beginPath();
      if (s.isSpark) {
        // Draw little star sparkle
        const r = s.size * s.life;
        ctx.moveTo(s.x, s.y - r);
        ctx.lineTo(s.x + r * 0.3, s.y - r * 0.3);
        ctx.lineTo(s.x + r, s.y);
        ctx.lineTo(s.x + r * 0.3, s.y + r * 0.3);
        ctx.lineTo(s.x, s.y + r);
        ctx.lineTo(s.x - r * 0.3, s.y + r * 0.3);
        ctx.lineTo(s.x - r, s.y);
        ctx.lineTo(s.x - r * 0.3, s.y - r * 0.3);
        ctx.closePath();
      } else {
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
      }
      ctx.fillStyle = `hsla(${s.hue}, 95%, 70%, ${s.life})`;
      ctx.shadowBlur = s.size * 6;
      ctx.shadowColor = `hsla(${s.hue}, 95%, 60%, ${s.life})`;
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(renderCanvas);
  }
  requestAnimationFrame(renderCanvas);


  // =========================================================================
  // 3. MAGICAL CURSOR TRACKING & INERTIA
  // =========================================================================
  const cursorCore = document.getElementById('cursorCore');
  const cursorAura = document.getElementById('cursorAura');

  let mouseX = width / 2;
  let mouseY = height / 2;
  let auraX = mouseX;
  let auraY = mouseY;
  let isMouseActive = false;

  window.addEventListener('mousemove', (e) => {
    isMouseActive = true;
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (cursorCore) {
      cursorCore.style.left = `${mouseX}px`;
      cursorCore.style.top = `${mouseY}px`;
    }

    // Add trailing stardust
    addStardust(mouseX, mouseY, 2, false);
  });

  // Aura follows mouse with smooth interpolation
  function updateCursorAura() {
    auraX += (mouseX - auraX) * 0.18;
    auraY += (mouseY - auraY) * 0.18;

    if (cursorAura) {
      cursorAura.style.left = `${auraX}px`;
      cursorAura.style.top = `${auraY}px`;
    }

    requestAnimationFrame(updateCursorAura);
  }
  requestAnimationFrame(updateCursorAura);

  // Click burst everywhere
  window.addEventListener('click', (e) => {
    addStardust(e.clientX, e.clientY, 16, true);
  });

  // Cursor hover state detection
  const hoverSelectors = 'button, a, .floating-orb, input, select, textarea, .open-dossier, .dock-pill';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSelectors)) {
      document.body.classList.add('cursor-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSelectors)) {
      document.body.classList.remove('cursor-hover');
    }
  });


  // =========================================================================
  // 4. FLOATING BUBBLES (ORBS) PHYSICS & INTERACTION ENGINE
  // =========================================================================
  const orbs = document.querySelectorAll('.floating-orb');
  const orbObjects = [];

  orbs.forEach((el, index) => {
    const basePctX = parseFloat(el.style.getPropertyValue('--base-x')) || 50;
    const basePctY = parseFloat(el.style.getPropertyValue('--base-y')) || 50;
    const hue = parseFloat(el.style.getPropertyValue('--hue')) || 45;

    orbObjects.push({
      el: el,
      basePctX: basePctX,
      basePctY: basePctY,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      offsetPhase: index * 1.15,
      floatSpeed: 0.0018 + (index % 3) * 0.0005,
      hue: hue
    });

    // Sound chime on orb hover
    el.addEventListener('mouseenter', () => {
      const frequencies = [440, 493.88, 554.37, 587.33, 659.25, 739.99, 880];
      playChime(frequencies[index % frequencies.length], 'sine', 0.5);
    });
  });

  // Physics animation loop for orbs
  function updateOrbs() {
    const time = Date.now();

    orbObjects.forEach((orb) => {
      // Calculate target base pixel position
      const targetBaseX = (orb.basePctX / 100) * width;
      const targetBaseY = (orb.basePctY / 100) * height;

      // Natural organic floating bobbing
      const floatX = Math.cos(time * orb.floatSpeed + orb.offsetPhase) * 22;
      const floatY = Math.sin(time * (orb.floatSpeed * 1.2) + orb.offsetPhase) * 25;

      let targetX = targetBaseX + floatX;
      let targetY = targetBaseY + floatY;

      // Cursor magnetic repulsion / cushion when mouse is active
      if (isMouseActive) {
        const dx = targetX - mouseX;
        const dy = targetY - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const repelRadius = 180;

        if (dist < repelRadius && dist > 0) {
          const force = (1 - dist / repelRadius) * 45;
          targetX += (dx / dist) * force;
          targetY += (dy / dist) * force;
        }
      }

      // Smooth lerp to destination
      orb.x += (targetX - orb.x) * 0.08;
      orb.y += (targetY - orb.y) * 0.08;

      orb.el.style.left = `${orb.x}px`;
      orb.el.style.top = `${orb.y}px`;
    });

    requestAnimationFrame(updateOrbs);
  }
  requestAnimationFrame(updateOrbs);

  // Center Orbs Button
  const resetOrbsBtn = document.getElementById('resetOrbsBtn');
  if (resetOrbsBtn) {
    resetOrbsBtn.addEventListener('click', () => {
      playChime(784, 'triangle', 0.4);
      orbObjects.forEach((orb) => {
        orb.x = width / 2;
        orb.y = height / 2;
      });
    });
  }


  // =========================================================================
  // 5. TINY DANCING UNICORN COMPANION (NON-BLOCKING, PASSIVE DANCE AGENT)
  // =========================================================================
  const unicorn = document.getElementById('unicornCompanion');
  const unicornTooltip = document.getElementById('unicornTooltip');
  const unicornSpeedBtn = document.getElementById('unicornSpeedBtn');

  let uX = width * 0.15;
  let uY = height * 0.65;
  let targetUX = uX;
  let targetUY = uY;
  let uSpeed = 0.025;
  let isPirouetting = false;

  const danceQuotes = {
    en: [
      "Movement is silence speaking ~ ✨",
      "Pas de bourrée! 🩰",
      "Gravity is optional! 🦄",
      "Arabesque perfection ~ 💫",
      "Dancing through the cosmos! 🌟",
      "Spin, leap, release! ✨"
    ],
    fr: [
      "Le mouvement, c'est le silence qui parle ~ ✨",
      "Pas de bourrée ! 🩰",
      "La gravité est facultative ! 🦄",
      "Arabesque parfaite ~ 💫",
      "Danse à travers le cosmos ! 🌟",
      "Tourne, saute, relâche ! ✨"
    ]
  };

  function pickNewUnicornDestination() {
    // Wander to a new point on screen (avoiding direct center)
    const margin = 80;
    targetUX = Math.random() * (width - margin * 2) + margin;
    targetUY = Math.random() * (height - margin * 2) + margin;

    // Trigger cute dance thoughts occasionally
    if (unicornTooltip && Math.random() > 0.4) {
      const quotes = danceQuotes[currentLang];
      unicornTooltip.textContent = quotes[Math.floor(Math.random() * quotes.length)];
      unicorn.classList.add('talking');
      setTimeout(() => {
        unicorn.classList.remove('talking');
      }, 3500);
    }
  }

  // Periodically pick new destinations
  setInterval(pickNewUnicornDestination, 7000);

  // Unicorn movement engine
  function animateUnicorn() {
    const dx = targetUX - uX;
    const dy = targetUY - uY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 8) {
      uX += dx * uSpeed;
      uY += dy * uSpeed;

      // Flip unicorn face towards movement direction without flipping the text tooltip
      if (dx < -2) {
        unicorn.classList.add('facing-left');
      } else if (dx > 2) {
        unicorn.classList.remove('facing-left');
      }

      // Drop faint stardust sparkles from hooves occasionally
      if (Math.random() > 0.8) {
        addStardust(uX, uY + 30, 1, false);
      }
    } else {
      // Near destination: perform a pirouette or hop!
      if (!isPirouetting && Math.random() > 0.985) {
        performUnicornPirouette();
      }
    }

    unicorn.style.left = `${uX}px`;
    unicorn.style.top = `${uY}px`;

    requestAnimationFrame(animateUnicorn);
  }
  requestAnimationFrame(animateUnicorn);

  function performUnicornPirouette() {
    isPirouetting = true;
    const unicornSvg = document.querySelector('.unicorn-svg');
    if (unicornSvg) {
      unicornSvg.style.transition = 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
      unicornSvg.style.transform = 'rotate(360deg) scale(1.2)';
    }
    addStardust(uX, uY, 8, true);
    playChime(880, 'sine', 0.4);

    setTimeout(() => {
      if (unicornSvg) {
        unicornSvg.style.transition = 'transform 0.3s ease-out';
        unicornSvg.style.transform = '';
      }
      isPirouetting = false;
    }, 850);
  }

  // Unicorn Dance Button
  if (unicornSpeedBtn) {
    unicornSpeedBtn.addEventListener('click', () => {
      performUnicornPirouette();
      pickNewUnicornDestination();
    });
  }


  // =========================================================================
  // 6. DIMENSIONAL REALM PANELS (TABS/PAGES) CONTROLLER
  // =========================================================================
  const realmOverlay = document.getElementById('realmOverlay');
  const realmBackdrop = document.getElementById('realmBackdrop');
  const closeRealmBtn = document.getElementById('closeRealmBtn');
  const currentRealmTitle = document.getElementById('currentRealmTitle');
  const dockPills = document.querySelectorAll('.dock-pill');
  const realmSections = document.querySelectorAll('.realm-section');

  const realmTitles = {
    about: { en: "About the Association", fr: "À propos de l'association" },
    classes: { en: "Classes", fr: "Cours" },
    events: { en: "Events", fr: "Agenda" },
    gallery: { en: "Gallery", fr: "Galerie" },
    contact: { en: "Contact", fr: "Contact" }
  };
  let currentRealm = null;

  function openRealm(realmId) {
    if (!realmTitles[realmId]) return;

    playChord();

    // Set title
    currentRealm = realmId;
    if (currentRealmTitle) {
      currentRealmTitle.textContent = realmTitles[realmId][currentLang];
    }

    // Activate matching section
    realmSections.forEach(section => {
      if (section.id === `realm-${realmId}`) {
        section.classList.add('active');
      } else {
        section.classList.remove('active');
      }
    });

    // Update dock pills
    dockPills.forEach(pill => {
      if (pill.getAttribute('data-target-realm') === realmId) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    // Show overlay
    if (realmOverlay) {
      realmOverlay.classList.add('active');
      realmOverlay.setAttribute('aria-hidden', 'false');
    }
  }

  function closeRealm() {
    playChime(392, 'sine', 0.3);
    if (realmOverlay) {
      realmOverlay.classList.remove('active');
      realmOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  // Click on any floating orb to enter that realm
  orbs.forEach(orb => {
    orb.addEventListener('click', () => {
      const realmId = orb.getAttribute('data-realm');
      openRealm(realmId);
    });
  });

  // Close handlers
  if (closeRealmBtn) closeRealmBtn.addEventListener('click', closeRealm);
  if (realmBackdrop) realmBackdrop.addEventListener('click', closeRealm);

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeRealm();
    }
  });

  // Dock pill switches between realms seamlessly
  dockPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const target = pill.getAttribute('data-target-realm');
      openRealm(target);
    });
  });

  // Brand trigger returns to constellation
  const homeBrandTrigger = document.getElementById('homeBrandTrigger');
  if (homeBrandTrigger) {
    homeBrandTrigger.addEventListener('click', closeRealm);
  }


  // =========================================================================
  // 7. LANGUAGE TOGGLE (ENGLISH / FRENCH)
  // English is the text written in index.html. The French version sits next
  // to it in a data-fr attribute (data-fr-title, data-fr-aria-label and
  // data-fr-content translate those attributes).
  // =========================================================================
  const langToggleBtn = document.getElementById('langToggleBtn');
  const translatedAttrs = ['title', 'aria-label', 'content'];

  // A ?lang=fr link wins over the visitor's saved choice; English otherwise
  function initialLanguage() {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'fr') return fromUrl;
    try {
      return localStorage.getItem('lang') === 'fr' ? 'fr' : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-fr]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      el.textContent = el.dataset[lang];
    });

    translatedAttrs.forEach(attr => {
      document.querySelectorAll(`[data-fr-${attr}]`).forEach(el => {
        if (!el.hasAttribute(`data-en-${attr}`)) {
          el.setAttribute(`data-en-${attr}`, el.getAttribute(attr));
        }
        el.setAttribute(attr, el.getAttribute(`data-${lang}-${attr}`));
      });
    });

    if (currentRealm && currentRealmTitle) {
      currentRealmTitle.textContent = realmTitles[currentRealm][lang];
    }

    // The button offers the other language
    if (langToggleBtn) {
      const other = lang === 'en' ? 'fr' : 'en';
      const label = other === 'fr' ? 'Passer en français' : 'Switch to English';
      langToggleBtn.textContent = other.toUpperCase();
      langToggleBtn.lang = other;
      langToggleBtn.title = label;
      langToggleBtn.setAttribute('aria-label', label);
    }
  }

  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
      setLanguage(currentLang === 'en' ? 'fr' : 'en');
      playChime(659.25, 'sine', 0.2);

      try {
        localStorage.setItem('lang', currentLang);
      } catch (e) {
        // Storage can be blocked; the choice then lasts for this visit only
      }

      // Keep a ?lang= link in step with the choice
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', currentLang);
        window.history.replaceState(null, '', url);
      }
    });
  }

  setLanguage(initialLanguage());

});
