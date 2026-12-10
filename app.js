/*
 * Constant Danse: English / French switch.
 * English is the text written in index.html. The French version sits next to
 * it in a data-fr attribute. Attributes have their own: data-fr-content,
 * data-fr-alt, data-fr-title and data-fr-aria-label.
 */
(() => {
  const button = document.getElementById('langToggleBtn');
  const ATTRIBUTES = ['content', 'alt', 'title', 'aria-label'];
  let currentLang = 'en';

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

  // Swap the attributes that have a French version (also used for the map added later)
  function translateAttributes() {
    ATTRIBUTES.forEach(name => {
      document.querySelectorAll(`[data-fr-${name}]`).forEach(el => {
        if (!el.hasAttribute(`data-en-${name}`)) {
          el.setAttribute(`data-en-${name}`, el.getAttribute(name) || '');
        }
        el.setAttribute(name, el.getAttribute(`data-${currentLang === 'fr' ? 'fr' : 'en'}-${name}`));
      });
    });
  }

  function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-fr]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      el.textContent = el.dataset[lang];
    });

    translateAttributes();

    // The button offers the other language
    const other = lang === 'en' ? 'fr' : 'en';
    button.textContent = other.toUpperCase();
    button.lang = other;
    button.setAttribute('aria-label', other === 'fr' ? 'Passer en français' : 'Switch to English');
  }

  button.addEventListener('click', () => {
    setLanguage(currentLang === 'en' ? 'fr' : 'en');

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

  setLanguage(initialLanguage());

  // Put the email address together here, so it isn't written out in the HTML.
  // This stops simple harvesting bots, not ones that run the page like a browser.
  document.querySelectorAll('.email').forEach(link => {
    const address = `${link.dataset.user}@${link.dataset.domain}`;
    link.textContent = address;
    link.href = `mailto:${address}`;
  });

  // Keywords around the logo: one new word every few seconds, at a random spot in the top section
  // that doesn't touch the logo block or any word still on screen. With reduced motion, the
  // words just stay in a row (see styles.css) and nothing here runs.
  const hero = document.querySelector('.hero');
  const words = Array.from(document.querySelectorAll('.words li'));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (hero && words.length && !reduceMotion.matches) {
    const EVERY = 2000;     // a new word this often (ms)
    const SHOWN = 4000;     // how long a word lasts, as in the CSS animation (ms): about two on screen at once
    const GAP_LOGO = 20;    // keep this far (px) from the logo block
    const GAP_WORDS = 16;   // and from other words
    const EDGE = 12;        // and from the edge of the section
    let next = 0;
    let side = 0;           // 0 = left (or above the logo), 1 = right (or below it)
    const lastOnSide = {};  // where the latest word on each side went
    let onScreen = [];      // { rect, until } for the words showing now

    const overlap = (a, b, gap) =>
      a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;

    // One box around the logo, the place name and the little rule under it
    function logoBox() {
      const base = hero.getBoundingClientRect();
      const parts = Array.from(hero.querySelectorAll('.logo, .location, hr'))
        .map(el => el.getBoundingClientRect());
      return {
        left: Math.min(...parts.map(r => r.left)) - base.left,
        right: Math.max(...parts.map(r => r.right)) - base.left,
        top: Math.min(...parts.map(r => r.top)) - base.top,
        bottom: Math.max(...parts.map(r => r.bottom)) - base.top
      };
    }

    function showWord() {
      if (document.hidden) return;
      const now = Date.now();
      onScreen = onScreen.filter(w => w.until > now);

      const word = words[next];
      const box = logoBox();
      const w = word.offsetWidth;
      const h = word.offsetHeight;
      const W = hero.clientWidth;
      const H = hero.clientHeight;

      // The free areas around the logo block, where this word would fit entirely
      const zone = (x1, x2, y1, y2) => ({ x1, x2: x2 - w, y1, y2: y2 - h });
      const free = {
        left:   zone(EDGE, box.left - GAP_LOGO, EDGE, H - EDGE),
        right:  zone(box.right + GAP_LOGO, W - EDGE, EDGE, H - EDGE),
        top:    zone(EDGE, W - EDGE, EDGE, box.top - GAP_LOGO),
        bottom: zone(EDGE, W - EDGE, box.bottom + GAP_LOGO, H - EDGE)
      };
      const fits = z => z.x2 > z.x1 && z.y2 > z.y1;

      // Words alternate between the two sides: left, then right, then left...
      // (where the logo leaves no room at the sides, as on a phone: above, then below it)
      const wanted = side === 0 ? ['left', 'top'] : ['right', 'bottom'];
      const name = wanted.find(n => fits(free[n])) || ['left', 'right', 'top', 'bottom'].find(n => fits(free[n]));
      if (!name) return;
      const z = free[name];

      // Try a handful of random spots in that area and keep the one farthest from the words on screen
      // (only 3 candidates: more would push every word to the corners and feel predictable)
      let best = null;
      let tried = 0;
      for (let attempt = 0; attempt < 40 && tried < 3; attempt++) {
        const left = z.x1 + Math.random() * (z.x2 - z.x1);
        const top = z.y1 + Math.random() * (z.y2 - z.y1);
        const rect = { left, top, right: left + w, bottom: top + h };
        if (onScreen.some(o => overlap(rect, o.rect, GAP_WORDS))) continue;
        tried++;
        // Also keep away from where the last word on this same side was, even though it has faded
        const others = onScreen.map(o => o.rect).concat(lastOnSide[name] ? [lastOnSide[name]] : []);
        const distance = others.length
          ? Math.min(...others.map(o => Math.hypot(left - o.left, top - o.top)))
          : Infinity;
        if (!best || distance > best.distance) best = { left, top, rect, distance };
      }
      if (!best) return; // no free spot this time: try again at the next tick

      word.style.left = `${best.left}px`;
      word.style.top = `${best.top}px`;
      word.classList.remove('show');
      void word.offsetWidth; // lets the animation start over
      word.classList.add('show');
      onScreen.push({ rect: best.rect, until: now + SHOWN });
      lastOnSide[name] = best.rect;
      next = (next + 1) % words.length;
      side = 1 - side;
    }

    showWord();
    setInterval(showWord, EVERY);
  }

  // The map is only loaded when the visitor asks for it, so Google sees nothing before that
  const mapButton = document.querySelector('.map-button');
  const mapBox = document.querySelector('.map');
  if (mapButton && mapBox) {
    mapButton.addEventListener('click', () => {
      if (mapBox.querySelector('iframe')) return; // already shown
      const frame = document.createElement('iframe');
      const place = 'Mairie de Satigny, 17 rampe de Choully, 1242 Satigny';
      frame.src = `https://www.google.com/maps?q=${encodeURIComponent(place)}&output=embed`;
      frame.title = 'Map: Mairie de Satigny';
      frame.dataset.frTitle = 'Plan : Mairie de Satigny';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      mapBox.append(frame);
      mapBox.hidden = false;
      mapButton.hidden = true;
      translateAttributes();
    });
  }
})();
