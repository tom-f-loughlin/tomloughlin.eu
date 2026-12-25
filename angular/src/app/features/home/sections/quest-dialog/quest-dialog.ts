import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-quest-dialog',
  templateUrl: './quest-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestDialog {}
