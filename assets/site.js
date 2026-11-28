(() => {
  'use strict';
  const pages = [...document.querySelectorAll('[data-page]')];
  const pageNames = new Set(pages.map(page => page.dataset.page));
  const navigation = document.getElementById('navigation');
  const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
  const toggle = document.querySelector('.menu-toggle');
  const infoMenu = document.querySelector('.nav-info');
  const main = document.getElementById('main');
  const researchAnchors = new Map([
    ['dynamics', 'research-dynamics'],
    ['interactions', 'research-interactions'],
    ['sequences', 'research-sequences'],
  ]);
  // The router positions each view; avoid a saved browser position overriding
  // a direct link while the document is loading.
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

  function closeMenu(restoreFocus = false) {
    navigation.classList.remove('open');
    infoMenu.open = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) toggle.focus();
  }

  function route(moveFocus = false) {
    let fragment;
    try {
      fragment = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      fragment = 'home';
    }
    if (fragment === 'main') {
      closeMenu();
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start' });
      return;
    }
    const nativeAnchor = [...researchAnchors].find(([, id]) => id === fragment);
    const analectsMatch = /^analects-\d+$/.test(fragment);
    const [requestedPage, section] = nativeAnchor
      ? ['research', nativeAnchor[0]]
      : analectsMatch
        ? ['analects', fragment]
        : fragment.split('/');
    const canonicalPage = requestedPage === 'people' && pageNames.has('members') ? 'members' : requestedPage;
    const key = pageNames.has(canonicalPage) ? canonicalPage : 'home';
    const currentPage = pages.find(page => page.dataset.page === key);
    for (const page of pages) page.hidden = page !== currentPage;
    for (const link of navLinks) {
      if (link.hash === `#${key}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const name = key === 'home' ? 'Ren Protein Design Group' : `${key[0].toUpperCase()}${key.slice(1)} | Ren Protein Design Group`;
    document.title = `${name} · RPDGroup`;
    closeMenu();
    let target;
    if (fragment === 'highlights') target = document.getElementById('highlights');
    else if (key === 'research' && researchAnchors.has(section)) target = document.getElementById(researchAnchors.get(section));
    else if (key === 'analects' && analectsMatch) target = document.getElementById(section);
    // Wait until the newly shown section has a layout before positioning it.
    requestAnimationFrame(() => {
      if (currentPage.hidden) return;
      if (moveFocus) currentPage.querySelector('h1')?.focus({ preventScroll: true });
      if (target) target.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    });
  }

  toggle.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (infoMenu.open) {
      infoMenu.open = false;
      infoMenu.querySelector('summary').focus();
    } else if (navigation.classList.contains('open')) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-info')) infoMenu.open = false;
    if (!event.target.closest('.site-header') && navigation.classList.contains('open')) closeMenu();
  });
  for (const link of navLinks) {
    link.addEventListener('click', () => {
      if (link.hash === window.location.hash) {
        closeMenu();
        window.scrollTo(0, 0);
      }
    });
  }
  window.matchMedia('(min-width: 1021px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });

  const search = document.getElementById('resource-search');
  const cards = [...document.querySelectorAll('.resource-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.getElementById('resource-count');
  const reset = document.querySelector('.reset-filters');
  const empty = document.querySelector('.empty-state');
  let category = 'all';
  const index = cards.map(card => ({ card, text: card.textContent.toLowerCase() }));

  function filterResources() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const item of index) {
      const inCategory = category === 'all' || item.card.dataset.category === category;
      const matches = inCategory && terms.every(term => item.text.includes(term));
      item.card.hidden = !matches;
      if (matches) visible += 1;
    }
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    count.textContent = `${visible} ${visible === 1 ? 'resource' : 'resources'}`;
    empty.hidden = visible !== 0;
    reset.hidden = category === 'all' && terms.length === 0;
  }

  search.addEventListener('input', filterResources);
  for (const button of filters) {
    button.addEventListener('click', () => {
      category = button.dataset.filter;
      filterResources();
    });
  }
  reset.addEventListener('click', () => {
    category = 'all';
    search.value = '';
    filterResources();
    search.focus();
  });

  const viewer = document.getElementById('media-viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const image = viewer.querySelector('.media-viewer-image');
    const title = document.getElementById('media-viewer-title');
    const source = viewer.querySelector('.media-viewer-source');
    const galleryNavigation = viewer.querySelector('.media-viewer-navigation');
    const previous = viewer.querySelector('.media-previous');
    const next = viewer.querySelector('.media-next');
    const counter = viewer.querySelector('.media-counter');
    let trigger;
    let gallery = [];
    let galleryIndex = 0;

    function displayMedia(link) {
      image.src = link.href;
      image.alt = link.querySelector('img')?.alt || link.dataset.title;
      title.textContent = link.dataset.title;
      source.href = link.dataset.source || link.href;
      source.textContent = link.dataset.source ? 'Original figure on GitHub ↗' : 'Open photograph ↗';
      if (galleryNavigation) galleryNavigation.hidden = gallery.length < 2;
      viewer.classList.toggle('has-gallery', gallery.length > 1);
      if (counter) counter.textContent = gallery.length > 1 ? `${galleryIndex + 1} / ${gallery.length}` : '';
    }

    function moveGallery(step) {
      if (gallery.length < 2) return;
      galleryIndex = (galleryIndex + step + gallery.length) % gallery.length;
      displayMedia(gallery[galleryIndex]);
    }

    for (const link of document.querySelectorAll('[data-media]')) {
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        trigger = link;
        gallery = link.dataset.gallery
          ? [...document.querySelectorAll('[data-media]')].filter(item => item.dataset.gallery === link.dataset.gallery && !item.closest('[hidden]'))
          : [link];
        galleryIndex = Math.max(0, gallery.indexOf(link));
        displayMedia(link);
        document.body.classList.add('has-media-viewer');
        viewer.showModal();
        viewer.scrollTop = 0;
      });
    }
    previous?.addEventListener('click', () => moveGallery(-1));
    next?.addEventListener('click', () => moveGallery(1));
    viewer.addEventListener('keydown', event => {
      if (gallery.length < 2 || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        moveGallery(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    viewer.querySelector('.media-viewer-close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
      if (event.target !== viewer) return;
      const bounds = viewer.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
    });
    viewer.addEventListener('close', () => {
      document.body.classList.remove('has-media-viewer');
      viewer.classList.remove('has-gallery');
      image.removeAttribute('src');
      gallery = [];
      if (galleryNavigation) galleryNavigation.hidden = true;
      if (counter) counter.textContent = '';
      trigger?.focus({ preventScroll: true });
    });
  }

  const mottoes = [...document.querySelectorAll('.mission-quote')];
  if (mottoes.length) {
    const group = mottoes[0].parentElement;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const lines = mottoes.map(node => Array.from(node.textContent));
    const output = document.createElement('span');
    output.className = 'typed-motto mission-quote';
    output.setAttribute('aria-hidden', 'true');
    group.append(output);
    const period = 3000;
    let index = 0, visible = false, timer, started;
    group.classList.add('typing');

    function tick() {
      const elapsed = performance.now() - started;
      const cycles = Math.floor(elapsed / period);
      index = (index + cycles) % lines.length;
      started += cycles * period;
      const phase = elapsed % period;
      const line = lines[index];
      // Keep the complete quotation on screen for at least half of its turn.
      const step = Math.min(80, period / 2 / Math.max(1, line.length - 1));
      const count = motion.matches ? line.length : Math.min(line.length, 1 + Math.floor(phase / step));
      output.textContent = line.slice(0, count).join('');
      const next = count === line.length ? period : count * step;
      timer = setTimeout(tick, Math.ceil(next - phase));
    }
    function synchronize() {
      clearTimeout(timer);
      if (visible && !document.hidden) {
        started = performance.now();
        tick();
      }
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      synchronize();
    }).observe(group);
    motion.addEventListener('change', synchronize);
    document.addEventListener('visibilitychange', synchronize);
    synchronize();
  }

  const localClock = document.getElementById('contact-local-time');
  if (localClock) {
    const tz = localClock.dataset.tz || 'Asia/Shanghai';
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const updateClock = () => {
      const now = new Date();
      localClock.dateTime = now.toISOString();
      localClock.textContent = `${fmt.format(now)} · UTC+8 (${tz})`;
    };
    updateClock();
    window.setInterval(updateClock, 1000);
  }

  for (const copyBtn of document.querySelectorAll('[data-copy-email]')) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.copyEmail;
      const status = copyBtn.closest('.contact-box')?.querySelector('.contact-copy-status');
      const original = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied ✓';
        if (status) status.textContent = `Copied ${email} to clipboard.`;
      } catch {
        copyBtn.textContent = email;
        if (status) status.textContent = `Email address: ${email}`;
      }
      window.setTimeout(() => {
        copyBtn.textContent = original;
      }, 2200);
    });
  }

  // All content is readable as native anchor sections if JavaScript is disabled.
  for (const page of pages) page.hidden = page.dataset.page !== 'home';
  document.body.classList.add('js');
  document.querySelector('.resource-controls').hidden = false;
  document.querySelector('.result-bar').hidden = false;
  window.addEventListener('hashchange', () => route(true));
  window.addEventListener('load', () => route(false), { once: true });
  route(false);
})();
