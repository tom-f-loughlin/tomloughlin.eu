import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-brief-dialog',
  imports: [TextPipe],
  templateUrl: './brief-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BriefDialog {}
