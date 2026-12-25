import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PathPipe, TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-writing',
  imports: [PathPipe, TextPipe],
  templateUrl: './writing.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Writing {}
