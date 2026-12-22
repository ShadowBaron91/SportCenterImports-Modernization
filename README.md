# Sport Center Imports — Modernized Website POC

A detailed proof of concept for a modernized [sportcenterimports.com](https://www.sportcenterimports.com):
a fast, mobile-first static site (no build step) that carries over **every page and CTA from the current
site** while fixing its biggest lead leaks — no online test-drive scheduling, sparse inventory cards,
and long single-page forms.

Built to show the owner what's possible. **All forms run in demo mode**: they validate, save to the
browser's `localStorage`, and show a success screen summarizing exactly what the dealership would
receive. Nothing is sent anywhere.

## Run it locally

```bash
cd sport-center-imports-poc
python3 -m http.server 8000
# open http://localhost:8000
```

Any static file server works. There is no build step and no dependencies — just HTML, CSS, and
vanilla JS with hash routing (`#/inventory`, `#/vehicle/2`, …) so deep links work on GitHub Pages.

## Publish the demo (GitHub Pages)

The repo is currently **private**. To get a shareable demo link:

1. Flip the repo to **public**: repo **Settings → General → Danger Zone → Change visibility → Make public**.
   (Free GitHub Pages requires a public repo.)
2. Enable Pages: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   branch **`main`**, folder **`/ (root)`**, then **Save**.
3. Wait ~1 minute. The demo will be live at:

   **https://shadowbaron91.github.io/SportCenterImports-Modernization/**

`.nojekyll` is included so Pages serves the files as-is.

## What's in the POC (vs. the current site)

| Current site | POC equivalent | What improved |
|---|---|---|
| Home (4 tiles, map, reviews) | `#/` hero + search, featured vehicles, trust bar, categories | Search above the fold; Best of Baldwin 2025 award + 140 reviews up front |
| Inventory `/inventory` | `#/inventory` filters + sorting | Category chips (Cars/SUVs/Trucks/Boats & RVs), make/body/year/price filters, mileage + estimated payment on every card, empty state |
| Vehicle detail `/vdp/…` | `#/vehicle/:id` | Payment estimator sliders, specs table, similar vehicles, sticky buy box |
| — (no scheduler; Sundays appointment-only) | `#/schedule` test-drive scheduler | 14-day picker, time slots respecting real hours (Mon–Fri 10–5, Sat 10–1, Sun appointment-only request) |
| Check Availability / Price Drop / Send To A Friend modals | `#/lead/check-availability`, `#/lead/price-drop`, `#/lead/send-friend` | Same CTAs, short validated forms |
| Start My Deal overlay | `#/start-deal/:id` | 4-step deal packet: vehicle → trade (optional) → financing pre-qual → appointment |
| Text Us / Call Us / Share / CARFAX | On every vehicle page | `sms:` with prefilled message, `tel:`, Web Share/copy-link, link to original listing & CARFAX |
| Apply for Credit `/creditapp` (long form, SSN up front) | `#/financing` + `#/apply` | 3-step pre-qual; **no SSN/DOB collected**; full application stays secure with dealer |
| Loan Calculator `/loancalculator` | `#/calculator` | Live sliders + amortization summary (amount financed, total interest, total cost) |
| Value Your Trade-In / Sell A Car `/trade` (51 checkboxes) | `#/trade`, `#/sell` | 3-step flow; no fake valuation number — dealer confirms offer after appraisal |
| Vehicle Finder `/locatorservice` | `#/finder` | Desired vehicle + budget + timeline |
| Visit Us `/directions` | `#/visit` | Hours table, embedded map, Google Maps directions link |
| About / Meet Our Staff / Reviews / Blog / Contact | `#/about`, `#/staff`, `#/reviews`, `#/blog`, `#/contact` | Real review excerpts; 3 original sample blog posts (replace/migrate at launch) |
| Privacy / Terms / Sitemap (footer) | `#/privacy`, `#/terms`, `#/sitemap` | Clearly-labeled POC placeholder summaries — **not legal advice**; final copy needs dealer review |

Also fixed vs. current site: consistent **“Sport Center Imports”** naming (current site mixes
Import/Imports), mobile sticky Call/Text/Schedule/Inventory bar that doesn't cover content,
accessible labels/focus states/alt text, and no vendor “Dealer Car Search Login” in the footer.

## ⚠️ Known data gaps in this snapshot

Inventory in `js/data.js` is a **partial snapshot: 9 of the 26 listings** verified from the current
site on Dec 22, 2026 (2003 Acura TL through 2023 Escalade / 2025 Genesis GV80, plus the G3 pontoon
and two RVs), with real prices/mileage where published. The remaining ~17 listings (including 4 of
the 5 Tahoes) and **vehicle photo URLs** could not be extracted in this pass — the current site
blocks automated fetching (HTTP 403), so cards show a tasteful placeholder and link to the original
listing. One live-browser DOM extraction pass of the inventory page (title / price / mileage /
stock / photo `src`) completes `js/data.js` — no code changes needed, it's pure data.
Specs that weren't published are shown as “Ask us” rather than invented. Blog posts are original
POC samples. Staff page lists Ben Mayfield, Owner (no email published).

## What production needs next

1. **Live inventory feed** — Dealer Car Search (current provider) feed/API or a scheduled export
   into `js/data.js` format, including photo URLs and sold-vehicle removal.
2. **Lead routing** — send form submissions to the dealership inbox / CRM / text alerts
   (e.g. a small serverless endpoint); demo `localStorage` saving is the placeholder.
3. **Real credit application** — secure provider (e.g. DealerCenter / RouteOne / lender portal)
   linked from the pre-qual success screen; never collect SSN on a static page.
4. **Appointment calendar** — connect `#/schedule` to Google Calendar / CRM with confirmation texts.
5. **Assets** — logo source file, lot/team photos, Best of Baldwin badge artwork.
6. **Analytics & SEO** — GA4, Search Console, per-vehicle meta/OG tags (needs prerendering or a
   small build step), sitemap.xml, redirects from legacy slugs (`/creditapp`, `/locatorservice`,
   `/sendcomments`, `/vdp/…`).
7. **Domain/DNS** — point sportcenterimports.com at the new host when ready; keep the old site
   live until inventory + lead routing are verified end-to-end.
8. **Legal copy** — final privacy policy, terms, texting consent, and pricing disclaimers
   reviewed by the dealership.

## Structure

```
index.html        shell: header/nav, footer, mobile action bar
css/styles.css    design system (charcoal / warm off-white / red / yellow)
js/data.js        dealer info, inventory snapshot, reviews, blog posts
js/app.js         hash-router SPA: all pages, filters, calculators, demo lead forms
.nojekyll         GitHub Pages: serve as-is
```
