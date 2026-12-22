// Upsync website
// 1) Put the Facebook page username here (the part after facebook.com/).
//    Example: for facebook.com/upsync.eg → 'upsync.eg'
//    Every "Message us" button then opens Messenger with the page: https://m.me/<username>
const FACEBOOK_PAGE = 'upsync.eg';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TEXT = {
  ar: { title: 'Upsync | مواقع إلكترونية وبيع أونلاين وأنظمة إدارة وداشبورد', toggle: 'EN', toggleLabel: 'Switch to English' },
  en: { title: 'Upsync | Websites, e-commerce, management systems and dashboards', toggle: 'ع', toggleLabel: 'التحويل للعربي' },
};

const lang = () => (root.lang === 'en' ? 'en' : 'ar');
const messengerLink = () => `https://m.me/${FACEBOOK_PAGE}`;

/* ---------- message buttons ---------- */
function updateMessageLinks() {
  if (!FACEBOOK_PAGE) return; // until the page is set, buttons scroll to the contact section
  document.querySelectorAll('.js-msg').forEach((a) => {
    // data-text: the word that is already typed for the visitor when Messenger opens
    a.href = messengerLink() + (a.dataset.text ? `?text=${encodeURIComponent(a.dataset.text)}` : '');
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

/* ---------- live shop: the small dashboard controls the product page, and orders come back to it ---------- */
const live = document.getElementById('shopLive');
if (live) {
  const $ = (id) => document.getElementById(id);
  const two = (ar, en) => `<span class="ar">${ar}</span><span class="en">${en}</span>`;
  const num = (n) => n.toLocaleString('en-US');
  const egp = (n) => `${num(n)} <small>${two('جنيه', 'EGP')}</small>`;
  const items = [
    { ar: 'حذاء جلد', en: 'Leather shoe', img: 'assets/shop-shoe.webp', bg: '#F0D4D3', price: 1300, stock: 4, sale: false, on: true },
    { ar: 'جاكيت باركا', en: 'Parka jacket', img: 'assets/shop-parka.webp', bg: '#DCDFD3', price: 2450, stock: 9, sale: true, on: true },
    { ar: 'طقم حقيبتين', en: 'Set of two bags', img: 'assets/shop-bag.webp', bg: '#D6E2D8', price: 1500, stock: 6, sale: false, on: true },
  ];
  let at = 0, no = 1041;
  const now = (p) => (p.sale ? Math.round(p.price * 0.8) : p.price);
  const put = (el, html) => { // changed parts of the page flash once
    if (el.dataset.v === html) return;
    const first = el.dataset.v === undefined;
    el.dataset.v = html; el.innerHTML = html;
    if (!first && !reduceMotion && html) el.animate([{ background: '#D7FF3F' }, { background: 'transparent' }], { duration: 900 });
  };
  const draw = () => {
    const p = items[at], open = p.on && p.stock > 0;
    live.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.p === at)));
    $('sdPrice').innerHTML = egp(p.price); $('sdStock').textContent = p.stock;
    live.querySelector('[data-do="sale"]').setAttribute('aria-checked', String(p.sale));
    live.querySelector('[data-do="on"]').setAttribute('aria-checked', String(p.on));
    if (!$('spImg').src.endsWith(p.img)) $('spImg').src = p.img;
    live.style.setProperty('--shop-bg', p.bg);
    live.classList.toggle('is-off', !p.on);
    $('spOff').hidden = !p.sale;
    $('spName').innerHTML = two(p.ar, p.en);
    put($('spPrice'), egp(now(p))); put($('spWas'), p.sale ? num(p.price) : '');
    put($('spStock'), !p.on ? two('المنتج مخفي عن العملاء', 'Hidden from customers') : p.stock === 0 ? two('نفدت الكمية', 'Sold out') : p.stock === 1 ? two('آخر قطعة', 'Last one') : p.stock < 6 ? two(`متبقي ${p.stock === 2 ? 'قطعتين' : p.stock + ' قطع'} فقط`, `Only ${p.stock} left`) : two('متوفر', 'In stock'));
    $('spStock').classList.toggle('low', p.on && p.stock < 6);
    $('spBuy').innerHTML = p.on && !p.stock ? two('غير متوفر', 'Unavailable') : two('اطلب الآن', 'Order now');
    $('spBuy').disabled = !open;
  };
  const act = {
    'price+': (p) => { p.price = Math.min(9950, p.price + 50); }, 'price-': (p) => { p.price = Math.max(50, p.price - 50); },
    'stock+': (p) => { p.stock = Math.min(99, p.stock + 1); }, 'stock-': (p) => { p.stock = Math.max(0, p.stock - 1); },
    sale: (p) => { p.sale = !p.sale; }, on: (p) => { p.on = !p.on; },
  };
  live.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.p) at = +b.dataset.p;
    else if (b.dataset.do) act[b.dataset.do](items[at]);
    else if (b.id === 'spBuy') {
      const p = items[at], li = document.createElement('li');
      p.stock -= 1;
      li.innerHTML = `<b dir="ltr">#${++no}</b><span>${two(p.ar, p.en)}</span><span>${egp(now(p))}</span><em>${two('جديد', 'New')}</em>`;
      $('sdEmpty').hidden = true;
      $('sdOrders').prepend(li);
      while ($('sdOrders').children.length > 3) $('sdOrders').lastChild.remove();
    } else return;
    draw();
  });
  draw();
}

/* ---------- before / after slider ---------- */
const ba = document.getElementById('ba');
const baRange = document.getElementById('baRange');
if (ba && baRange) {
  const setPos = () => ba.style.setProperty('--pos', `${baRange.value}%`);
  baRange.addEventListener('input', setPos);
  setPos();
}

document.getElementById('year').textContent = new Date().getFullYear();
