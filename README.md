# The Algorithm Knows You — Frontend-Only Edition

This version keeps the existing pages and core features while running entirely in the browser. It needs no Node/Express API, SQLite database, or external AI key.

## Features
- Dashboard, Analyzer, Reels, Interest Graph, Recommendations, Saved, Analytics, Feedback, History, Profile, How It Works, Evaluation, Privacy
- Local registration/login and recovery-code password reset
- Separate browser data per user
- User-created reels with source URL and optional video URL
- Search/edit/delete/save/notes/feedback
- Multi-select reels and Analyze Selected
- Explainable local interest inference from watch depth, likes, saves, shares, topics and context
- Functional recommendation Save and Watch/Open actions
- Data export

## Run
```bash
npm install
npm run dev
```
Or `cd client && npm install && npm run dev`.

## Build
```bash
npm run build
```
Static output: `client/dist`.

## Deployment
Render Static Site: build `cd client && npm install && npm run build`, publish `client/dist`.
Netlify and Vercel configuration files are included.

## Important
Frontend-only authentication/data are stored in browser localStorage. This is suitable for a prototype/college demonstration, not production-secure authentication. A production version should use a backend, secure sessions and a database.
# the-algorithm-knows-you
