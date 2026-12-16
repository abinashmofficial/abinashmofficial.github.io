const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu
const menu = $('.menu'), links = $('#links');
const setMenu = open => { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => setMenu(!links.classList.contains('open'));
links.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Scroll progress and active nav link
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  const current = $$('main section[id]').filter(s => s.getBoundingClientRect().top < innerHeight / 3).pop();
  $$('#links a:not(.btn)').forEach(a => a.classList.toggle('on', a.hash === '#' + current?.id));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll, counting up the stats
const count = el => {
  const end = +el.dataset.count, suffix = el.dataset.suffix || '', start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = (Number.isInteger(end) ? Math.round(end * p) : (end * p).toFixed(1)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  target.classList.add('in');
  const n = target.querySelector('[data-count]');
  if (n && !still) count(n);
  seen.unobserve(target);
}), { threshold: 0.1 });
$$('.reveal').forEach(el => {
  // cards in the same row appear one after another
  el.style.setProperty('--d', [...el.parentElement.children].indexOf(el) % 3 * 0.12 + 's');
  seen.observe(el);
});

// Gold glow follows the pointer around card edges
$$('.card').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', e.clientX - r.left + 'px');
  card.style.setProperty('--y', e.clientY - r.top + 'px');
}));

// Project filters
$$('.filters button').forEach(button => button.onclick = () => {
  $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b === button));
  $$('.project').forEach(p => p.hidden = button.dataset.filter !== 'all' && p.dataset.type !== button.dataset.filter);
});

const toast = message => {
  $('.toast').textContent = message;
  $('.toast').classList.add('show');
  setTimeout(() => $('.toast').classList.remove('show'), 2000);
};
$('.copy').onclick = e => navigator.clipboard?.writeText(e.currentTarget.dataset.copy)
  .then(() => toast('Email copied'), () => toast('Could not copy'));

// No mail backend on static hosting: open the visitor's mail app with the message filled in.
$('form').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target);
  location.href = 'mailto:contact.abinashm@gmail.com?subject=' + encodeURIComponent(f.get('subject')) +
    '&body=' + encodeURIComponent(`${f.get('message')}\n\n${f.get('name')} <${f.get('email')}>`);
};
$('#year').textContent = new Date().getFullYear();
