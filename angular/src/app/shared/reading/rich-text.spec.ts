import type { Part } from '@core/i18n/message';
import { hrefsIn, render, textsIn } from '../../testing/render';
import { RichText } from './rich-text';

const show = (...parts: readonly Part[]) => render(RichText, 'en', { parts });

describe('rich text', () => {
  it('shows words, bold words, code and links in one line, with no space added', async () => {
    const line = await show({ text: 'Add. ', bold: true }, { text: 'Call ', bold: false }, { code: 'resolve' }, { text: ' in ', bold: false }, { link: 'https://a2ui.org', label: 'A2UI' }, { text: '.', bold: false });
    expect(line.textContent).toBe('Add. Call resolve in A2UI.');
    expect(textsIn(line, 'strong')).toEqual(['Add.']);
    expect(textsIn(line, 'code')).toEqual(['resolve']);
    expect(textsIn(line, 'a')).toEqual(['A2UI']);
    expect(hrefsIn(line, 'a')).toEqual(['https://a2ui.org']);
  });
  it('never reads words as HTML', async () => {
    const line = await show({ text: '<img src=x>', bold: false }, { code: '<b>' });
    expect(line.textContent).toBe('<img src=x><b>');
    expect(line.querySelectorAll('img, b').length).toBe(0);
  });
});
