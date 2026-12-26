# tomloughlin.eu

The 2026 site. Static files are in `public/`. A small Cloudflare Worker in `src/` serves them, puts the Mixpanel settings into the page, and notes AI agent visits.

## Deploy

Run `npx wrangler@latest deploy` in this folder. The first time, it opens a browser so you can sign in to Cloudflare.

## Settings (all optional, set on the Worker in Cloudflare)

| Name | What it does |
| --- | --- |
| `MIXPANEL_TOKEN` | Turns tracking on, in the page and on the server. It is the public project token, not the API secret |
| `MIXPANEL_HOST` | `https://api.mixpanel.com` for a US project. The default is the EU host |
| `RESEND_API_KEY`, `NOTIFY_TO`, `NOTIFY_FROM` | Emails you when an AI agent visits. One email per agent in six hours |

## What Mixpanel receives

Every event carries `visitor`: `human`, `automated browser` or `agent`.

- People: Page Viewed, Section Viewed, Section Read (seconds), Job Opened, Case Study Viewed, Recommendation Viewed, Service Selected, Contact events, Page Left and more.
- Agents and crawlers: Agent Visit, sent by the Worker, with `agent`, `kind` and `path`. These never run the page's code, so only the server can see them.
- Anything a visitor looked at also carries `item_type` and `item`. One chart can rank it all.

No cookies, no stored id, no IP address. Form text and search text are never sent. Browsers that ask not to be tracked are left alone.

## Chat

"Ask about Tom" answers from `public/llms.txt` with Workers AI. Edit that file to change what it knows.
Each visitor gets 12 questions in ten minutes. Set `CHAT_MODEL` to try another model.

### Saved questions

Off until the Worker has a D1 database called `DB`. Then each question and answer is saved for 30 days, and the chat says so before anyone types.

1. `npx wrangler@latest d1 create chat-log --jurisdiction eu --binding DB --update-config`
2. `npx wrangler@latest secret put CHAT_KEY` and type a long password (16 characters or more). Keep it in your password manager.
3. `npm test`, then `npx wrangler@latest deploy`

Read them at `/questions`. The user name can be anything. The password is `CHAT_KEY`. Open that page in each browser you test with: its later questions then count as tests.

- Hidden before saving: emails, phone numbers and LinkedIn links. Names can still get through.
- Never saved: IP address, visitor id. Browsers with Global Privacy Control on are not saved at all.
- Mixpanel gets `Chat Topic` with `topic`, `answered` and `asker` (`visitor`, `test` or `agent`). It never gets the words.
- Old entries are deleted every night. Cloudflare can restore a D1 database for some days after that (Time Travel).
- To switch it off, remove `d1_databases` from `wrangler.jsonc` and deploy.

## Languages on the case studies and article

The old site serves those pages. The Worker adds `public/local.js` to them. To change a text, edit `languages/strings.txt`, then run `cd languages && python3 build.py`.
Run every check with `npm test`.

## Security

- The Worker serves only the files it knows. Anything else gets a 404.
- A content policy lets the page load code, fonts and pictures from this site only. It may talk to this site and Mixpanel, nothing else.
- Fonts are in `public/fonts`. No request goes to Google.
- The page cannot be framed by another site. HTTPS is enforced for a year.
- The hello address is capped at 20 notes in ten minutes. Emails are capped at one per agent in six hours.
- No secret is in this repo. Keys live in the Worker's settings.

## Test

`node test/agents.mjs`
