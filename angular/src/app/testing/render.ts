import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CONTENT } from '@content/content';
import type { Language } from '@content/languages';
import { type Locale, localeOf, LocaleStore } from '@core/i18n/locale';
import { NO_PAGE, type Page } from '@core/page/page';

/** For tests only: the real words of a language. */
export const localeIn = async (language: Language): Promise<Locale> => localeOf(language, await CONTENT[language]());

/** The page of an address that must have one. */
export const found = <View>(page: Page<View> | typeof NO_PAGE): Page<View> => {
  if (!page.found) throw new Error('There is no page for this address.');
  return page;
};

/** Renders a component with the real words of a language, the way the router would. */
export const render = async (component: Type<unknown>, language: Language = 'en', inputs: Readonly<Record<string, unknown>> = {}): Promise<HTMLElement> => {
  await TestBed.inject(LocaleStore).load(language);
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return fixture.nativeElement;
};

/** The one element a selector finds. None, or more than one, stops the test. */
export const one = (root: ParentNode, selector: string): Element => {
  const [first, ...more] = root.querySelectorAll(selector);
  if (!first || more.length) throw new Error(`Expected one ${selector}, found ${first ? more.length + 1 : 0}.`);
  return first;
};

/** Words as a reader sees them: every run of space, also one that does not break, is one space. */
export const wordsOf = (text: string): string => text.replace(/\s+/g, ' ').trim();
export const textIn = (root: ParentNode, selector: string): string => wordsOf(one(root, selector).textContent);
export const textsIn = (root: ParentNode, selector: string): readonly string[] => [...root.querySelectorAll(selector)].map((element) => wordsOf(element.textContent));
export const hrefsIn = (root: ParentNode, selector: string): readonly string[] => [...root.querySelectorAll(selector)].map((element) => element.getAttribute('href') ?? '');

/** What a screen reader calls an element: the element that labels it, its label, or its own words. */
export const nameFor = (element: Element): string => {
  const labelledBy = element.getAttribute('aria-labelledby');
  if (labelledBy) return textIn(element.ownerDocument, `[id="${labelledBy}"]`);
  return wordsOf(element.getAttribute('aria-label') ?? element.getAttribute('alt') ?? (element.closest('label') ?? element).textContent);
};
