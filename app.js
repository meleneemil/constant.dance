/*
 * Constant Dance: English / French switch.
 * English is the text written in index.html. The French version sits next to
 * it in a data-fr attribute (data-fr-content translates the content attribute).
 */
(() => {
  const button = document.getElementById('langToggleBtn');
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

  function setLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-fr]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      el.textContent = el.dataset[lang];
    });

    document.querySelectorAll('[data-fr-content]').forEach(el => {
      if (el.dataset.enContent === undefined) el.dataset.enContent = el.content;
      el.content = lang === 'fr' ? el.dataset.frContent : el.dataset.enContent;
    });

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
})();
