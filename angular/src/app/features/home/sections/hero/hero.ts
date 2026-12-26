import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleStore } from '@core/i18n/locale';
import { TextPipe } from '@core/i18n/pipes';
import { type Language, nameOf } from '@content/languages';

/** The sentence under the headline. English only for now: the other languages keep their earlier headline, which needs none. When it is translated it becomes a message in every language file. */
const PROMISE: Partial<Record<Language, string>> = {
  en: 'Code is a craft. I work with your team to understand what you have, modernize it step by step and build it to last. And we have fun doing it.',
};

@Component({
  selector: 'app-hero',
  imports: [TextPipe],
  templateUrl: './hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  private readonly locale = inject(LocaleStore).current();
  protected readonly language = nameOf(this.locale.language);
  protected readonly promise = PROMISE[this.locale.language];
}
