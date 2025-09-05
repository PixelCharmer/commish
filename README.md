# Fantasy Commish (Vite + React)

A lightweight local tool to manage your fantasy football league, enter weekly matchups/scores, auto-compute awards, and generate witty commissioner notes using Gemini (optional).

## Quick Start
```bash
npm install
npm run dev
```
Open the URL that Vite prints (usually http://localhost:5173).

## Features
- **Teams**: add/edit/remove teams and owners
- **Schedule**: create weekly matchups and enter scores
- **Awards**: auto-calculated (High Score, Low Score, Blowout, Nail-Biter, Luckiest Win, Heartbreaker)
- **Standings**: W-L-T, Win%, PF, PA
- **Commissioner Notes**: one click to generate via Gemini (or use the built-in fallback blurb if no key is set)
- **Local-Only**: data persists to your browser’s `localStorage`
- - **Email Recap**: On the Recap tab, click **Generate Commissioner Notes**, then **Copy Email HTML** (or **Download .html**) and paste into your league email.


## Gemini Setup (Optional)
- Go to **Settings** and paste your Gemini API key.
- Notes are generated via the `generateContent` endpoint. Your key never leaves your browser except for the direct request to Google.

> If you prefer not to use AI, the app generates a fun, non-AI recap.

## Exporting / Sharing
- Copy the notes text from the **Recap** tab and paste into your league chat/email.
- You can add simple formatting in your email client.

## License
MIT
