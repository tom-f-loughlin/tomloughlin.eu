import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';
import { type Quote, QUOTES } from '@content/portfolio';

/** The best words as a sentence of their own, and the full text cut around them. */
const partsOf = ({ highlight, full, person, role }: Quote) => {
  const [before = '', after = ''] = full.split(highlight);
  return { person, role, highlight, before, after, short: highlight.charAt(0).toUpperCase() + highlight.slice(1).replace(/\.$/, '') + '.' };
};

@Component({
  selector: 'app-words',
  imports: [TextPipe],
  templateUrl: './words.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Words {
  protected readonly quotes = QUOTES.map(partsOf);
}
