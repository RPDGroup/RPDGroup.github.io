(() => {
  const stage = document.querySelector('.album-stage');
  const track = stage.querySelector('.print-track');
  const print = () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(new Image());
    track.append(button);
    return button;
  };
  let mounts = [print(), print(), print()];
  const all = Array.from(document.querySelectorAll('#activity-gallery .activity-card'))
    .sort((a, b) => Number(a.dataset.albumIndex) - Number(b.dataset.albumIndex));
  let selected = all;
  let index = 0;
  function render() {
    stage.hidden = !selected.length;
    if (!selected.length) return;
    for (const [i, mount] of mounts.entries()) {
      const card = selected[(index + i - 1 + selected.length) % selected.length];
      const link = card.querySelector('a');
      const img = mount.firstChild;
      const thumbnail = link.querySelector('img').src;
      if (img.src !== thumbnail) img.src = thumbnail;
      img.alt = '';
      img.className = link.href.endsWith('online-meeting.png') ? 'whole' : '';
      mount.className = ['left','center','right'][i];
      mount.setAttribute('aria-label', (i === 1 ? 'Open ' : 'Show ') + link.dataset.title);
    }
    const card = selected[index];
    stage.querySelector('h2').textContent = card.querySelector('h3').textContent;
    stage.querySelector('small').textContent = card.querySelector('.activity-tag').textContent;
    stage.querySelector('.album-pager span').textContent = (index + 1) + ' / ' + selected.length;
  }
  function move(step) {
    index = (index + step + selected.length) % selected.length;
    if (step > 0) mounts.push(mounts.shift());
    else mounts.unshift(mounts.pop());
    render();
  }
  stage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-step')) move(Number(button.dataset.step));
    else if (button === mounts[1]) {
      const viewer = document.querySelector('#media-viewer');
      viewer.addEventListener('close', () => mounts[1].focus({preventScroll:true}), {once:true});
      selected[index].querySelector('a').click();
    } else move(button === mounts[0] ? -1 : 1);
  });
  stage.addEventListener('keydown', event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.querySelector('.activity-filters').addEventListener('click', () => {
    selected = all.filter(card => !card.hidden);
    index = 0;
    render();
  });
  render();
})();
