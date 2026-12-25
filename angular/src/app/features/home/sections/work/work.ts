import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LocalNumberPipe, PathPipe, TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-work',
  imports: [LocalNumberPipe, PathPipe, TextPipe],
  templateUrl: './work.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Work {}
