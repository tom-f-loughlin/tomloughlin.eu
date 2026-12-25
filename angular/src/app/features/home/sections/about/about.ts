import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LocalNumberPipe, TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-about',
  imports: [LocalNumberPipe, TextPipe],
  templateUrl: './about.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class About {}
