import { LANGUAGES } from '@content/languages';
import { nameFor, render, textsIn, wordsOf } from '../../testing/render';
import { HomePage } from './home-page';

// the page adds its scripts to the body of the test document, which is not cleared between tests
afterEach(() => document.body.querySelectorAll('script[src]').forEach((script) => script.remove()));

describe('the home page', () => {
  it('has its parts in the order a reader meets them', async () => {
    const page = await render(HomePage);
    expect([...page.querySelectorAll('main section')].map(({ id }) => id)).toEqual(['top', 'impact', 'start', 'method', 'work', 'about', 'career', 'words', 'writing']);
    expect(page.querySelector('main ~ app-contact footer')?.id).toBe('contact');
    expect(textsIn(page, 'h1')).toEqual(['Tom Loughlin']);
  });
  it.each(['thread', 'xr', 'fx', 'toast'])('has #%s for stage.js to draw in', async (id) => { expect((await render(HomePage)).querySelector(`#${id}`)).toBeTruthy(); });
  it('lets a keyboard skip to the content first', async () => {
    const page = await render(HomePage, 'de'), first = page.querySelector('a, button, input');
    expect(first?.getAttribute('href')).toBe('#main');
    expect(wordsOf(first?.textContent ?? '')).toBe('Zum Inhalt springen');
  });
  it('uses every id once, and every link and label inside the page finds its target', async () => {
    const page = await render(HomePage), ids = [...page.querySelectorAll('[id]')].map(({ id }) => id);
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
    const asked = [
      // #hockey is not a place on the page: stage.js opens the game for it
      ...[...page.querySelectorAll('a[href^="#"]:not([data-do])')].map((link) => link.getAttribute('href')?.slice(1) ?? ''),
      ...['aria-labelledby', 'aria-controls'].flatMap((name) => [...page.querySelectorAll(`[${name}]`)].map((element) => element.getAttribute(name) ?? '')),
    ];
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((id) => !ids.includes(id))).toEqual([]);
  });
  it.each(LANGUAGES)('has a name for every control and shows no message key in %s', async (language) => {
    const page = await render(HomePage, language);
    // the button of #toast is hidden, and gets its words from stage.js when it is shown
    const nameless = [...page.querySelectorAll('a, button, input:not([hidden]), select, textarea, summary, dialog, [role=dialog], [role=img], [role=slider]')].filter((control) => !nameFor(control) && !control.closest('#toast[hidden]'));
    expect(nameless.map((control) => control.outerHTML)).toEqual([]);
    expect(wordsOf(page.textContent)).not.toMatch(/\b(common|home|article)\.[a-z]+\.[a-z]/i);
  });
  it('loads the drawing library before the script that needs it', async () => {
    await render(HomePage);
    const scripts = [...document.body.querySelectorAll('script')];
    expect(scripts.map((script) => script.getAttribute('src'))).toEqual(['/d3-lite.js', '/stage.js']);
    expect(scripts.map((script) => script.async)).toEqual([false, false]);
  });
});
