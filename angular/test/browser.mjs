// A small pretend browser for public/stage.js: jsdom with a clock, dice, time zone and observers that the test controls.
// jsdom has no layout, no canvas and no WebGL. Every element is 300 by 200 at the top of the page, canvases accept every call and
// draw nothing, and WebGL is refused, which sends stage.js to the still pictures it draws for a slow device.
import fs from 'node:fs';
import vm from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';
import { OUT } from './built.mjs';

const START = Date.UTC(2026, 5, 15, 10, 0); // noon in Prague
const script = (html, name) => {
  const file = new RegExp(`src="/(${name}-[0-9a-f]{10}\\.js)"`).exec(html)?.[1];
  if (!file) throw new Error(`The built home page does not load ${name}.`);
  return new vm.Script(fs.readFileSync(`${OUT}/${file}`, 'utf8'), { filename: file });
};

/** A canvas that takes every call. Only what stage.js reads back has a real answer. */
const pen = () => new Proxy({
  getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }),
  measureText: (t) => ({ width: t.length * 8 }),
}, { get: (known, name) => known[name] ?? (() => new Proxy({}, { get: () => () => {} })), set: () => true });

/**
 * Opens a built page and runs its scripts. `fetch` gets (address, init) and returns a Response.
 * `prepare` may change the document before the scripts run, which is how a test proves that a missing element is noticed.
 */
export async function open(page, { settings = {}, calm = false, width = 1280, fetch = () => Promise.reject(new Error('offline')), prepare = () => {} } = {}) {
  const html = fs.readFileSync(`${OUT}/${page === '/' ? 'index' : page.slice(1)}.html`, 'utf8');
  const errors = [], missing = new Set(), requests = [], copied = [], consoleOut = new VirtualConsole();
  consoleOut.on('jsdomError', (e) => errors.push(e.cause ?? e));
  const dom = new JSDOM(html, { url: `https://tomloughlin.eu${page}`, runScripts: 'outside-only', virtualConsole: consoleOut });
  const { window } = dom, { document } = window;

  // the clock: nothing happens until the test calls run()
  let now = 0, ids = 0, random = () => 0.5;
  const jobs = new Map(), observers = [];
  const add = (f, after, every) => { jobs.set(++ids, { f, at: now + Math.max(0, +after || 0), every }); return ids; };
  const stop = (id) => { jobs.delete(id); };
  const run = async (ms) => {
    const end = now + ms;
    for (;;) {
      for (let i = 0; i < 5; i++) await new Promise(setImmediate); // lets promises and mutation observers finish
      const next = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
      if (!next) break;
      const [id, job] = next;
      now = Math.max(now, job.at);
      if (job.every === undefined) jobs.delete(id); else job.at = now + Math.max(1, job.every);
      try { job.f(now); } catch (e) { errors.push(e); }
    }
    now = end;
  };

  class Observer {
    constructor(f) { this.f = f; this.on = new Set(); observers.push(this); }
    observe(e) { this.on.add(e); }
    unobserve(e) { this.on.delete(e); }
    disconnect() { this.on.clear(); }
  }
  class Intersections extends Observer {}
  const box = { x: 0, y: 0, left: 0, top: 0, width: 300, height: 200, right: 300, bottom: 200 };
  const size = (name, value) => Object.defineProperty(window.HTMLElement.prototype, name, { configurable: true, get: () => value });
  for (const n of ['clientWidth', 'offsetWidth']) size(n, 300);
  for (const n of ['clientHeight', 'offsetHeight']) size(n, 200);
  Object.assign(window.Element.prototype, { getBoundingClientRect: () => box, getClientRects() { return this.closest('[hidden]') ? [] : [box]; }, scrollIntoView() {}, setPointerCapture() {}, getTotalLength: () => 10, getPointAtLength: (l) => ({ x: l, y: l }) });
  window.HTMLCanvasElement.prototype.getContext = (kind) => (kind === '2d' ? pen() : null);
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() { this.open = true; },
    close() { if (this.open) { this.open = false; this.dispatchEvent(new window.Event('close')); } },
  });
  const look = document.getElementById.bind(document);
  document.getElementById = (id) => { const e = look(id); if (!e) missing.add(id); return e; };
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: async (t) => { copied.push(t); } } });
  Object.assign(window, {
    innerWidth: width, innerHeight: 800, devicePixelRatio: 1,
    matchMedia: (q) => ({ matches: calm && q.includes('reduced-motion'), addEventListener() {} }),
    IntersectionObserver: Intersections, ResizeObserver: Observer, Path2D: class {}, scrollBy() {}, scrollTo() {},
    setTimeout: (f, ms) => add(f, ms), clearTimeout: stop, setInterval: (f, ms) => add(f, ms, ms), clearInterval: stop,
    requestAnimationFrame: (f) => add(f, 16), cancelAnimationFrame: stop,
    fetch: (url, init) => { requests.push({ url: String(url), init }); return Promise.resolve().then(() => fetch(String(url), init)); },
    __now: () => now, __start: START, __random: () => random(),
  });
  window.eval(`performance.now = __now; Math.random = __random;
    Date = class extends Date { constructor(...a) { a.length ? super(...a) : super(__start + __now()); } static now() { return __start + __now(); } };`);
  const clicks = [], listen = window.addEventListener.bind(window);
  window.addEventListener = (type, f, how) => { if (type === 'click') clicks.push(f); listen(type, f, how); };
  prepare(document);
  if (Object.keys(settings).length) window.SITE = { ...settings };
  for (const name of ['d3-lite', 'stage']) script(html, name).runInContext(dom.getInternalVMContext());

  return {
    window, document, errors, missing, requests, copied, run,
    $: look,
    $$: (q) => [...document.querySelectorAll(q)],
    dice: (f) => { random = f; },
    /** Tells the page-wide listeners about a click by a real person. A click made by a script is never `isTrusted`. */
    trusted: (target) => clicks.forEach((f) => f({ target, isTrusted: true, preventDefault() {} })),
    /** Scrolls an element into view, as far as stage.js can tell. */
    async show(...elements) {
      for (const e of elements) for (const o of observers) if (o instanceof Intersections && o.on.has(e)) o.f([{ target: e, isIntersecting: true, intersectionRatio: 1 }]);
      await run(50);
    },
    hide(e) { for (const o of observers) if (o instanceof Intersections && o.on.has(e)) o.f([{ target: e, isIntersecting: false, intersectionRatio: 0 }]); },
    close: () => window.close(),
  };
}
