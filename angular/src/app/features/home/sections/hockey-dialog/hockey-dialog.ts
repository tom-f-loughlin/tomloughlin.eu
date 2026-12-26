import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-hockey-dialog',
  templateUrl: './hockey-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HockeyDialog {}
