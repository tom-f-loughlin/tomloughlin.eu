import { inject, Pipe, type PipeTransform } from '@angular/core';
import type { TextKey } from '@content/content';
import type { SitePath } from '@content/site';
import { LocaleStore } from './locale';

/** {{ 'Services' | t }}: the text in the language of the page. */
@Pipe({ name: 't' })
export class TextPipe implements PipeTransform {
  private readonly home = inject(LocaleStore).current().content.home;
  transform(key: TextKey): string { return this.home[key]; }
}

/** [href]="'/writing/x' | path": the same page in the language of the reader. */
@Pipe({ name: 'path' })
export class PathPipe implements PipeTransform {
  private readonly locale = inject(LocaleStore).current();
  transform(path: SitePath): string { return this.locale.link(path); }
}

/** '35,000+' is '35.000+' in German. */
@Pipe({ name: 'localNumber' })
export class LocalNumberPipe implements PipeTransform {
  private readonly format = new Intl.NumberFormat(inject(LocaleStore).current().language);
  transform(english: string): string { return english.replace(/\d{1,3}(?:,\d{3})+/, (n) => this.format.format(Number(n.replaceAll(',', '')))); }
}
