// Languages for the case study and article pages. Built by build.py: edit strings.txt or local.tpl.js, not this file.
// It shares the visitor's choice ("lang", "cc") with the main page. Czech comes from the old site itself ("tl-locale").
(() => {
  const S = __S__, HI = __HI__, HELLO = __HELLO__;
  __ZONE__
  __REGION__
  const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'], has = l => Object.hasOwn(HI, l);
  const saved = store.get('lang'), lang = has(saved) ? saved : prefs.map(p => p.slice(0, 2)).find(has) || 'en';
  store.set('tl-locale', lang === 'cs' ? 'cs' : 'en'); // before the old site starts, so it opens in the right one
  const picked = store.get('cc'), zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const cc = /^[A-Z]{2}$/.test(picked || '') ? picked : regionOf(zone) || (prefs.map(p => (p.match(/-([A-Z]{2})\b/) || [])[1]).find(Boolean) || '');
  const name = (type, code, l = lang) => { try { return new Intl.DisplayNames([l], { type }).of(code) } catch { return code } };
  const map = new Map(S[lang] && lang !== 'en' ? S.en.map((t, i) => [t, S[lang][i]]) : []), article = location.pathname.startsWith('/writing/');
  const NOTE = S.en.length - 2, WORD = S.en.length - 1, t = i => (S[lang] || S.en)[i];
  const swap = v => { const p = v.match(/^(\d\d \/ )(.+)$/); return p ? map.has(p[2]) ? p[1] + map.get(p[2]) : null : map.get(v) ?? null };
  const pick = () => {
    const nav = document.querySelector('.case-nav,.post-nav'); if (!nav || nav.querySelector('.tl-loc')) return;
    const box = document.createElement('div'), hi = document.createElement('span'), sel = document.createElement('select');
    box.className = 'tl-loc'; hi.lang = lang; hi.textContent = (HELLO[cc] && lang === 'en' ? HELLO[cc] : HI[lang]) + (cc ? ', ' + name('region', cc) : '');
    sel.setAttribute('aria-label', lang === 'cs' ? 'Jazyk' : t(WORD));
    for (const l of Object.keys(HI)) { const n = name('language', l, l); sel.add(new Option(n.charAt(0).toLocaleUpperCase(l) + n.slice(1), l, false, l === lang)); }
    sel.onchange = () => { store.set('lang', sel.value); location.reload(); };
    box.append(hi, sel); nav.append(box);
  };
  const apply = () => {
    pick(); if (!map.size) return;
    const root = document.querySelector('app-root'); if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode, v = n.data.trim(); if (!v || n.parentElement.closest('script,style,code,pre,.tl-loc')) continue;
      const to = swap(v.replace(/\s+/g, ' ')); if (to && to !== v) n.data = n.data.replace(v, () => to);
    }
    for (const d of root.querySelectorAll('time[datetime]')) { const s = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d.dateTime)); if (d.textContent !== s) d.textContent = s; }
    const h = root.querySelector('h1'), sum = root.querySelector('.post__summary');
    if (h) { h.lang = lang; const title = h.textContent.trim() + ' — Tom Loughlin'; if (document.title !== title) document.title = title; }
    if (article) { if (sum) { sum.lang = lang; if (!root.querySelector('.tl-note')) { const p = document.createElement('p'); p.className = 'tl-note'; p.lang = lang; p.textContent = t(NOTE); sum.after(p); } } }
    else { const a = root.querySelector('article'); if (a && a.lang !== lang) a.lang = lang; }
    if (document.documentElement.lang !== lang) document.documentElement.lang = lang;
  };
  // the home page belongs to the new site, so these links must load it and not open the old copy
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href]'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const u = new URL(a.href, location.href); if (u.origin === location.origin && u.pathname === '/') { e.preventDefault(); e.stopImmediatePropagation(); location.assign(u); }
  }, true);
  const css = document.createElement('style');
  css.textContent = 'app-root h1,app-root h2,app-root p,app-root li,app-root dd,app-root dt{overflow-wrap:break-word;hyphens:auto}.case-nav app-locale-toggle,.post-nav app-locale-toggle{display:none!important}.tl-loc{display:flex;align-items:center;gap:14px;margin-left:auto;font:500 14px/1.2 "General Sans","Helvetica Neue",Arial,sans-serif}.tl-loc select{min-height:44px;max-width:46vw;padding:0 12px;border:1px solid currentColor;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer}.tl-loc option{color:#06142e;background:#fff}.tl-loc select:focus-visible{outline:2px solid #2f6fdf;outline-offset:2px}.tl-note{margin:14px 0 0;font-size:15px;opacity:.75}@media(max-width:520px){.tl-loc span{display:none}}';
  document.head.append(css);
  let due = 0; const soon = () => { due ||= requestAnimationFrame(() => { due = 0; apply(); }); };
  const go = () => { apply(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
