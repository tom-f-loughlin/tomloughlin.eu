import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-services',
  imports: [TextPipe],
  templateUrl: './services.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Services {}
