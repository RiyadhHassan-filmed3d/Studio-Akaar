// ══ ANALYTICS & GOOGLE SHEET CMS ══
const GA_ID = 'G-W4GXNY9V9E';
const VERCEL_ANALYTICS = true;
const SHEET_ID = '1p307OWQyb3ZeqLAFO5JyU0qIZSKhW-MFIA97LlBORY8';
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQYK9l0JYTYe3pNpxRSdS7hWHu5h_vSF2OuDe7qwnUFd4SBv6ufXQp7YT99265m6Uovg5qpEleGOrlY/pub?output=csv';

window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
function track(name, params) { try { if (GA_ID) gtag('event', name, params || {}); } catch (e) {} }

if (GA_ID) {
  const g = document.createElement('script');
  g.async = true;
  g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(g);
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true });
}
if (VERCEL_ANALYTICS) {
  const v = document.createElement('script');
  v.defer = true;
  v.src = '/_vercel/insights/script.js';
  document.head.appendChild(v);
}

// Track key conversions across all pages
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const h = a.href || '', pg = location.pathname;
  if (/wa\.me/.test(h)) track('whatsapp_click', { page: pg });
  else if (h.startsWith('mailto:')) track('email_click', { page: pg });
  else if (h.startsWith('tel:')) track('phone_click', { page: pg });
  else if (/calendar\.app\.google/.test(h)) track('booking_click', { page: pg });
  else if (a.classList.contains('bcard')) track('blog_card_click', { post: h.split('/blog/')[1] || '' });
  else if (a.id === 'latest') track('album_click', { project: (document.getElementById('latestName') || {}).textContent });
  else if (a.classList.contains('card')) track('project_card_click', { project: h.split('/projects/')[1] || h.split('#')[1] || '' });
}, true);

// ── HELPERS ──
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CATEGORY_ORDER = ['Residential Building', 'Residential Interior', 'Commercial Interior', 'Institutional Design', 'Public Space Design', 'Landscape Design', 'Set Design'];
const catRank = (c) => { const i = CATEGORY_ORDER.findIndex((x) => x.toLowerCase() === (c || '').trim().toLowerCase()); return i < 0 ? 99 : i; };
const orderCategories = (list) => [...new Set(list)].sort((a, b) => catRank(a) - catRank(b));
const isHidden = (r) => /^(no|n|false|hide|hidden|draft)$/i.test((r.show || '').trim());
const byOrder = (a, b) => (parseFloat(a.order) || 1e9) - (parseFloat(b.order) || 1e9);
const photoUrl = (f) => !f ? '' : (/^(https?:)?\/\//.test(f) || f[0] === '/') ? f : '/images/team/' + f;

async function sheetRows(tab) {
  if (!SHEET_ID) return null;
  const key = 'sa_' + tab;
  try {
    const c = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (c && Date.now() - c.t < 60000) return c.v;
  } catch (e) {}
  const res = await fetch('https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tab));
  if (!res.ok) throw new Error('sheet ' + tab);
  const rows = parseCSV(await res.text());
  const h = (rows[0] || []).map((x) => x.trim().toLowerCase());
  const v = rows.slice(1).filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(h.map((k, i) => [k, (r[i] || '').trim()])));
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (e) {}
  return v;
}

const PAGES = [
  ['Home', '/'],
  ['Portfolio', '/projects'],
  ['Global Services', '/global'],
  ['Team', '/team'],
  ['Films', '/youtube'],
  ['Blog', '/blog'],
  ['About', '/about'],
  ['Contact', '/contact']
];

(function initShell() {
  // Subtle opening loader (once per session)
  const ld = document.getElementById('loader');
  if (ld) {
    ld.innerHTML = 'AKAAR'.split('').map((c, i) => `<span style="animation-delay:${i * 0.06}s">${c}</span>`).join('');
    const t0 = Date.now();
    let hidden = false;
    const hide = () => {
      if (hidden) return;
      hidden = true;
      setTimeout(() => {
        ld.classList.add('done');
        try { sessionStorage.s = 1; } catch (e) {}
      }, Math.max(0, 650 - (Date.now() - t0)));
    };
    if (document.readyState === 'complete') hide();
    else addEventListener('load', hide);
    setTimeout(hide, 2200);
  }

  // Site settings (defaults; overridden live by Google Sheet "Site" tab)
  window.SA = {
    cfg: {
      email: 'info@thestudioakaar.com',
      phone: '+880 1790 568894',
      whatsapp: '8801790568894',
      whatsapp_message: "Hi Studio Akaar, I'd like to talk about a project.",
      address: 'Dhaka, Bangladesh · Serving USA, UK & Australia',
      booking_link: 'https://calendar.app.google/c7LueMbMXBQx4KAZ8',
      facebook: 'https://www.facebook.com/AkaarStudio',
      instagram: 'https://www.instagram.com/studioakaar',
      linkedin: 'https://www.linkedin.com/company/studio-akaar',
      youtube: 'https://www.youtube.com/@riyadhfilmed3d'
    }
  };

  // Theme: automatically matches device default; falls back to Dark if device theme cannot be determined
  const root = document.documentElement;
  const mqLight = matchMedia('(prefers-color-scheme: light)');
  const savedTheme = (() => { try { return localStorage.getItem('sa_theme'); } catch (e) { return null; } })();
  if (savedTheme === 'dark' || savedTheme === 'light') root.dataset.theme = savedTheme;
  const isDarkNow = () => root.dataset.theme ? root.dataset.theme === 'dark' : !mqLight.matches;
  const sunSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const moonSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  // Fixed navigation bar + mobile drawer
  const path = location.pathname.replace(/\/$/, '').replace(/(index)?\.html$/, '') || '/';
  const nav = document.getElementById('nav');
  if (nav) {
    const desktopLinks = PAGES.filter((p) => p[1] !== '/').map((p) => {
      const cls = [p[1] === path ? 'on' : '', p[1] === '/global' ? 'globalPill' : ''].filter(Boolean).join(' ');
      return `<a href="${p[1]}" class="${cls}">${p[0]}</a>`;
    }).join('');
    nav.innerHTML = `
      <a href="/" class="brand" aria-label="The Studio Akaar">
        <img src="/images/logo-light.png" alt="The Studio Akaar">
        <span>The Studio Akaar</span>
      </a>
      <nav class="navLinks" aria-label="Primary navigation">${desktopLinks}</nav>
      <div class="navRight">
        <div id="google_translate_element" class="langWrap" aria-label="Translate page"></div>
        <button id="themeBtn" class="themeBtn" type="button" aria-label="Toggle dark or light mode" title="Toggle theme">${isDarkNow() ? sunSvg : moonSvg}</button>
        <a href="${SA.cfg.booking_link}" data-href="{booking_link}" target="_blank" rel="noopener" class="navCta">Book a Call ↗</a>
        <button id="mb" aria-label="Menu" aria-expanded="false"><i></i><i></i><i></i></button>
      </div>`;

    // Load Google Translate widget cleanly (100+ languages)
    window.googleTranslateElementInit = function () {
      const host = document.getElementById('google_translate_element');
      if (window.google && google.translate && host) {
        new google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
        const normalizeLangLabel = () => {
          const sel = host.querySelector('select.goog-te-combo');
          const first = sel && sel.options && sel.options[0];
          if (first && first.value === '') {
            first.textContent = 'Language';
            return true;
          }
          return false;
        };
        if (!normalizeLangLabel()) {
          const mo = new MutationObserver(() => {
            if (normalizeLangLabel()) mo.disconnect();
          });
          mo.observe(host, { childList: true, subtree: true });
          setTimeout(() => { normalizeLangLabel(); mo.disconnect(); }, 4000);
        }
      }
    };
    if (!document.getElementById('sa-gtrans')) {
      const gt = document.createElement('script');
      gt.id = 'sa-gtrans';
      gt.async = true;
      gt.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      document.head.appendChild(gt);
    }
  }

  const dr = document.createElement('nav');
  dr.id = 'drawer';
  dr.innerHTML = PAGES.map((p) => `<a href="${p[1]}" class="${p[1] === path ? 'on' : ''}">${p[0]}</a>`).join('') +
    `<a href="${SA.cfg.booking_link}" data-href="{booking_link}" target="_blank" rel="noopener" class="drawerCta">Book a Call ↗</a>` +
    `<div class="drawerTools">
      <div class="drawerRow">
        <span class="label">Appearance</span>
        <div id="drawerThemeSlot"></div>
      </div>
      <div class="drawerRow">
        <span class="label">Language</span>
        <div id="drawerLangSlot"></div>
      </div>
    </div>`;
  document.body.appendChild(dr);

  const tb = document.getElementById('themeBtn');
  const syncThemeBtn = () => {
    if (!tb) return;
    const dark = isDarkNow();
    const inDrawer = window.innerWidth <= 1080;
    tb.innerHTML = inDrawer ? `${dark ? sunSvg : moonSvg}<span>${dark ? 'Light Mode' : 'Dark Mode'}</span>` : (dark ? sunSvg : moonSvg);
  };
  if (tb) {
    tb.onclick = () => {
      const next = isDarkNow() ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('sa_theme', next); } catch (e) {}
      syncThemeBtn();
    };
  }
  if (mqLight.addEventListener) mqLight.addEventListener('change', () => { if (!root.dataset.theme) syncThemeBtn(); });

  // Move Theme + Language controls into the navigation drawer on mobile/tablet for an ultra-clean top bar
  const placeNavTools = () => {
    const langEl = document.getElementById('google_translate_element');
    const langSlot = document.getElementById('drawerLangSlot');
    const themeSlot = document.getElementById('drawerThemeSlot');
    const navRight = document.querySelector('#nav .navRight');
    const cta = navRight && navRight.querySelector('.navCta');
    if (!navRight) return;
    if (window.innerWidth <= 1080) {
      if (langEl && langSlot && langEl.parentElement !== langSlot) langSlot.appendChild(langEl);
      if (tb && themeSlot && tb.parentElement !== themeSlot) themeSlot.appendChild(tb);
    } else {
      if (langEl && langEl.parentElement !== navRight) navRight.insertBefore(langEl, cta || navRight.firstChild);
      if (tb && tb.parentElement !== navRight) navRight.insertBefore(tb, cta || navRight.firstChild);
    }
    syncThemeBtn();
  };
  placeNavTools();
  addEventListener('resize', placeNavTools, { passive: true });

  const mb = document.getElementById('mb');
  const toggle = (o) => {
    dr.classList.toggle('open', o);
    if (mb) mb.setAttribute('aria-expanded', String(o));
  };
  if (mb) mb.onclick = () => toggle(!dr.classList.contains('open'));
  dr.onclick = (e) => { if (e.target.closest('a')) toggle(false); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#drawer,#mb')) toggle(false); });

  // Scrollbar indicator
  const sb = document.createElement('div');
  sb.id = 'sb';
  document.body.appendChild(sb);
  let st;
  addEventListener('scroll', () => {
    const h = document.documentElement, max = h.scrollHeight - innerHeight;
    if (max <= 0) return;
    const th = Math.max(40, innerHeight * innerHeight / h.scrollHeight);
    sb.style.height = th + 'px';
    sb.style.transform = `translateY(${scrollY / max * (innerHeight - th)}px)`;
    sb.style.opacity = 1;
    clearTimeout(st);
    st = setTimeout(() => { sb.style.opacity = 0; }, 1000);
  }, { passive: true });

  // Footer
  window.renderFoot = () => {
    const f = document.getElementById('foot');
    if (!f) return;
    const c = SA.cfg;
    f.innerHTML = `
      <div>
        <p class="eyebrow">Contact</p>
        <strong>Studio Akaar</strong>
        <p>${esc(c.address)}<br>${esc(c.phone)}<br><a href="mailto:${esc(c.email)}" style="margin-top:8px;text-decoration:underline">${esc(c.email)}</a></p>
      </div>
      <div>
        <p class="eyebrow">Explore</p>
        ${PAGES.map((p) => `<a href="${p[1]}">${p[0]}</a>`).join('')}
      </div>
      <div>
        <p class="eyebrow">Socials</p>
        <a href="${esc(c.facebook)}" target="_blank" rel="noopener">Facebook</a>
        <a href="${esc(c.instagram)}" target="_blank" rel="noopener">Instagram</a>
        <a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
        <a href="${esc(c.youtube)}" target="_blank" rel="noopener">YouTube</a>
      </div>
      <div>
        <p class="eyebrow">International &amp; Trades</p>
        <p>USA, UK or Australia developer, architect, or trade partner?</p>
        <a href="/global" style="margin-top:10px;text-decoration:underline">Global Services &amp; Trials →</a>
        <a href="${esc(c.booking_link)}" target="_blank" rel="noopener" style="margin-top:6px;text-decoration:underline">Book 15-Min Intro Call ↗</a>
      </div>
      <div class="cp">© 2026 Studio Akaar · Architecture, Visualization &amp; BIM Support · All rights reserved.</div>`;
  };
  renderFoot();

  window.applySite = () => {
    const c = SA.cfg;
    document.querySelectorAll('[data-s]').forEach((el) => {
      const v = c[el.dataset.s];
      if (v) el.textContent = el.dataset.q ? '“' + v + '”' : v;
    });
    document.querySelectorAll('[data-href]').forEach((el) => {
      el.href = el.dataset.href.replace(/\{(\w+)\}/g, (m, k) => encodeURI(c[k] || ''));
    });
    const w = document.querySelector('.wa');
    if (w) w.href = 'https://wa.me/' + c.whatsapp + '?text=' + encodeURIComponent(c.whatsapp_message);
    renderFoot();
  };

  // Floating WhatsApp icon (inline SVG — zero 404 image requests)
  const wa = document.querySelector('.wa');
  if (wa) {
    wa.setAttribute('aria-label', 'Chat with Studio Akaar on WhatsApp');
    wa.innerHTML = '<svg viewBox="0 0 24 24" fill="#25D366" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.1 8.1 0 0 1-4.2-1.2l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.6.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.6-1.3.1-.1 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3 1 2.6 1.1 2.8s2 3 4.7 4.2a5.6 5.6 0 0 0 3.5.7 3 3 0 0 0 2-1.4c.2-.4.2-.7.1-.8s-.2-.2-.4-.3z"/></svg>';
  }

  // Smooth scroll reveal
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });

  window.observeReveals = () => {
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
  };
  observeReveals();
})();

// ── PROJECT DATA (Google Sheet) ──
function slugify(s) {
  return (s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/['’`]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function parseCSV(t) {
  const rows = []; let f = '', r = [], q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i], n = t[i + 1];
    if (q) {
      if (c === '"' && n === '"') { f += '"'; i++; }
      else if (c === '"') q = false;
      else f += c;
    } else {
      if (c === '"') q = true;
      else if (c === ',') { r.push(f); f = ''; }
      else if (c === '\r') {}
      else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; }
      else f += c;
    }
  }
  if (f.length || r.length) { r.push(f); rows.push(r); }
  return rows;
}

function finishSlugs(list) {
  const counts = {}, used = {};
  list.forEach((p) => { counts[p.base] = (counts[p.base] || 0) + 1; });
  list.forEach((p) => {
    let s = p.base || ('project-' + p.num);
    if (counts[p.base] > 1) s += '-' + slugify(p.category);
    let fs = s, i = 2;
    while (used[fs]) fs = s + '-' + i++;
    used[fs] = 1;
    p.slug = fs;
  });
  return list;
}

function buildWork(rows) {
  if (!rows.length) return [];
  const h = rows[0].map((x) => x.trim().toLowerCase()), c = (n) => h.indexOf(n);
  const [iF, iT, iC, iL, iS, iD, iSt, iH] = ['filename', 'title', 'category', 'site_location', 'site_size', 'description', 'status', 'hero'].map(c);
  let groups = [], cur = null;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], g = (k) => (r[k] || '').trim(), file = g(iF);
    if (!file) continue;
    if (g(iT)) { cur = { title: g(iT), category: g(iC), loc: g(iL), size: g(iS), desc: g(iD), status: g(iSt), photos: [] }; groups.push(cur); }
    if (!cur) continue;
    if (g(iC) && !cur.category) cur.category = g(iC);
    if (g(iL) && !cur.loc) cur.loc = g(iL);
    if (g(iS) && !cur.size) cur.size = g(iS);
    if (g(iD) && !cur.desc) cur.desc = g(iD);
    cur.photos.push({ file, hero: g(iH).toLowerCase() === 'yes' });
  }
  groups = groups.filter((x) => x.status.toLowerCase() !== 'draft');
  const list = groups.map((g, i) => {
    const hero = (g.photos.find((p) => p.hero) || g.photos[0]).file;
    const images = [hero, ...g.photos.map((p) => p.file).filter((f) => f !== hero)].map((f) => '/images/gallery/' + f);
    return { title: g.title, category: g.category || 'Uncategorized', loc: g.loc, size: g.size, desc: g.desc, images, num: String(i + 1).padStart(2, '0'), base: slugify(g.title) };
  });
  return finishSlugs(list);
}

const LOCAL_PROJECTS = [
  {
    title: 'Mr. Ahsan Habib Residence',
    category: 'Residential Building',
    loc: 'Gollamari, Khulna',
    size: '3,154 sq ft Duplex',
    desc: 'A 360-degree duplex interior architecture solution spanning 3,154 sq ft across two floors on Dargah Main Road, Gollamari, Khulna. Centered around a double-height living and dining atrium with a curved timber-and-glass staircase, open marble kitchen island, mezzanine family lounge, and warm minimalist bedrooms.',
    featured: true,
    base: 'mr-ahsan-habib-residence',
    images: [
      '/images/gallery/mr-ahsan-habib-residence-001.jpg',
      '/images/gallery/mr-ahsan-habib-residence-002.jpg',
      '/images/gallery/mr-ahsan-habib-residence-003.jpg',
      '/images/gallery/mr-ahsan-habib-residence-004.jpg',
      '/images/gallery/mr-ahsan-habib-residence-005.jpg',
      '/images/gallery/mr-ahsan-habib-residence-006.jpg',
      '/images/gallery/mr-ahsan-habib-residence-007.jpg',
      '/images/gallery/mr-ahsan-habib-residence-008.jpg'
    ]
  }
];

function buildWorkSheet(rows) {
  const sheetList = rows.filter((r) => r.title && !isHidden(r)).sort(byOrder).map((r) => {
    const files = (r.photos || '').split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean);
    return {
      title: r.title,
      category: r.category || 'Uncategorized',
      loc: r.location || '',
      size: r.size || '',
      desc: r.description || '',
      featured: /^(yes|y|true)$/i.test(r.featured || ''),
      base: slugify(r.title),
      images: files.map((f) => (/^(https?:)?\/\//.test(f) || f[0] === '/') ? f : '/images/gallery/' + f)
    };
  }).filter((p) => p.images.length);
  const seen = new Set(sheetList.map((p) => p.base));
  const list = [...LOCAL_PROJECTS.filter((p) => !seen.has(p.base)).map((p) => Object.assign({}, p)), ...sheetList];
  list.forEach((p, i) => { p.num = String(i + 1).padStart(2, '0'); });
  return finishSlugs(list);
}

async function loadProjects() {
  if (SHEET_ID) {
    const rows = await sheetRows('Projects');
    if (rows && (!rows.length || 'photos' in rows[0])) return buildWorkSheet(rows);
  }
  let text = null;
  try { text = sessionStorage.getItem('sa_csv'); } catch (e) {}
  if (!text) {
    const res = await fetch(SHEET_CSV_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('fetch failed');
    text = await res.text();
    try { sessionStorage.setItem('sa_csv', text); } catch (e) {}
  }
  return buildWork(parseCSV(text));
}

// Apply live Google Sheet "Site" and "Services" tabs
(async () => {
  try {
    const [site, svc] = await Promise.all([sheetRows('Site'), sheetRows('Services')]);
    if (site) site.forEach((r) => { if (r.setting && r.value && r.setting[0] !== '—') SA.cfg[r.setting] = r.value; });
    if (svc) {
      const list = svc.filter((r) => r.service && !isHidden(r)).sort(byOrder).map((r) => esc(r.service));
      if (list.length) {
        document.querySelectorAll('[data-list="services"]').forEach((el) => {
          el.innerHTML = list.map((t) => `<a href="/global">${t}<b>↗</b></a>`).join('');
        });
      }
    }
    applySite();
  } catch (e) {}
})();
