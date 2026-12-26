#!/bin/bash
# Puts this version on tomloughlin.eu. Nothing goes live before you type "live".
# Only a person deploys, and only what is on master on GitHub.
#
#   ./live.sh          test, ask, deploy, check
#   ./live.sh --check  test only, deploy nothing. Works on any branch
#   ./live.sh --undo   bring back the version that was live before
set -euo pipefail
cd "$(dirname "$0")"
SITE=https://tomloughlin.eu NAME=tomloughlin-site BEFORE=.live-before
wrangler() { WRANGLER_HIDE_BANNER=true npx --yes wrangler@4.177.0 "$@"; }
say() { printf '\n== %s\n' "$*"; }
stop() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }
live_version() { wrangler deployments list --name "$NAME" --json | node -e "
  const all = JSON.parse(require('fs').readFileSync(0, 'utf8')).sort((a, b) => a.created_on.localeCompare(b.created_on)), { versions } = all.at(-1);
  if (versions.length !== 1) throw new Error('two versions are live at once');
  console.log(versions[0].version_id);"; }

if [ "${1:-}" = --undo ]; then
  [ -s "$BEFORE" ] || stop "no earlier version is noted in $BEFORE. Choose one in Cloudflare: Workers, $NAME, Deployments."
  say "Bringing back version $(cat "$BEFORE")"
  wrangler rollback "$(cat "$BEFORE")" --name "$NAME" --message "Undo the Angular site"
  exit
fi

if [ "${1:-}" != --check ]; then
  [ -t 0 ] || stop "only a person at a keyboard can deploy. To test: ./live.sh --check"
  branch=$(git branch --show-current)
  [ "$branch" = master ] || stop "this is ${branch:-not a branch}, and only master goes live. Run: git switch master"
  git fetch --quiet origin master || stop "GitHub did not answer, so nobody can tell if this copy is up to date."
  [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] || stop "this copy of master is not the one on GitHub. Run: git pull. If you have commits of your own, put them in a pull request first."
fi

say "1. Build and test (about a minute)"
[ -z "$(git status --porcelain -- .)" ] || stop "there are changes that are not committed."
[ -d node_modules ] || npm ci
npm run build
npm test

say "2. Try both deploys without sending anything"
for config in "--config wrangler.counter.jsonc" "--env live"; do
  out=$(wrangler deploy $config --dry-run 2>&1) || stop "$out"
  if grep -q "Unexpected fields" <<<"$out"; then stop "$out"; fi
done
echo "Both are fine."
[ "${1:-}" != --check ] || { say "Checked. Nothing was deployed."; exit; }

say "3. Go live"
wrangler whoami | grep -iE "logged in|account" || stop "run: npx wrangler login"
before=$(live_version)
echo "Live now:  $before"
echo "Goes live: $(git log -1 --format='%h %s')"
read -r -p "Type live to replace $SITE: " answer
[ "$answer" = live ] || stop "nothing was deployed."
echo "$before" > "$BEFORE"
wrangler deploy --config wrangler.counter.jsonc
wrangler deploy --env live --message "Angular site $(git log -1 --format=%h)"

say "4. Check $SITE"
sleep 10
bad=0
check() { if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "BAD  $1: $2, expected $3"; bad=1; fi; }
code() { curl -s -m 30 -o /dev/null -w '%{http_code}' "$@" || true; }
holds() { if curl -s -m 30 "$SITE$1" | grep -q "$2"; then echo yes; else echo no; fi; }
for page in / /de /ja /hockey /case-studies/offline-retail-sync /case-studies/offline-retail-sync/ /writing/ai-needs-closed-worlds /writing/ai-needs-closed-worlds/ /favicon.svg /llms.txt; do check "$page" "$(code "$SITE$page")" 200; done
check "unknown page" "$(code "$SITE/no-such-page")" 404
check "no second address" "$(curl -s -m 30 https://tomloughlin-site.tom-f-loughlin.workers.dev/ | grep -c '<app-home-page' || true)" 0
check "www moves" "$(code https://www.tomloughlin.eu/)" 301
check "new home page" "$(holds / '<app-home-page')" yes
check "open to search engines" "$(curl -sI -m 30 "$SITE/" | grep -ci 'x-robots-tag' || true)" 0
check "sitemap in robots.txt" "$(holds /robots.txt "Sitemap: $SITE/sitemap.xml")" yes
check "chat" "$(code -H 'Content-Type: application/json' -d '{"messages":[{"role":"user","content":"Where is Tom based?"}],"notice":false,"automated":true}' "$SITE/api/chat")" 200
if holds /robots.txt "Cloudflare Managed" | grep -q yes; then echo "note Cloudflare still adds its rules against AI training to robots.txt."
else echo "note Cloudflare no longer adds its rules against AI training. robots.txt now lets GPTBot and ClaudeBot in."; fi
[ "$bad" = 0 ] || stop "something is wrong. To go back: ./live.sh --undo"
say "Live and working. To go back at any time: ./live.sh --undo"
