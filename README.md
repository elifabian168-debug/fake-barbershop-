# Midnight Fade — Website

LA's first after-hours barbershop. A single-page, zero-dependency static site
(HTML + CSS + vanilla JS) with live "open till 2 AM" status and Booksy-ready
online booking.

**Aesthetic:** nocturnal neon luxe — night-sky gradient mesh, film grain, warm
gold + electric-blue glow. Type: Fraunces (display) · Hanken Grotesk (body) ·
Martian Mono (labels), loaded from Google Fonts.

```
index.html              all markup
assets/css/styles.css   design system + sections + responsive
assets/js/main.js       clock/open-status, scroll reveals, nav, Booksy wiring
assets/img/             placeholder SVGs — replace with real photos
favicon.svg
```

## Run it

No build step. Just open the file:

```bash
open index.html
# or serve it (recommended, so the map iframe + fonts load cleanly):
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploy

Drag the whole folder onto **Netlify Drop**, push to **GitHub Pages**, or upload
to **Vercel / Cloudflare Pages / any static host**. Nothing to compile.

---

## ✅ Before launch — replace the placeholders

Everything below is marked in the code with `REPLACE-ME` comments.

### 1. Connect Booksy (the booking flow)
Open [`assets/js/main.js`](assets/js/main.js) and edit the config block at the top:

```js
var BOOKSY_URL = "https://booksy.com/en-us/XXXXXX_midnight-fade...";  // your real link
var BOOKSY_WIDGET = { id: "XXXXXX", src: "https://booksy.com/widget/code.js" };
```

- **BOOKSY_URL** — on your Booksy dashboard: *Share → Copy your Booksy link*.
  Once set, every "Book" / "Reserve" button opens your live Booksy page.
- **BOOKSY_WIDGET.id** — optional embedded widget. On Booksy:
  *Marketing → Booksy Widget* and copy the business id. Leave it as `REPLACE_ME`
  to keep the styled fallback card (buttons still work via the URL).

Until a real `BOOKSY_URL` is set, the booking buttons fall back to
**call/text 424-332-2211** so customers are never stranded.

### 2. Photos
Swap the SVGs in [`assets/img/`](assets/img/) for real photos (keep the same
filenames, or update the `src` in `index.html`):
- `barber-1/2/3.svg` → barber portraits (~4:5 portrait)
- `cut-1…6.svg` → gallery work
- `og.svg` → social-share preview (1200×630)

### 3. Copy & details (in `index.html`)
- **Services & prices** — the `.svc` cards in the Services section.
- **Barbers** — names, roles, and Instagram links.
- **Reviews** — paste real quotes from Yelp/Google (the three `.review` cards).
- **Hours / address / phone** — search `424-332-2211` and the address string if
  they ever change. Hours logic (3 PM–2 AM) lives in `main.js` (`OPEN_HOUR` /
  `CLOSE_HOUR`).

---

## Notes
- The OPEN/CLOSED badge and hero clock compute **America/Los_Angeles** time, so
  they're correct for every visitor regardless of their timezone.
- Respects `prefers-reduced-motion`.
- All booking is handled by Booksy — there is no backend/database in this repo.
