import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LocaleStore } from '@core/i18n/locale';
import { TextPipe } from '@core/i18n/pipes';
import { LANGUAGES, nameOf, pathIn } from '@content/languages';
import type { SitePath } from '@content/site';

/** The top of a page made for reading: the way home, and this page in every language. Plain links, so it needs no script. */
@Component({
  selector: 'app-language-bar',
  imports: [TextPipe],
  template: `
    <a class="skip" [href]="locale.link(path()) + '#main'">{{ 'reading.skipToContent' | t }}</a>
    <nav class="bar" [attr.aria-label]="'common.language' | t">
      <a class="brand" [href]="locale.link('/')">Tom Loughlin</a>
      <details class="languages">
        <summary [attr.aria-label]="('common.language' | t) + ': ' + current">{{ current }}</summary>
        <ul>
          @for (option of options(); track option.language) {
            <li><a [href]="option.href" [hreflang]="option.language" [lang]="option.language" [attr.aria-current]="option.language === locale.language ? 'page' : null">{{ option.name }}</a></li>
          }
        </ul>
      </details>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageBar {
  readonly path = input.required<SitePath>();
  protected readonly locale = inject(LocaleStore).current();
  protected readonly current = nameOf(this.locale.language);
  protected readonly options = computed(() => LANGUAGES.map((language) => ({ language, name: nameOf(language), href: pathIn(language, this.path()) })));
}
