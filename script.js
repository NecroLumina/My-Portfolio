const root = document.documentElement;
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeButton = document.querySelector('.theme-toggle');
const year = document.querySelector('#year');
const themeMeta = document.querySelector('meta[name="theme-color"]');

root.classList.remove('no-js');
if (year) year.textContent = String(new Date().getFullYear());

const closeMenu = () => {
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation menu');
  navLinks?.classList.remove('is-open');
};

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Open navigation menu' : 'Close navigation menu');
  navLinks?.classList.toggle('is-open', !open);
});

navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

let themePreference = 'system';
try {
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
    themePreference = savedTheme;
  }
} catch { /* Storage can be disabled; the system theme still works for this page. */ }
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
const resolveTheme = (preference) => preference === 'system'
  ? (systemTheme.matches ? 'light' : 'dark')
  : preference;
const applyTheme = (theme, preference) => {
  root.dataset.theme = theme;
  root.dataset.themeMode = preference;
  themeMeta?.setAttribute('content', theme === 'light' ? '#f3f5f6' : '#0b0d10');
  const nextPreference = { system: 'light', light: 'dark', dark: 'system' }[preference];
  const formatTheme = (value) => value[0].toUpperCase() + value.slice(1);
  const label = `Color theme: ${formatTheme(preference)}. Activate to switch to ${formatTheme(nextPreference)}.`;
  themeButton?.setAttribute('aria-label', label);
  themeButton?.setAttribute('title', label);
  const icon = preference === 'system' ? '◐' : preference === 'light' ? '☼' : '☾';
  const iconElement = themeButton?.querySelector('span');
  if (iconElement) iconElement.textContent = icon;
};

applyTheme(resolveTheme(themePreference), themePreference);

const followSystemTheme = (event) => {
  if (themePreference === 'system') applyTheme(event.matches ? 'light' : 'dark', themePreference);
};
if (systemTheme.addEventListener) systemTheme.addEventListener('change', followSystemTheme);
else systemTheme.addListener(followSystemTheme);

themeButton?.addEventListener('click', () => {
  themePreference = { system: 'light', light: 'dark', dark: 'system' }[themePreference];
  try { localStorage.setItem('portfolio-theme', themePreference); } catch { /* Theme still works for this page. */ }
  applyTheme(resolveTheme(themePreference), themePreference);
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'portfolio-theme') return;
  themePreference = event.newValue === 'light' || event.newValue === 'dark' || event.newValue === 'system'
    ? event.newValue
    : 'system';
  applyTheme(resolveTheme(themePreference), themePreference);
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const observedSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
if ('IntersectionObserver' in window) {
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-28% 0px -62% 0px' });
  observedSections.forEach((section) => activeObserver.observe(section));
}

document.querySelectorAll('.game-cover img').forEach((image) => {
  image.addEventListener('error', () => {
    image.hidden = true;
    image.closest('.game-cover')?.classList.add('media-unavailable');
  }, { once: true });
});
