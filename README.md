# Google review sites — how we make them

This is The Growth Step's master copy for **custom review sites (Option C)**: the
page a customer opens after scanning the QR code or tapping the NFC on a shop's standee.

- **`template/`** is the working site. Every new client starts as a copy of it.
- **`CLAUDE.md`** is the full step-by-step guide. Claude reads it automatically, so in a new
  Claude session you can just say: *"Make a custom review site for this shop"* and give the details.
- **`docs/clients.md`** lists every client site we've made, with links.

## What to give Claude for a new client

1. The shop's **Google Maps link**: Google Maps app → the shop → **Share** → **Copy link**.
2. Shop name, phone / WhatsApp, Instagram / Facebook / website, address.
3. What they sell, and anything special (languages, owner's name, "since 1998").
4. Logo if they have one. A colour preference if they have one.
5. An empty GitHub repo for the client, and the site name you want
   (e.g. `sharmasweets` → `https://sharmasweets.thegrowthstep.workers.dev`).

## What Claude does

1. Reads the shop's Google ID out of the Maps link, so "Post on Google" opens that exact shop.
2. Fills in the shop's details, review phrases, colours, map and "about" text.
3. Tests it on a phone-size screen.
4. Puts it online on Cloudflare (free, allowed for business use).
5. Makes the print files for the manufacturer: 4×4 and 4×6 inch standees with the QR code,
   the link for the NFC chip, and instructions.

## What the customer sees

Stars → tap what they liked (or didn't) → a review in their own words → **Post on Google**
(copies the text and opens Google's review box) → paste and post. Below: WhatsApp, Call,
Instagram, Directions, Save contact, map and the shop's story.

Every customer writes their own honest review, and unhappy customers can still post on Google.
That keeps the shop safe with Google's rules.
