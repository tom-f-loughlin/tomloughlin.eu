import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-hockey-dialog',
  imports: [TextPipe],
  templateUrl: './hockey-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HockeyDialog {}
