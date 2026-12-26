import { inject, Pipe, type PipeTransform } from '@angular/core';
import type { ArgumentsOf, MessageKey } from '@content/content';
import type { SitePath } from '@content/site';
import { dateIn, LocaleStore } from './locale';

/** {{ 'home.hero.greeting' | t }}: the message in the language of the page. One with gaps takes their values: {{ key | t: { place } }}. */
@Pipe({ name: 't' })
export class TextPipe implements PipeTransform {
  private readonly locale = inject(LocaleStore).current();
  transform<Key extends MessageKey>(key: Key, ...values: ArgumentsOf<Key, string | number>): string { return this.locale.text(key, ...values); }
}

/** [href]="'/writing/x' | path": the same page in the language of the reader. */
@Pipe({ name: 'path' })
export class PathPipe implements PipeTransform {
  private readonly locale = inject(LocaleStore).current();
  transform(path: SitePath): string { return this.locale.link(path); }
}

/** 35000 is '35,000' in English and '35.000' in German. */
@Pipe({ name: 'localNumber' })
export class LocalNumberPipe implements PipeTransform {
  private readonly format = new Intl.NumberFormat(inject(LocaleStore).current().language);
  transform(value: number): string { return this.format.format(value); }
}

/** '2026-10-09' is '9 October 2026' in English and '9. Oktober 2026' in German. */
@Pipe({ name: 'localDate' })
export class LocalDatePipe implements PipeTransform {
  private readonly language = inject(LocaleStore).current().language;
  transform(day: string): string { return dateIn(this.language, day); }
}
