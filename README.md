# NexusAI — Landing Page

A modern, animated, portfolio-grade landing page concept for a fictional AI assistant product.

**Designed & built by [Hamza Memon](https://github.com/HAMZA-MEMON-0/)**
Contact · `hamza.memon262830@gmail.com`

---

## What's inside

- **Vanilla stack** — pure HTML, CSS, JavaScript. No build step. No dependencies.
- **Modern visual design** — dark theme, mesh gradients, glassmorphism, noise overlay, custom cursor.
- **Bento-grid feature section** — the layout pattern used by Apple, Linear, and Vercel.
- **Motion design** — scroll-driven reveals, magnetic buttons, 3D tilt cards, animated counters, marquee logos, parallax floats, animated gradient text.
- **Interactive pricing** — monthly / yearly toggle with animated price changes.
- **FAQ accordion** with single-open behavior.
- **Real-image showcase** using Unsplash photography (with graceful CSS-gradient fallbacks if images fail).
- **Accessible** — semantic HTML, reduced-motion support, keyboard-friendly nav.
- **Responsive** down to 360px.

## Local preview

Open `index.html` directly in a browser, or serve the folder:

```bash
# Python 3
python -m http.server 8080

# Node (if you have npx)
npx serve .
```

## Deploy to Netlify

### Option 1 — Drag & drop (fastest)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag the entire `LandingPage` folder onto the page
3. You'll get a live URL in ~10 seconds

### Option 2 — Connect to GitHub (auto-deploys on push)

1. Push this repo to GitHub
2. On Netlify: **Add new site → Import an existing project → GitHub**
3. Pick the repo. Build settings auto-fill from `netlify.toml`:
   - **Build command:** *(leave blank)*
   - **Publish directory:** `.`
4. Click **Deploy site**

### Option 3 — Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=.
```

## Files

| File                    | Purpose                                                                |
|-------------------------|------------------------------------------------------------------------|
| `index.html`            | Markup — header, hero, bento, integrations, demo, contact form, etc.   |
| `styles.css`            | Design system, components, animations, responsive rules                |
| `script.js`             | Cursor, scroll progress, reveals, magnetic, tilt, pricing, contact form|
| `netlify.toml`          | Netlify deploy config + cache headers + form-detection redirect        |
| `playwright.config.js`  | Playwright config — desktop / tablet / mobile projects                 |
| `tests/landing.spec.js` | 60+ end-to-end tests covering every interactive element                |

## Testing (Playwright)

```bash
# install once
npm install
npx playwright install chromium

# run the full suite (desktop + tablet + mobile)
npm test

# headed mode (watch the browser)
npm run test:headed

# Playwright UI mode (best for debugging)
npm run test:ui

# open the last HTML report
npm run test:report
```

The suite covers:
- Page loads without console errors
- All marketing sections render
- Hamza's real contact info is present
- Stats counters animate to their target values
- Custom cursor toggles `is-active` / `is-hover` correctly
- Pricing toggle switches between monthly/yearly
- FAQ accordion (single-open behavior)
- Anchor nav scrolls to sections
- Sticky header gains `is-scrolled` class
- Scroll progress bar grows
- Reveal animations fire on scroll
- Showcase images load (with gradient fallback)
- No horizontal overflow on any viewport
- Mobile hamburger menu toggles
- Contact form submits and shows success state
- Designer credit + footer credit + GitHub + email links

## Contact form

The contact form is wired for [Netlify Forms](https://docs.netlify.com/forms/setup/):

- `data-netlify="true"` enables Netlify form detection at deploy time
- `netlify-honeypot="bot-field"` traps spam bots
- A hidden `form-name` field tells Netlify which form this is
- A mailto fallback is shown below the form for users who prefer email

Once deployed, form submissions appear in the **Forms** tab of your Netlify site dashboard, and you can wire up email notifications to `hamza.memon262830@gmail.com` from there.

## Customizing

- **Colors / brand:** edit the `:root` token block at the top of `styles.css`.
- **Copy & sections:** all content lives in `index.html` — search for any text and edit in place.
- **Showcase images:** swap the Unsplash URLs in the `.showcase-card__media img` tags. If a URL fails, the gradient fallback shows automatically.
