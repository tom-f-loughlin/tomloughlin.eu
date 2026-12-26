# Rules for every AI agent

## Only Tom deploys

A deploy replaces the site that people see. Tom does it himself, in his own terminal.

- Never run `./live.sh` or `./live.sh --undo`, and never answer its question for him.
- Never run `wrangler deploy` or `wrangler rollback`, in any folder. In the top folder, `wrangler deploy` and `npm run deploy` put the old site on tomloughlin.eu without asking.
- Never change the Worker, its settings or its secrets in Cloudflare another way.
- A request to deploy is not an exception: give Tom the command to run.

You may run `./live.sh --check` in `angular/`, and `wrangler deploy --dry-run`. Neither sends anything.
