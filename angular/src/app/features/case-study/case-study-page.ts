import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { TextPipe } from '@core/i18n/pipes';
import { ReadingLayout } from '@shared/reading/reading-layout';
import type { CaseStudyView } from './case-study';

@Component({
  selector: 'app-case-study-page',
  imports: [ReadingLayout, TextPipe],
  templateUrl: './case-study-page.html',
  styleUrl: './case-study-page.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyPage {
  readonly view = input.required<CaseStudyView>();
}
