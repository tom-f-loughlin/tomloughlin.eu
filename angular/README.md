# tomloughlin.eu in Angular

**Status: the home page is complete for local use.** Its contact section is a component. Its script (drawings, search, chat, game) is `public/stage.js`, carried over from the 2026 site; `tools/finish.mjs` adds it to the built home pages. Check it on the preview before any live deploy.

## Read it in this order

1. `src/app/app.routes.ts`: every page of the site.
2. `src/app/core/page/page.ts`: the one path every page takes.
3. `src/app/features/case-study/`: a full example. `case-study.ts` is the logic, `case-study-page.ts` and `.html` only show it.
4. `src/app/core/seo/`: what search engines read.
5. `worker/index.js`: addresses, redirects and safety headers.
6. `test/`: what is checked, and how.

## Folders

| Folder | Job | May use |
| --- | --- | --- |
| `src/app/content` | Words and facts. No Angular. | nothing |
| `src/app/core` | Language, search data, page loading | content |
| `src/app/shared` | Parts used by more than one page | content, core |
| `src/app/features` | One folder per page. Never uses another feature. | content, core, shared |
| `worker` | The Cloudflare Worker | the language list and site address in content |

`test/architecture.mjs` stops the tests when a file breaks these rules.

## How a page is made

The route loads the language, then calls a plain function: `(locale, slug) => { seo, view }`. The search data goes into the head. The component gets `view` as its only input. Pages are built as finished HTML. `tools/finish.mjs` takes out the Angular code, because no page needs it. Only the home page runs scripts: `public/d3-lite.js` and `public/stage.js`.

## Commands

    npm ci
    npm run build
    npm test
    npm run look      # after a build: http://127.0.0.1:8780
    npm run storybook # every part by itself: http://localhost:6006
    npm run build-storybook

A story is a `.stories.ts` file beside its component. Its words come from the real content, and the toolbar changes the language. `.storybook/` holds the shared parts.

`npx wrangler deploy` goes to a separate preview, not to tomloughlin.eu. Only `--env live` replaces the live site.

## Known gaps

- `public/stage.js` is one large plain script. Move it into components one part at a time.
- The favicon and touch icon still come from the old site, so the preview does not have them.
- `home.css` is still one 52 KB file in the old order. Split it per section when the home page can be compared with the live one.
- The Worker's chat and visit files are the ones from the current site, still in JavaScript.
- In `src/app/content/portfolio.ts`, jobs and quotes are typed, but the home page does not render them in HTML yet.
