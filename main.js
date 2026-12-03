// Upsync website
// 1) Put the Facebook page username here (the part after facebook.com/).
//    Example: for facebook.com/upsync.eg → 'upsync.eg'
//    Every "Message us" button then opens Messenger with the page: https://m.me/<username>
const FACEBOOK_PAGE = 'upsync.eg';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TEXT = {
  ar: { title: 'Upsync | مواقع إلكترونية وأنظمة إدارة وداشبورد', toggle: 'EN', toggleLabel: 'Switch to English' },
  en: { title: 'Upsync | Websites, management systems and dashboards', toggle: 'ع', toggleLabel: 'التحويل للعربي' },
};

const lang = () => (root.lang === 'en' ? 'en' : 'ar');
const messengerLink = () => `https://m.me/${FACEBOOK_PAGE}`;

/* ---------- message buttons ---------- */
function updateMessageLinks() {
  if (!FACEBOOK_PAGE) return; // until the page is set, buttons scroll to the contact section
  document.querySelectorAll('.js-msg').forEach((a) => {
    a.href = messengerLink();
    a.target = '_blank';
    a.rel = 'noopener';
  });
}
updateMessageLinks();

// the big button in the contact section explains itself when the page link is still missing
const contactBtn = document.querySelector('.contact-card .js-msg');
if (contactBtn && !FACEBOOK_PAGE) {
  contactBtn.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('noPage').hidden = false;
  });
}

/* ---------- language ---------- */
function setLang(next) {
  root.lang = next;
  root.dir = next === 'ar' ? 'rtl' : 'ltr';
  const t = TEXT[next];
  document.title = t.title;
  const toggle = document.getElementById('langToggle');
  toggle.textContent = t.toggle;
  toggle.setAttribute('aria-label', t.toggleLabel);
  try { localStorage.setItem('upsync-lang', next); } catch (e) { /* storage blocked: fine */ }
}

(function initLang() {
  let saved = null;
  try { saved = localStorage.getItem('upsync-lang'); } catch (e) { /* ignore */ }
  const fromUrl = new URLSearchParams(location.search).get('lang');
  setLang(fromUrl === 'en' || fromUrl === 'ar' ? fromUrl : saved === 'en' ? 'en' : 'ar');
})();
document.getElementById('langToggle').addEventListener('click', () => setLang(lang() === 'ar' ? 'en' : 'ar'));

/* ---------- offers that end on a date ---------- */
document.querySelectorAll('[data-until]').forEach((el) => { if (Date.now() >= Date.parse(el.dataset.until)) el.hidden = true; });

/* ---------- mobile menu ---------- */
const nav = document.getElementById('nav');
const menuToggle = document.getElementById('menuToggle');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) { nav.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); }
});

/* ---------- header border + hero lift on scroll ---------- */
const header = document.querySelector('.site-header');
const halves = document.querySelector('.halves');
let ticking = false;
function onScroll() {
  header.classList.toggle('scrolled', window.scrollY > 8);
  if (halves && !reduceMotion) {
    // the "up" half climbs a little more as you scroll through the hero (max 36px)
    const lift = Math.min(36, Math.max(0, window.scrollY * 0.08));
    halves.style.setProperty('--lift', `${lift}px`);
  }
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ---------- services tabs (arrow keys move between tabs) ---------- */
const tabs = [...document.querySelectorAll('.svc-tab')];
function selectTab(tab, focus) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const keys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const rtl = root.dir === 'rtl';
    let n = i;
    if (e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) n = (i + 1) % tabs.length;
    if (e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) n = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = tabs.length - 1;
    selectTab(tabs[n], true);
  });
});

/* ---------- before / after slider ---------- */
const ba = document.getElementById('ba');
const baRange = document.getElementById('baRange');
if (ba && baRange) {
  const setPos = () => ba.style.setProperty('--pos', `${baRange.value}%`);
  baRange.addEventListener('input', setPos);
  setPos();
}

document.getElementById('year').textContent = new Date().getFullYear();
