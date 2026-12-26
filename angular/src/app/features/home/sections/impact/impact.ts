import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LocalNumberPipe, TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-impact',
  imports: [LocalNumberPipe, TextPipe],
  templateUrl: './impact.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Impact {}
