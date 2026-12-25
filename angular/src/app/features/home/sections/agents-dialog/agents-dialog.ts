import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-agents-dialog',
  templateUrl: './agents-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentsDialog {}
