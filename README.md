# Leicon Notley website — GitHub Pages package

Static multipage site. No build step.

## Folder structure
```
leiconnotley-site/
├── index.html … (one HTML file per page)
├── 404.html
├── css/
│   ├── styles.css            ← SHARED (same file on both sites)
│   └── styles-SplashLeiconNotley.css← this site only
├── js/
│   └── main.js               ← SHARED (same file on both sites)
├── images/                   ← copy your existing images folder here (see IMAGE-MANIFEST.md)
├── manifest.webmanifest
├── sitemap.xml
├── robots.txt
├── CNAME                     ← leiconnotley.com.au
└── .nojekyll
```

## Deploy
1. Copy your existing `images/` folder into the repo root. Tick off `IMAGE-MANIFEST.md`.
2. Commit everything to the repo's `main` branch, including the hidden `.nojekyll` file.
3. GitHub → Settings → Pages → Source: **Deploy from a branch**, Branch: `main` / `(root)`.
4. Custom domain: `CNAME` already contains `leiconnotley.com.au`. Point the DNS at GitHub Pages (apex A records 185.199.108.153 / .109.153 / .110.153 / .111.153, or a CNAME for `www` to `<account>.github.io`). Then tick **Enforce HTTPS**.
5. Submit `https://leiconnotley.com.au/sitemap.xml` in Google Search Console.

## Updating the shared files
`css/styles.css` and `js/main.js` are the shared master files. Edit your offsite master, then copy both files into **both** repos. Don't put site-specific rules in them; use the site's splash CSS file or a new site-only CSS file instead.

## Notes
- `404.html` uses root paths (`/css/…`) so it styles correctly at any URL depth. This needs the site served at the domain root (custom domain), not `account.github.io/repo/`.
- If you test on `account.github.io/<repo>/` before the domain is live, every page works. Only the 404 page will be unstyled.
- To test locally, run a local server (`python -m http.server`) from the repo folder rather than opening the files directly. The splash session check and some browsers' file:// rules behave differently.
- Vacancy dates: add `data-posted="YYYY-MM-DD"` to `<span class="job-post-date">` to show a real posting date.
