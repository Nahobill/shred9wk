# Build & Shred — 9-Week Tracker

A personal workout tracker for a 9-week cut program. Progress saves to your browser's localStorage.

## Quick Start

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Deploy in 2 Minutes

### Option A — Netlify Drop (easiest, no account needed)
1. `npm run build`
2. Drag the `dist/` folder to https://netlify.com/drop
3. Done — you get a live URL instantly.

### Option B — Vercel CLI
```bash
npm install -g vercel
vercel
```

### Option C — GitHub Pages
1. Push this repo to GitHub
2. Go to Settings → Pages → GitHub Actions
3. Add this workflow file at `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci && npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## Notes
- Progress is saved to `localStorage` — it persists in your browser across sessions.
- If you want sync across devices, you'd need to add a backend (Supabase, Firebase, etc.).
- The exercise lists and Peloton metadata are reconstructed from context — edit `src/App.jsx` 
  to update exercises, sets, or week notes to match your exact program.
