# Custom sites built so far (Option C)

Update this table every time a site is built, moved or changed.

| Client | GitHub repo | Live site | Host | Place ID | Notes |
|---|---|---|---|---|---|
| KISNA Diamond & Gold Jewellery, Jalna | `Automation-` | https://kisna-jalna-review.vercel.app/ | Vercel | `ChIJxeuqZmZZ2jsROGIrhbrqlYU` | slug `kisna-jalna`, theme ivory, phone +91 82087 96613 |
| JODA Kolhapuri, Bajirao Road (Pune) | `PrasadAi` | https://pras-rust.vercel.app/ | Vercel | `ChIJkRrfWWTBwjsRIzIasaCESTQ` | slug `joda-bajirao-road`, theme leather, phone +91 70208 61805 |
| JODA Kolhapuri, Pimpri-Chinchwad | `PrasadAi` | https://pras-rust.vercel.app/?b=joda-pimpri | Vercel | `ChIJiyOvWtO5wjsR-7Hf2__WeGU` | same repo as above, second store |
| Renuka Stamps & Printers, Narhe (Pune) | `Stamp` | https://renukastamps.thegrowthstep.workers.dev/ | Cloudflare Worker `renukastamps` | `ChIJIbXvbteVwjsRXUzWwIoLr9E` | slug `renuka-stamps`, theme steel. Old copy also on https://renukastamps.vercel.app/. An unused duplicate Worker `renukastamp` exists; delete only with the user's OK |
| Lexauraa Law Firm, Jalna | `Lexauraa_` | not deployed yet | planned: Cloudflare Worker `lexauraa` | `ChIJLcAUzi1X2jsRDponPGalMz0` | slug `lexauraa`, theme noir, English + Hinglish, "don't share case details" |
| Lifetree Hospital, Maan (Hinjawadi, Pune) | not on GitHub yet (local copy only) | https://lifetreehospital.thegrowthstep.workers.dev/ | Cloudflare Worker `lifetreehospital` (deployed directly) | `ChIJs6TGZAC7wjsREhNYFErai7w` | slug `lifetree-hospital`, new navy and teal `clinic` theme (index.html and qr.html in that repo), round logo. **Direct review mode** (`"directReview": true`): one button straight to Google's review box, no stars/chips/draft, Directions link, no map, English only (the "don't share medical details" note was removed at the hospital's request). 9 departments from the Google listing are still in the business file (unused in direct mode). Reception +91 93255 14481 (Call, Save contact), Instagram lifetree_hospital, Facebook page; no WhatsApp yet. "Our services" card lists the 9 departments |

All repos are under the GitHub account `varadTheDeveloper`, branch `ccr-38ee7393-5a7f39` holds the
latest work where it isn't merged yet. A full code backup zip (all repos with history) was given
to the user on 28 Nov 2026 while the GitHub account was flagged.

## Ready-made cards (Option B), for reference

Repo `review-cards`, live at https://go.thegrowthstep.workers.dev (admin at `/admin`, PIN known
to the user; never write it in a repo). Cloudflare Worker `go` + D1 database `review-cards`.
First batch: cards 0001–0010 (0001–0005 white, 0006–0010 black, "Review & Connect" design).
The B page footer says "by The Growth Step · 82371 73149" (WhatsApp link). No UPI on any page.
