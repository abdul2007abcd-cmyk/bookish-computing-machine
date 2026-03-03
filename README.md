# Iqra إقرا — Deploy Guide

## Quick Deploy Options

### Option 1: Netlify (Recommended — Free, instant)
1. Go to https://netlify.com → sign up free
2. Drag the entire `iqra-pwa/` folder onto the Netlify dashboard
3. Done — you get a live URL like `https://iqra-app.netlify.app`
4. **Custom domain**: Netlify Settings → Domain Management → Add custom domain

### Option 2: Vercel (Free)
1. Go to https://vercel.com → sign up free
2. Install Vercel CLI: `npm i -g vercel`
3. `cd iqra-pwa && vercel`
4. Follow prompts → live in 30 seconds

### Option 3: GitHub Pages (Free)
1. Create a new GitHub repo
2. Upload all files from `iqra-pwa/` to the repo root
3. Repo Settings → Pages → Source: main branch / root
4. URL: `https://yourusername.github.io/reponame`

### Option 4: Any static host
Upload all files maintaining this structure:
```
iqra-pwa/
├── index.html        ← entry point
├── manifest.json
├── sw.js             ← service worker (must be at root)
├── favicon.ico
├── css/
│   └── style.css
├── js/
│   ├── data.js
│   ├── audio.js
│   ├── render.js
│   ├── eod.js
│   └── app.js
└── icons/
    ├── icon-192.png
    ├── icon-512.png
    ├── apple-touch-icon.png
    ├── favicon-32.png
    └── favicon-16.png
```

## HTTPS Required
PWAs require HTTPS. All the free hosts above provide it automatically.

## Install on Phone
- **Android Chrome**: Visit the URL → menu → "Add to Home Screen" or wait for the install banner
- **iPhone Safari**: Visit the URL → Share → "Add to Home Screen"

## Test PWA Score
Run https://pagespeed.web.dev on your live URL to verify PWA compliance.

## User Data
Progress is saved to the device's `localStorage`. No server/account needed.
Each user's data stays on their own device.

## Customisation
- Add more lessons in `js/data.js` → `LESSONS` array
- Add more EOD sentences in `js/data.js` → `EOD_SENTENCES` object (keyed by day number)
- Change colours in `css/style.css` → `:root` CSS variables
