import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleStore } from '@core/i18n/locale';
import { TextPipe } from '@core/i18n/pipes';
import { RichText } from '@shared/reading/rich-text';
import { QUOTES } from '@content/portfolio';

@Component({
  selector: 'app-words',
  imports: [RichText, TextPipe],
  templateUrl: './words.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Words {
  private readonly locale = inject(LocaleStore).current();
  protected readonly quotes = QUOTES.map((quote) => ({ ...quote, parts: this.locale.parts({ text: quote.full, slots: {} }) }));
}
