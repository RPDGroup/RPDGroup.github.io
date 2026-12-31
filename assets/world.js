(() => {
  const root = document.querySelector('.worldwide');
  const endpoint = root?.dataset.endpoint;
  if (!endpoint) return;
  const note = root.querySelector('.world-note');
  const plot = root.querySelector('.world-plot');
  const tip = root.querySelector('.world-tip');
  const format = new Intl.NumberFormat('en-US');
  const count = n => format.format(n);
  function render(data) {
    const totals = [data.visitors, data.visits, data.countries, data.cities.length];
    if (!totals.every(Number.isSafeInteger)) throw Error('Invalid totals');
    root.querySelectorAll('dd').forEach((el,i) => el.textContent = count(totals[i]));
    const peak = Math.max(1, ...data.cities.map(c => c.visits));
    for (const c of data.cities) {
      const point = document.createElement('button');
      const label = c.name + ', ' + c.country + '\n' + count(c.visitors) + ' visitors · ' + count(c.visits) + ' visits';
      point.type = 'button';
      point.setAttribute('aria-label', label);
      point.style.left = (c.lon + 180) / 3.6 + '%';
      point.style.top = (85 - c.lat) / 1.52 + '%';
      point.style.setProperty('--size', 5 + 9 * Math.sqrt(c.visits / peak) + 'px');
      point.classList.toggle('recent', Date.now() - c.last < 86400000);
      function show() {
        tip.textContent = label;
        tip.hidden = false;
        tip.style.left = Math.max(0, Math.min(point.offsetLeft + 12, plot.clientWidth - tip.offsetWidth)) + 'px';
        tip.style.top = (point.offsetTop - tip.offsetHeight - 9) + 'px';
      }
      const hide = () => tip.hidden = true;
      point.onfocus = point.onclick = point.onpointerenter = show;
      point.onblur = point.onpointerleave = hide;
      point.onkeydown = e => { if (e.key === 'Escape') hide(); };
      plot.append(point);
    }
    note.textContent = data.cities.length
      ? 'Visitors are counted by browser. Locations are approximate. Larger dots indicate more visits.'
      : 'No city locations recorded yet.';
  }
  async function load() {
    let options = {};
    try {
      if (!navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
        const id = localStorage.getItem('rpd-browser') || crypto.randomUUID();
        localStorage.setItem('rpd-browser', id);
        const last = Number(sessionStorage.getItem('rpd-visit'));
        if (Date.now() - last > 1800000) options = {method:'POST', body:id};
      }
    } catch { /* With storage disabled, only read the public totals. */ }
    try {
      const response = await fetch(endpoint, {...options, credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(8000)});
      if (!response.ok) throw Error('Statistics unavailable');
      render(await response.json());
      if (options.method) sessionStorage.setItem('rpd-visit', Date.now());
    } catch { note.textContent = 'Visitor statistics are temporarily unavailable.'; }
  }
  load();
})();
