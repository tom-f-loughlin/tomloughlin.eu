import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-quest-dialog',
  imports: [TextPipe],
  templateUrl: './quest-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestDialog {}
