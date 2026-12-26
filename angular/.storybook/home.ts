import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, ViewEncapsulation } from '@angular/core';
import { componentWrapperDecorator, moduleMetadata, type Parameters } from '@storybook/angular-vite';

/** Gives one part of the home page the styles that HomePage has on the site. A part that is a dialog is shown open. */
@Component({
  selector: 'story-home-frame',
  template: '<ng-content />',
  styleUrl: '../src/app/features/home/styles/home.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HomeFrame {
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      host.querySelector('dialog')?.showModal();
      // the chat is a plain section: `hidden` and the class `in` keep it closed
      const chat = host.querySelector<HTMLElement>('section[role=dialog]');
      chat?.removeAttribute('hidden');
      chat?.classList.remove('in');
    });
  }
}

export const homeFrame = [moduleMetadata({ imports: [HomeFrame] }), componentWrapperDecorator(HomeFrame)];

/** Says on the docs page what a story cannot show, because public/stage.js makes it on the site. */
export const madeByScript = (what: string): Parameters => ({ docs: { description: { story: `Partly empty here. On the site, public/stage.js adds ${what}. See the whole home page for the finished result.` } } });
