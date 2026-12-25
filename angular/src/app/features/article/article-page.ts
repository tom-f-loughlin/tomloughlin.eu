import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { ReadingLayout } from '@shared/reading/reading-layout';
import { RichText } from '@shared/reading/rich-text';
import type { ArticleView } from './article';

@Component({
  selector: 'app-article-page',
  imports: [ReadingLayout, RichText],
  templateUrl: './article-page.html',
  styleUrl: './article-page.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlePage {
  readonly view = input.required<ArticleView>();
}
