import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-words',
  imports: [TextPipe],
  templateUrl: './words.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Words {}
