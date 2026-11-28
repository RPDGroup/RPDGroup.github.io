(() => {
  const ticker = document.getElementById('science-quotations');
  if (!ticker) return;

  const quotes = [...ticker.querySelectorAll('.quote-window p')];
  if (quotes.length < 2) return;
  const button = ticker.querySelector('.quote-toggle');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 3000;
  let index = 0;
  let paused = motion.matches;
  let animation;
  let timer;

  function play(entering = false) {
    clearTimeout(timer);
    animation?.cancel();
    const current = quotes[index];
    if (paused || document.hidden || ticker.closest('[hidden]') || current.contains(document.activeElement)) return;

    if (!motion.matches) {
      const center = {transform: 'translateX(0)', opacity: 1};
      const enter = {transform: 'translateX(clamp(32px, 8vw, 96px))', opacity: 0, easing: 'ease-out'};
      const exit = {transform: 'translateX(clamp(-96px, -8vw, -32px))', opacity: 0};
      animation = current.animate([
        entering ? enter : center,
        {...center, offset: 0.12},
        {...center, offset: 0.88, easing: 'ease-in'},
        exit,
      ], interval);
    }
    timer = setTimeout(() => {
      current.classList.remove('is-current');
      index = (index + 1) % quotes.length;
      quotes[index].classList.add('is-current');
      play(true);
    }, interval);
  }

  function setPaused(value) {
    paused = value;
    ticker.dataset.paused = String(paused);
    button.title = paused ? 'Play quotations' : 'Pause quotations';
    button.setAttribute('aria-label', button.title);
    play();
  }

  button.addEventListener('click', () => setPaused(!paused));
  const windowElement = ticker.querySelector('.quote-window');
  windowElement.addEventListener('focusin', () => play());
  windowElement.addEventListener('focusout', () => queueMicrotask(() => play()));
  document.addEventListener('visibilitychange', () => play());
  window.addEventListener('hashchange', () => play());
  motion.addEventListener('change', () => setPaused(motion.matches));
  button.hidden = false;
  setPaused(paused);
})();
