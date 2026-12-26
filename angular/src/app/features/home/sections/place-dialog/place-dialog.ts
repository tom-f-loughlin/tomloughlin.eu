import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-place-dialog',
  imports: [TextPipe],
  templateUrl: './place-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceDialog {}
