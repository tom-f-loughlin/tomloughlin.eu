import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';

@Component({
  selector: 'app-contact',
  imports: [TextPipe],
  templateUrl: './contact.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {}
