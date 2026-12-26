import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-site-header',
  imports: [TextPipe],
  templateUrl: './site-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {}
