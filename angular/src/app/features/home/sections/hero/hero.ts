import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleStore } from '@core/i18n/locale';
import { TextPipe } from '@core/i18n/pipes';
import { nameOf } from '@content/languages';

@Component({
  selector: 'app-hero',
  imports: [TextPipe],
  templateUrl: './hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly language = nameOf(inject(LocaleStore).current().language);
}
