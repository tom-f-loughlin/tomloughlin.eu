import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Slot } from '@content/article';

export type Part = { readonly text: string; readonly bold: boolean } | Slot;

/** 'A **bold** word and {0}' as parts, so no translation is ever read as HTML. */
export const partsOf = (source: string, slots: readonly Slot[] = []): readonly Part[] =>
  source.split('**').flatMap((run, i) =>
    run.split(/(\{\d+\})/).filter(Boolean).map((piece): Part => {
      const slot = /^\{(\d+)\}$/.exec(piece);
      if (!slot) return { text: piece, bold: i % 2 === 1 };
      const found = slots[Number(slot[1])];
      if (!found) throw new Error(`No value for ${piece} in: ${source}`);
      return found;
    }),
  );

@Component({
  selector: 'app-rich-text',
  template: `@for (part of parts(); track $index) {@if ('code' in part) {<code>{{ part.code }}</code>} @else if ('link' in part) {<a [href]="part.link">{{ part.label }}</a>} @else if (part.bold) {<strong>{{ part.text }}</strong>} @else {{{ part.text }}}}`,
  styles: ':host { display: contents }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichText {
  readonly text = input.required<string>();
  readonly slots = input<readonly Slot[]>();
  protected readonly parts = computed(() => partsOf(this.text(), this.slots()));
}
