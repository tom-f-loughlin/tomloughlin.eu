import { ChangeDetectionStrategy, Component } from '@angular/core';
import { hrefsIn, one, render, textIn, textsIn } from '../../testing/render';
import { type Reading, ReadingLayout } from './reading-layout';

const reading: Reading = {
  path: '/writing/x', title: 'A story', summary: 'What it is about.', tags: ['One', 'Two'],
  back: { href: '/de#writing', label: 'Back' }, contact: { href: '/de#contact', label: 'Write to me' },
};

@Component({
  imports: [ReadingLayout],
  template: `<app-reading-layout [reading]="reading" tint="#e8c48a"><p class="story">The story</p><p facts class="facts">The facts</p><ng-container ngProjectAs="[eyebrow]">The eyebrow</ng-container></app-reading-layout>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Page { readonly reading = reading; }

describe('the frame of a page made for reading', () => {
  it('has one heading, the summary, and the way back above it', async () => {
    const page = await render(Page);
    expect(textsIn(page, 'h1')).toEqual(['A story']);
    expect(textIn(page, '.summary')).toBe('What it is about.');
    expect([textIn(page, '.back'), ...hrefsIn(page, '.back')]).toEqual(['Back', '/de#writing']);
  });
  it('puts the eyebrow and facts in the header and the story after it, however the page orders them', async () => {
    const page = await render(Page);
    expect(textIn(page, 'header .eyebrow')).toBe('The eyebrow');
    expect(textIn(page, 'header .facts')).toBe('The facts');
    expect(textIn(page, 'main > header + .story')).toBe('The story');
  });
  it('ends with the tags and a way to write to Tom', async () => {
    const page = await render(Page);
    expect(textsIn(page, 'footer li')).toEqual(['One', 'Two']);
    expect([textIn(page, 'footer .cta'), ...hrefsIn(page, 'footer .cta')]).toEqual(['Write to me', '/de#contact']);
  });
  it('gives the skip link a place to go, and the page its color', async () => {
    const page = await render(Page, 'de'), main = one(page, 'main');
    expect(hrefsIn(page, '.skip')).toEqual([`/de/writing/x#${main.id}`]);
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(main.getAttribute('style')).toContain('#e8c48a');
  });
});
