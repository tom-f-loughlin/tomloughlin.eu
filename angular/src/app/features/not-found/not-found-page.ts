import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-not-found-page',
  template: `
    <main>
      <h1>This page isn’t here.</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <nav aria-label="Where to go"><a href="/">Go to the home page</a><a href="/#work">See my work</a><a href="/writing/ai-needs-closed-worlds">Read the article</a></nav>
    </main>
  `,
  styleUrl: './not-found-page.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {}
