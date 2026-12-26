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

## Words and languages

Every text is in `src/app/content/{language}.json`, one flat list of messages per language. All 12 files have the same keys in the same order.

- **Keys** say where a text is used and what it is for: `home.contact.form.name.label`. They never repeat the English words. A number in a key is a place in a list. A word is under `common` only when it means the same everywhere.
- **Values** are [ICU messages](https://unicode-org.github.io/icu/userguide/format_parse/messages/): `{place}, {distance, number} km from my desk`. Bold words are `<strong>…</strong>`; code and links are named gaps such as `{resolve}`. Write an apostrophe as `''` or use `’`.
- In a template: `{{ 'home.hero.greeting' | t }}`. In a page function: `locale.text(key)`, or `locale.parts(line)` for a sentence with bold words, code or links. No translation is ever read as HTML.
- A wrong key, or a missing or misspelled value, stops the build. A message with a new gap is also added to `ARGUMENTS` in `content.ts`.
- `core/i18n/message.ts` is the only app file that knows the ICU library. The library is not shipped.

`public/stage.js` writes some English texts itself and translates them on the page. `tools/i18n.mjs` makes `public/i18n/` for it from the language files, before every build and `npm start`. It holds only the messages stage.js can need. Do not edit it; it is not in git.

## Commands

    npm ci
    npm run build
    npm test
    npm run look      # after a build: http://127.0.0.1:8780
    npm run storybook # every part by itself: http://localhost:6006
    npm run build-storybook

A story is a `.stories.ts` file beside its component. Its words come from the real content, and the toolbar changes the language. `.storybook/` holds the shared parts.

`npx wrangler deploy` goes to a separate preview, not to tomloughlin.eu. `./live.sh` tests, asks, replaces the live site and checks it. It only runs for a person at a keyboard, on a `master` that matches GitHub. `./live.sh --undo` brings the version before it back.

## Known gaps

- `public/stage.js` is one large plain script. Move it into components one part at a time.
- `public/stage.js` still writes English and finds the translation by the English words. When a part moves into a component, use its keys instead.
- In English only, on purpose: the dialog for AI agents, the prepared email to Tom and the not-found page.
- The translations, those of the recommendations too, were written by an AI. No native speaker has read them yet.
- The favicon and touch icon still come from the old site, so the preview does not have them.
- `home.css` is still one 52 KB file in the old order. Split it per section when the home page can be compared with the live one.
- The Worker's chat and visit files are the ones from the current site, still in JavaScript.
- Visit counts name some buttons and form choices in the language of the page, not in English.
