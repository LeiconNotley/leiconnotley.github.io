# Change log — Leicon Notley (single page → multipage)

## Leicon Notley pages
| Page | Content |
|---|---|
| `index.html` | Hero + stats, About, Capabilities & Services, Clients, 3 featured projects, LEC section, call to action |
| `about.html` | About, Clients |
| `hseq.html` | ISO cards, policies |
| `services.html` | Capabilities & Services, WC preferred supplier panels, Clients |
| `engineering.html` / `fabrication.html` / `construction.html` | Services sub-pages |
| `projects.html` | Filter, 21 projects, See More |
| `lec.html` | LEC section and portfolio |
| `careers.html` | Careers, 5 vacancies, resume submission |
| `contact.html` | Contact details, map |

## Leicon Notley specific changes
- Removed the invalid `href="#lec"` attribute from the two LEC logo `<img>` tags in the service cards.
- Added `loading="lazy"` to the six LEC portfolio images.
- Hero stat 5000 shows "5000+" via `data-suffix="+"`, same as before.

## Shared files (`css/styles.css`, `js/main.js`)

These two files are identical in both packages. Keep your master copy offsite and copy it into each repo.

### main.js
- Every module checks its elements exist first. Pages without a hero, projects, vacancies or copyright year no longer throw errors (the original copyright-year line had no check).
- **Active menu link** now matches the current page (`about.html` → About). Works with `/about` and `/about.html` URLs. The old scroll-based highlighting is kept as a fallback for menus that use `#section` links, so a single-page site still works.
- **Services dropdown**: on desktop with a mouse, hovering opens it and clicking goes to `services.html`. On touch screens wider than the mobile menu, the first tap opens it and the second tap goes to the page. Breakpoint changed from 960px to **1220px** to match the CSS mobile menu.
- **Hero counters**: the hard-coded 1987 / 300 / 5000 / 3 formatting is replaced by a `data-suffix` attribute in the HTML, e.g. `data-target="300" data-suffix="+"`.
- **Splash screen**: only runs on pages that contain `#splashScreen` (the homepage), and only once per browser session. Still skipped on screens 920px wide or less, as before.
- **Contact button (floating)**: appears after the page hero scrolls away on every page (`#home` or `.page-hero`), hidden over the contact section.
- **Vacancy "Posted" date**: unchanged by default (today minus 3 days). Add `data-posted="2026-11-20"` to a `.job-post-date` span to show a fixed date instead.
- Project filter matches whole category words instead of partial text.
- Hidden project cards no longer preload their first two slides on page load; they load when "See More" or a filter reveals them.
- Hamburger has `aria-expanded` and works with Enter/Space. Filter buttons have `aria-pressed`.
- Removed the `console.log` / `console.warn` lines.

### styles.css
- All original rules unchanged. New rules added in a **MULTIPAGE ADDITIONS** block at the end:
  - `.page-hero` + breadcrumb (inner page banner, uses the same brand gradient)
  - `.cta-band` (homepage call to action), `.section-cta` (View All Projects button)
  - `.page-404`
  - No-JS fallback: if `main.js` doesn't run, animated content and vacancy details stay visible
  - Classes that replace the old inline styles (see below)
- Section IDs (`#about`, `#projects`, `#lec`, `#switchboards` etc.) are kept on the same sections, so the existing ID-based CSS still applies on the new pages.

## HTML changes (both sites)
- One page per menu item. The header, menu and footer are written out in full on every page (no JS injection).
- Every asset path is relative to the repo (`css/`, `js/`, `images/`). Nothing is loaded from the other site. Google Fonts, Font Awesome and the Google Maps embed stay external.
- Links between the two websites are kept as they were.
- In-page links (`#contact`, `#services`, `#lec`…) now point to the matching page. They stay as `#…` when the section is on the same page.
- Inline styles moved into `styles.css` classes: info images (400px / 800px), `transition-delay: 0.3s` → `delay-03`, careers image, MATES logo, the AS/NZS 61439 badge text, footer logos/paragraphs/contact list/LinkedIn button, map iframe border.
- Map iframe: `height="480px"` → `height="480"` (valid HTML).
- Added `rel="noopener"` to links that open in a new tab and didn't already have `rel`.
- Each page has its own `<title>`, description, canonical URL and Open Graph tags. The homepage keeps your original title and description.
- Added `404.html`, `sitemap.xml`, `robots.txt`, `CNAME`, `.nojekyll` and a basic `manifest.webmanifest`.
- Text content is unchanged, apart from new page-banner headings and short lead lines on inner pages.

## Test checklist
- [ ] Homepage splash plays once, then not again in the same browser tab session
- [ ] Hero counters finish with the correct "+" suffix
- [ ] Menu highlights the current page; Services highlights on its sub-pages
- [ ] Services dropdown: hover opens, click goes to services page; iPad landscape: tap opens, second tap navigates
- [ ] Mobile menu (≤1220px) opens/closes, sub-menu visible
- [ ] Projects: filter buttons, See More / See Less, slideshow arrows/dots/swipe
- [ ] Careers: vacancy accordion opens/closes
- [ ] Floating contact button appears after the page banner, hides over the contact section
- [ ] All images load (no 404s in the browser console)
