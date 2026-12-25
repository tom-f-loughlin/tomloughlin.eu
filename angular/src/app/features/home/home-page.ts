import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { About } from './sections/about/about';
import { AgentsDialog } from './sections/agents-dialog/agents-dialog';
import { BriefDialog } from './sections/brief-dialog/brief-dialog';
import { Career } from './sections/career/career';
import { Chat } from './sections/chat/chat';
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
  imports: [About, AgentsDialog, BriefDialog, Career, Chat, Hero, HockeyDialog, Impact, Method, PlaceDialog, QuestDialog, SearchDialog, Services, SiteHeader, Words, Work, Writing],
  template: `
    <app-site-header />
    <main id="main">
      <app-hero /><app-impact /><app-services /><app-method /><app-work /><app-about /><app-career /><app-words /><app-writing />
    </main>
    <app-search-dialog /><app-place-dialog /><app-brief-dialog /><app-agents-dialog /><app-quest-dialog /><app-hockey-dialog /><app-chat />
  `,
  styleUrl: './styles/home.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {}
