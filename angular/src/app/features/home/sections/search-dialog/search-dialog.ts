import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-search-dialog',
  imports: [TextPipe],
  templateUrl: './search-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchDialog {}
