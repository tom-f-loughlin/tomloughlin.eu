import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { ReadingLayout } from '@shared/reading/reading-layout';
import type { CaseStudyView } from './case-study';

@Component({
  selector: 'app-case-study-page',
  imports: [ReadingLayout],
  templateUrl: './case-study-page.html',
  styleUrl: './case-study-page.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyPage {
  readonly view = input.required<CaseStudyView>();
}
