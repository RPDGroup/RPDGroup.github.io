(() => {
  const sections = document.querySelectorAll('.activity-tiles');

  // Balance complete rows using the photographs' native aspect ratios.
  function layout(container) {
    const width = container.clientWidth;
    if (!width) return;
    const cards = [...container.children];
    const ratios = cards.map(card => {
      const img = card.querySelector('img');
      return Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
    });
    const gap = parseFloat(getComputedStyle(container).gap);
    const target = Math.max(65, Math.min(105, width / 5.2));
    const n = cards.length;
    const cost = Array(n + 1).fill(Infinity);
    const next = Array(n);
    cost[n] = 0;
    for (let start = n - 1; start >= 0; start--) {
      let sum = 0;
      for (let end = start; end < n; end++) {
        sum += ratios[end];
        const height = (width - gap * (end - start)) / sum;
        const error = Math.log(height / target);
        const score = error * error + cost[end + 1];
        if (score < cost[start]) {
          cost[start] = score;
          next[start] = end + 1;
        }
        if (height < target * .55) break;
      }
    }
    for (let start = 0; start < n; start = next[start]) {
      const end = next[start];
      const available = width - (end - start - 1) * gap;
      const height = available / ratios.slice(start, end).reduce((a, b) => a + b, 0);
      let remaining = available;
      for (let i = start; i < end; i++) {
        const tileWidth = i === end - 1 ? remaining : Math.round(height * ratios[i]);
        cards[i].style.setProperty('--tile-width', tileWidth + 'px');
        cards[i].style.setProperty('--tile-height', Math.round(height) + 'px');
        remaining -= tileWidth;
      }
    }
  }
  const observedWidths = new WeakMap();
  const observer = new ResizeObserver(entries => {
    for (const {target} of entries) {
      if (observedWidths.get(target) === target.clientWidth) continue;
      observedWidths.set(target, target.clientWidth);
      layout(target);
    }
  });
  sections.forEach(section => { observer.observe(section); layout(section); });
})();
