import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import type { SitePath } from '@content/site';
import { LanguageBar } from './language-bar';

export interface Link { readonly href: string; readonly label: string }
/** What a case study and an article have in common. */
export interface Reading {
  readonly path: SitePath;
  readonly title: string;
  readonly summary: string;
  readonly tags: readonly string[];
  readonly back: Link;
  readonly contact: Link;
}

/** The frame of a page made for reading. The page itself fills the slots: eyebrow, facts and story. */
@Component({
  selector: 'app-reading-layout',
  imports: [LanguageBar],
  templateUrl: './reading-layout.html',
  styleUrl: './reading-layout.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReadingLayout {
  readonly reading = input.required<Reading>();
  readonly tint = input<string>();
}
