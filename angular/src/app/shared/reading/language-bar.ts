import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LocaleStore } from '@core/i18n/locale';
import { LANGUAGES, nameOf, pathIn } from '@content/languages';
import type { SitePath } from '@content/site';

/** The top of a page made for reading: the way home, and this page in every language. Plain links, so it needs no script. */
@Component({
  selector: 'app-language-bar',
  template: `
    <a class="skip" [href]="locale.link(path()) + '#main'">{{ ui.skip }}</a>
    <nav class="bar" [attr.aria-label]="ui.language">
      <a class="brand" [href]="locale.link('/')">Tom Loughlin</a>
      <details class="languages">
        <summary [attr.aria-label]="ui.language + ': ' + current">{{ current }}</summary>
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
  protected readonly ui = this.locale.content.ui;
  protected readonly current = nameOf(this.locale.language);
  protected readonly options = computed(() => LANGUAGES.map((language) => ({ language, name: nameOf(language), href: pathIn(language, this.path()) })));
}
