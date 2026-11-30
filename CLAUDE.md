# Custom Google review sites (Option C): playbook for Claude

This repo is the master copy and the instructions for building a **custom review site** for a
client of **The Growth Step** (a small agency in Maharashtra, India, that sells QR + NFC
"review us on Google" standees to local shops). When the user says something like
"make a custom site for this shop: <Google Maps link>, <phone>, <Instagram>", follow this file.

- `template/` holds the working site. Copy it for every new client; don't build from scratch.
- `docs/clients.md` lists every client site built so far, with its links. Update it.
- `README.md` is the same story for humans, in plain English.

The user is not a developer. Explain in short, plain English, give links they can tap, and do
the technical steps yourself.

## Two products (know which one you're on)

| | Option B: ready-made cards | Option C: custom site (this repo) |
|---|---|---|
| What | Pre-printed numbered cards, `go.thegrowthstep.workers.dev/c/0001` | A site designed for one client: logo, theme, chips, map, story |
| Code | separate repo `review-cards` (Cloudflare Worker + D1, admin page) | `template/` here, one copy/repo per client |
| Review flow | One button straight to Google's review box | Customer rates, taps chips, gets a draft in their own words, copies it, posts on Google |
| Setup | Activate a card in the admin page, no code | Build, deploy, make print pack |

A ready-made card can later point to a custom site without reprinting: in the `review-cards`
admin, activate the card with **Custom page (C)** and the C site's link.

## What the page does

1. Customer scans the QR or taps the NFC on the standee and lands on the shop's page.
2. Taps a star rating and short phrases ("chips") about what they liked or didn't. The rating card
   is highlighted (badge, waving stars, "Tap a star to start") and all chips are visible from the start,
   before any star is tapped. There is no "Write" button and no free-text box.
3. As soon as there's a star and at least one pick, a draft review writes itself below, built only
   from their choices (template composer in the browser; optional AI rewording with Claude if an
   API key is set), and rewrites when they change a pick or language, unless they edited it.
   A floating "Your review is ready ↓" button appears until the draft is on screen.
4. **Post on Google** copies the text and opens Google's review box for that shop
   (`https://search.google.com/local/writereview?placeid=<Place ID>`). They paste and post.
5. Below: WhatsApp, Call, Instagram, Facebook, website, Save contact, address, embedded map,
   and optional "about us" cards.

Rules that keep this honest. Never break them, even if asked:
- The customer always writes or chooses their own review. Never post or prefill fake reviews,
  never add a "5-star phrase bank" that ignores what the customer picked.
- Every rating can reach Google. Low ratings also get a "tell the owner on WhatsApp" option,
  but the Google button never disappears (hiding it for unhappy customers is review gating,
  which Google forbids).
- Chips must include `bad` options too, so unhappy customers can say so.
- Only put facts on the page that the client confirmed or that are on their own website or
  Google listing. For lawyers and doctors: remind customers not to share case or health details.

### On hold (don't build unless the user asks)

- A "write it yourself, go straight to Google" link on the page, for customers who don't want a
  draft. Tried under the stars (risk of accidental taps), then as a text link at the bottom of
  the rating card. The user wants to rethink where and whether to show it. Earlier version:
  commit `fb249e8` in this repo.

## What to ask the user for

Ask only for what's missing:
1. **Google Maps share link** of the shop: Google Maps app → the shop → **Share** → **Copy link**
   (`https://maps.app.goo.gl/...`). `share.google/...` and Google Search links usually don't
   contain the shop. If that's all they have, ask for the Maps app link.
2. Shop name, phone, WhatsApp number (often the same), Instagram/Facebook/website if any, address.
3. What they sell (becomes categories and chips) and anything special (languages, "since 1998", owner's name).
4. Logo (optional, SVG or PNG). Colour preference (otherwise pick a theme that suits the trade).
5. The GitHub repo to use for this client (the user creates an empty one) and the site name,
   e.g. `sharmasweets`, which becomes `https://sharmasweets.thegrowthstep.workers.dev`.

The client's own website (if any) is a good source for phone, address, hours, about text.

## Build a new client site

```bash
cp -r template/ ../<client-repo>/     # or copy into the client's empty repo
cd ../<client-repo>
npm install
npm run placeid -- "https://maps.app.goo.gl/..."   # prints the Place ID (ChIJ...) and review link
npm run new -- <slug> "<Shop Name>" <theme>        # creates businesses/<slug>.json
```

Then:
1. Fill in `businesses/<slug>.json` (see `businesses/example-shop.json` for every field):
   - `googlePlaceId`: the `ChIJ...` from `npm run placeid`. Record where it came from in `_reviewLinkNote`.
   - `contact`: phone `+91XXXXXXXXXX`, whatsapp `91XXXXXXXXXX` (digits only), full https links.
   - `categories` (what they sell, each with `good`/`bad` chips) and `general` chips.
     Chips: under 40 characters, **no commas**, natural phrases a customer would say.
   - `theme`: `ivory` (light, warm), `noir` (dark, premium), `steel` (cool, industrial),
     `leather` (brown, craft). Optional `colors` overrides.
   - `languages`: `["en"]`, or `["en", "hinglish"]` (one language hides the switch). Hindi script also exists.
   - `map.query` for the embedded map; `sections` for short "about" cards.
   - `logo`: put the file in `logos/` and set `"logo": "logos/<file>"`; `"showName": false` if the logo shows the name.
   - Delete `businesses/example-shop.json` in the client copy.
2. `config.js`: `window.DEFAULT_BUSINESS = "<slug>";`
3. `wrangler.jsonc`: `"name": "<site-name>"`. Lowercase letters, digits and dashes only.
   It must match the Worker name in Cloudflare.
4. `npm run check` (must show ✓), then `npm run dev` → http://localhost:3000 and test on a phone-size
   screen: rate, tap chips, write, Post opens the right shop on Google, all buttons work,
   no horizontal scroll, no console errors.
5. Open `https://search.google.com/local/writereview?placeid=<ID>` once and check the shop name.
6. Update the client repo's `README.md` (shop, Place ID source, site name, URL) and `docs/clients.md` here.

## Deploy on Cloudflare (preferred host)

Cloudflare's free plan allows commercial use and has no bandwidth cap. Vercel Hobby is
non-commercial, so new clients go on Cloudflare. Use the agency's own Cloudflare account
(the one the user logs in to with the business email). Its workers.dev subdomain is **`thegrowthstep`**, so a
Worker named `sharmasweets` is live at `https://sharmasweets.thegrowthstep.workers.dev`.

**Way 1: from GitHub (auto-deploy on every push).** The user does this in the dashboard:
Workers & Pages → Create → Import a repository → pick the client repo →
Project name = the `name` in `wrangler.jsonc`, Build command `npm run build:cf`,
Deploy command `npx wrangler deploy` → Deploy. Every push to the main branch redeploys.

**Way 2: directly from a Claude session (use when GitHub isn't available).**
- Log in with the `cf` CLI (per the user's global rule: use `cf` unless the project has a Wrangler
  config; this project has one, so Wrangler commands are fine for deploys). In the Claude cloud
  sandbox, Node needs `NODE_USE_ENV_PROXY=1` for network access.
- `cf` stores an OAuth token in `~/.config/cloudflare/config/default.json` (`oauth_token`);
  run any `cf` command (e.g. `cf whoami`) first so it refreshes, then:
  ```bash
  export CLOUDFLARE_API_TOKEN=$(python3 -c "import json;print(json.load(open('$HOME/.config/cloudflare/config/default.json'))['oauth_token'])")
  export CLOUDFLARE_ACCOUNT_ID=<from cf whoami>
  npm run build:cf
  npx wrangler@4 deploy
  ```
- Never put tokens or keys in commands, files, commits or chat.
- Before creating a Worker, list existing ones so you don't overwrite another client's site.

**Optional AI wording.** Without a key the page works fully (template drafts). To enable:
`npx wrangler@4 secret put ANTHROPIC_API_KEY` with the value from stdin (never as an argument,
never ask the user to paste it in chat; ask them to add it in the dashboard under
Worker → Settings → Variables and Secrets). Optional `CLAUDE_MODEL`; the cheapest current model is plenty.

**Test the live site** on a phone-size browser: the page loads, the shop name is right,
Post opens Google's review box for this shop, WhatsApp/Call/Instagram/Directions/Save contact work.
In the Claude cloud sandbox, the environment's network allowlist may need the new
`<name>.thegrowthstep.workers.dev` host before you can open it.

**Custom domain later.** `thegrowthstep.com` is registered at Hostinger. To use
`<client>.thegrowthstep.com`, the domain's DNS has to move to Cloudflare first
(add the site in Cloudflare, change nameservers at Hostinger). Then add a Custom Domain on the
Worker. Decide this before printing, because printed links can never change.

## Print pack for the manufacturer

Once the site is live:
```bash
npm install --no-save playwright && npx playwright install chromium   # first time only
npm run vendor -- https://<name>.thegrowthstep.workers.dev/ "<Shop Name>"
```
This makes `print/<Shop-Name>-vendor-pack.zip`: 4×4 in and 4×6 in standee PDFs (exact size and
3 mm bleed) from `/qr.html`, previews, the QR as SVG and 1200 px PNG, and `LINK-for-QR-and-NFC.txt`.
Check that it prints no "TEXT OVERFLOWS" warning and that the QR in each PDF scans to the live link.

Tell the user to tell the manufacturer:
- Use our QR file as it is. **No dynamic QR**, no short links. The printed link must never change.
- NFC: NTAG213/215, write the same link as a URL record, test, then lock. On-metal tag if the stand is metal.
- Send one sample before printing in bulk.
The standee page itself is `/qr.html` (`?nfc=1&size=4x4` or `size=4x6`, `&bleed=1`).
Don't use the Google "G" logo on print designs unless the user decides to.

## Things that went wrong before (avoid them)

- `share.google/...` and Google Search links don't contain the shop. Ask for a Maps app share link.
- `maps.app.goo.gl` links must be followed: `npm run placeid` does this. A long Maps link with
  `0x...:0x...` in it works too.
- Worker names must be lowercase (`change-me-client-name` style), or Wrangler refuses the config.
- The Worker name in the dashboard and `wrangler.jsonc` must match, or deploys go to a new Worker.
- Don't put numbers (1, 2, 3) near the stars: customers read them as star ratings.
- Changes for one client must never be copied into other clients' repos unless the user asks.
- Keep each change small and confirm what the user asked; when unsure which client, ask.
- The GitHub account `varadTheDeveloper` was flagged by GitHub on 28 Nov 2026, which blocked all
  app access. If GitHub refuses access, deploy directly (Way 2) and give the user a zip backup
  of the code, because the Claude sandbox is temporary.

## Project layout (template/)

```
index.html              review page (markup and themes)
assets/app.js           page logic: rating, chips, drafts, copy and open Google, vCard
assets/composer.js      template drafts (no AI), also the fallback when AI fails
assets/vendor/qrcode.js QR generator (MIT), served locally
businesses/<slug>.json  one file per shop: everything shown on the page
logos/                  shop logos
config.js               which business this deployment shows
qr.html                 printable standee (A5, 4x4, 4x6, NFC spot)
api/draft.js            Vercel function for optional AI drafts
functions/api/draft.js  same for Cloudflare; lib/review-prompt.js is shared
worker/index.js         Cloudflare Workers entry: static files + /api/draft
wrangler.jsonc          Cloudflare Worker config (name!)
scripts/                dev server, config check, new business, place ID, build, vendor pack
```

`POST /api/draft` validates rating, category and chips against the business file, caps the
note at 400 characters and treats it as data, rate-limits per IP, and falls back to the template
composer on any failure, so customers always get a draft.
