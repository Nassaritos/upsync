// Upsync website
// 1) Put the company WhatsApp number here: country code + number, digits only.
//    Example for an Egyptian mobile 010 1234 5678 → '201012345678'
const WHATSAPP_NUMBER = '';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TEXT = {
  ar: {
    title: 'Upsync | مواقع إلكترونية وأنظمة إدارة ولوحات تحكم',
    toggle: 'EN',
    toggleLabel: 'Switch to English',
    waDefault: 'أهلًا، عايز أعرف تفاصيل أكتر عن خدماتكم.',
    waForm: (d) => `أهلًا، أنا ${d.name}.\nالنشاط: ${d.business || '-'}\nمحتاج: ${d.service}\n${d.message ? 'تفاصيل: ' + d.message : ''}`.trim(),
  },
  en: {
    title: 'Upsync | Websites, management systems and dashboards',
    toggle: 'ع',
    toggleLabel: 'التحويل للعربي',
    waDefault: 'Hi, I would like to know more about your services.',
    waForm: (d) => `Hi, I'm ${d.name}.\nBusiness: ${d.business || '-'}\nI need: ${d.service}\n${d.message ? 'Details: ' + d.message : ''}`.trim(),
  },
};

const lang = () => (root.lang === 'en' ? 'en' : 'ar');
const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

/* ---------- language ---------- */
function setLang(next) {
  root.lang = next;
  root.dir = next === 'ar' ? 'rtl' : 'ltr';
  const t = TEXT[next];
  document.title = t.title;
  const toggle = document.getElementById('langToggle');
  toggle.textContent = t.toggle;
  toggle.setAttribute('aria-label', t.toggleLabel);
  document.querySelectorAll('[data-ph-ar]').forEach((el) => { el.placeholder = el.dataset[next === 'ar' ? 'phAr' : 'phEn']; });
  document.querySelectorAll('option[data-ar]').forEach((el) => { el.textContent = el.dataset[next]; });
  updateWaLinks();
  try { localStorage.setItem('upsync-lang', next); } catch (e) { /* storage blocked: fine */ }
}

function updateWaLinks() {
  if (!WHATSAPP_NUMBER) return; // until a number is set, buttons scroll to the contact form
  document.querySelectorAll('.js-wa').forEach((a) => {
    a.href = waLink(TEXT[lang()].waDefault);
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

(function initLang() {
  let saved = null;
  try { saved = localStorage.getItem('upsync-lang'); } catch (e) { /* ignore */ }
  const fromUrl = new URLSearchParams(location.search).get('lang');
  setLang(fromUrl === 'en' || fromUrl === 'ar' ? fromUrl : saved === 'en' ? 'en' : 'ar');
})();
document.getElementById('langToggle').addEventListener('click', () => setLang(lang() === 'ar' ? 'en' : 'ar'));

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

/* ---------- contact form → WhatsApp message ---------- */
document.getElementById('waForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const error = document.getElementById('formError');
  const noNumber = document.getElementById('formNoNumber');
  const name = form.name.value.trim();
  if (!name) { error.hidden = false; noNumber.hidden = true; form.name.focus(); return; }
  error.hidden = true;
  noNumber.hidden = Boolean(WHATSAPP_NUMBER);
  if (!WHATSAPP_NUMBER) return;
  const select = form.service;
  const data = {
    name,
    business: form.business.value.trim(),
    service: select.options[select.selectedIndex].textContent,
    message: form.message.value.trim(),
  };
  window.open(waLink(TEXT[lang()].waForm(data)), '_blank', 'noopener');
});

document.getElementById('year').textContent = new Date().getFullYear();
