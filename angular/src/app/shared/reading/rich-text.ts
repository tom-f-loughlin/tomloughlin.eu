import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Part } from '@core/i18n/message';

/** Shows the parts of a message as text, bold words, code and links. */
@Component({
  selector: 'app-rich-text',
  template: `@for (part of parts(); track $index) {@if ('code' in part) {<code>{{ part.code }}</code>} @else if ('link' in part) {<a [href]="part.link">{{ part.label }}</a>} @else if (part.bold) {<strong>{{ part.text }}</strong>} @else {{{ part.text }}}}`,
  styles: ':host { display: contents }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichText {
  readonly parts = input.required<readonly Part[]>();
}
