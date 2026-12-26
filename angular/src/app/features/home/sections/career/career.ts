import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-career',
  imports: [TextPipe],
  templateUrl: './career.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Career {}
