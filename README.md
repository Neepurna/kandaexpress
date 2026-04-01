# Kanda Express

> Detective-style investigation game. Investigate unsolved cases, build your evidence board, and present to the AI Supreme Court Judge.

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Anthropic API key

```bash
cp .env.example .env.local
```

Open `.env.local` and replace `your_api_key_here` with your real key:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

Get a key at: https://console.anthropic.com/

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:5173

---

## Project Structure

```
kanda-express/
├── src/
│   ├── components/
│   │   ├── Topbar.jsx          # Shared navigation bar
│   │   └── Topbar.module.css
│   ├── pages/
│   │   ├── Home.jsx            # Landing page
│   │   ├── CaseSelection.jsx   # Choose Durbar Hatya Kanda or New Investigation
│   │   ├── InvestigationBoard.jsx  # Evidence board, suspects, timeline, uploads
│   │   ├── CourtHearing.jsx    # AI Judge court session
│   │   └── NewInvestigation.jsx    # Create a custom case board
│   ├── data/
│   │   └── cases.js            # All prebuilt case data (evidence, suspects, timeline)
│   ├── lib/
│   │   ├── api.js              # Anthropic API client + Judge system prompt
│   │   └── store.js            # Zustand global state (evidence, court history, verdicts)
│   ├── styles/
│   │   └── global.css          # CSS variables, reset, keyframes
│   ├── App.jsx                 # React Router routes
│   └── main.jsx                # Entry point
├── index.html
├── vite.config.js
├── .env.example
└── package.json
```

---

## Routes

| Path | Page |
|------|------|
| `/` | Home — landing page |
| `/cases` | Case selection board |
| `/case/durbar-hatya-kanda` | Investigation board (Durbar Hatya Kanda) |
| `/case/new` | New investigation form |
| `/court/:caseId` | Court hearing with AI Judge |

---

## How to Add a New Case

1. Add case data to `src/data/cases.js` — evidence array, suspects array, timeline array
2. Add a route in `src/App.jsx`
3. Create a new investigation board page (copy `InvestigationBoard.jsx` as a template)
4. Update `CaseSelection.jsx` to show the new card

---

## Customising the AI Judge

The Judge's system prompt lives in `src/lib/api.js` — exported as `JUDGE_SYSTEM_PROMPT`.

You can change:
- The Judge's persona and jurisdiction
- The evidence it knows about
- The verdict types it can deliver
- How many exchanges before a verdict is forced

---

## Tech Stack

| Layer | Tool |
|-------|------|
| Framework | React 18 + Vite |
| Routing | React Router v6 |
| State | Zustand (persisted to localStorage) |
| AI Judge | Anthropic Claude Sonnet via API |
| Styling | CSS Modules + CSS custom properties |
| Fonts | Bebas Neue + IBM Plex Mono + IBM Plex Sans |

---

## Building for Production

```bash
npm run build
```

Output goes to `dist/`. Deploy to Vercel, Netlify, or any static host.

> **Note:** The Anthropic API key will be exposed in the browser bundle if you deploy as a static site. For production, move the API call to a backend/serverless function and proxy from the frontend.

---

## Roadmap (Post-MVP)

- [ ] Supabase auth + user profiles
- [ ] Verdict sharing (shareable URLs)
- [ ] More prebuilt cases
- [ ] Custom suspect builder
- [ ] Video evidence playback
- [ ] React Native (Expo) mobile app
- [ ] Court transcript PDF export
