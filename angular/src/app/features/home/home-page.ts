import { TextPipe } from '@core/i18n/pipes';
import { afterNextRender, ChangeDetectionStrategy, Component, DOCUMENT, inject, ViewEncapsulation } from '@angular/core';
import { About } from './sections/about/about';
import { AgentsDialog } from './sections/agents-dialog/agents-dialog';
import { BriefDialog } from './sections/brief-dialog/brief-dialog';
import { Career } from './sections/career/career';
import { Chat } from './sections/chat/chat';
import { Contact } from './sections/contact/contact';
import { Hero } from './sections/hero/hero';
import { HockeyDialog } from './sections/hockey-dialog/hockey-dialog';
import { Impact } from './sections/impact/impact';
import { Method } from './sections/method/method';
import { PlaceDialog } from './sections/place-dialog/place-dialog';
import { QuestDialog } from './sections/quest-dialog/quest-dialog';
import { SearchDialog } from './sections/search-dialog/search-dialog';
import { Services } from './sections/services/services';
import { SiteHeader } from './sections/site-header/site-header';
import { Words } from './sections/words/words';
import { Work } from './sections/work/work';
import { Writing } from './sections/writing/writing';

@Component({
  selector: 'app-home-page',
  imports: [About, AgentsDialog, BriefDialog, Career, Chat, Contact, Hero, HockeyDialog, Impact, Method, PlaceDialog, QuestDialog, SearchDialog, Services, SiteHeader, Words, Work, Writing, TextPipe],
  template: `
    <a class="skip" href="#main">{{ 'home.skipToContent' | t }}</a>
    <app-site-header />
    <svg id="thread" aria-hidden="true"></svg>
    <main id="main">
      <app-hero /><app-impact /><app-services /><app-method /><app-work /><app-about /><app-career /><app-words /><app-writing />
    </main>
    <app-contact />
    <app-search-dialog /><app-place-dialog /><app-brief-dialog /><app-agents-dialog /><app-quest-dialog /><app-hockey-dialog /><app-chat />
    <!-- public/stage.js draws in these: the component outlines, the confetti and the short messages -->
    <div id="xr" aria-hidden="true"></div><canvas id="fx" hidden aria-hidden="true"></canvas>
    <div id="toast" class="glass" role="status" hidden><span></span><button type="button"></button></div>
  `,
  styleUrl: './styles/home.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  constructor() {
    const document = inject(DOCUMENT);
    // Only `ng serve` gets here: built pages ship no Angular, and tools/finish.mjs adds the same two scripts.
    afterNextRender(() => {
      for (const src of ['/d3-lite.js', '/stage.js']) document.body.append(Object.assign(document.createElement('script'), { src, async: false }));
    });
  }
}
