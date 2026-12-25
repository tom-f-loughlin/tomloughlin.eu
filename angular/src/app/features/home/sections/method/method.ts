import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-method',
  imports: [TextPipe],
  templateUrl: './method.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Method {}
