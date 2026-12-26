import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LocalDatePipe, PathPipe, TextPipe } from '@core/i18n/pipes';
import { ARTICLE } from '@content/article';

@Component({
  selector: 'app-writing',
  imports: [LocalDatePipe, PathPipe, TextPipe],
  templateUrl: './writing.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Writing {
  protected readonly published = ARTICLE.published;
}
