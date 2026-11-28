// Projects slider (#work): arrows, ← → keys, swipe, #project links.
// The Lottie player (and its WebAssembly) only loads when a slide with a Lottie is first shown.
const root = document.querySelector('.projects');

// Screen recordings play only while their project, and their gallery slide if any, is showing
function syncVideos() {
  document.querySelectorAll('.projects video').forEach((v) => {
    const project = v.closest('.project');
    const slide = v.closest('.gallery__slide');
    const visible = project.classList.contains('is-active') && (!slide || slide.classList.contains('is-active'));
    if (visible) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  });
}

if (root) {
  const slides = [...root.querySelectorAll('.project')];
  const titleEl = root.querySelector('[data-title]');
  const descEl = root.querySelector('[data-desc]');
  const statusEl = root.querySelector('[data-status]');
  let lottieReady = null;
  let i = Math.max(0, slides.findIndex((s) => '#' + s.id === location.hash));

  const loadLottie = () => {
    lottieReady ||= import('./vendor/dotlottie-wc.js').then(({ setWasmUrl }) => {
      setWasmUrl(new URL('./vendor/dotlottie-player.wasm', import.meta.url).href);
    });
    return lottieReady;
  };

  const show = (n, dir = 0) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === i;
      s.classList.toggle('is-active', on);
      s.hidden = !on;
      if (on) s.style.setProperty('--from', dir < 0 ? '-24px' : '24px');
    });
    const s = slides[i];
    titleEl.textContent = s.dataset.title;
    descEl.textContent = s.dataset.desc;
    statusEl.textContent = `Project ${i + 1} of ${slides.length}: ${s.querySelector('h3').textContent}`;
    s.querySelectorAll('template[data-lottie]').forEach((t) => {
      loadLottie().then(() => t.replaceWith(t.content.cloneNode(true)));
    });
    syncVideos();
    if (dir) history.replaceState(null, '', '#' + s.id);
  };

  const go = (dir) => {
    const top = root.getBoundingClientRect().top;
    show(i + dir, dir);
    if (top < 0) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  root.querySelector('[data-prev]').addEventListener('click', () => go(-1));
  root.querySelector('[data-next]').addEventListener('click', () => go(1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });

  let x0 = null;
  root.addEventListener('touchstart', (e) => {
    x0 = e.target.closest('.project__media') && !e.target.closest('.gallery') ? e.touches[0].clientX : null;
  }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });

  show(i);
}

// Screen galleries inside a project (e.g. Animax): own arrows and swipe, loop around
document.querySelectorAll('.gallery').forEach((g) => {
  const imgs = [...g.querySelectorAll('.gallery__slide')];
  const count = g.querySelector('.gallery__count');
  let k = 0;
  const show = (n) => {
    k = (n + imgs.length) % imgs.length;
    imgs.forEach((im, j) => { im.classList.toggle('is-active', j === k); im.hidden = j !== k; });
    const next = imgs[(k + 1) % imgs.length];
    if (next.tagName === 'IMG') next.loading = 'eager'; // warm up the next screen
    count.textContent = `${k + 1} / ${imgs.length}`;
    syncVideos();
  };
  g.querySelector('.gallery__arrow--prev').addEventListener('click', () => show(k - 1));
  g.querySelector('.gallery__arrow--next').addEventListener('click', () => show(k + 1));
  let gx = null;
  g.addEventListener('touchstart', (e) => { gx = e.touches[0].clientX; }, { passive: true });
  g.addEventListener('touchend', (e) => {
    if (gx === null) return;
    const dx = e.changedTouches[0].clientX - gx; gx = null;
    if (Math.abs(dx) > 50) show(k + (dx < 0 ? 1 : -1));
  });
});
