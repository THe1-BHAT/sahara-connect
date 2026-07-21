# Sahara Connect

A college MVP web app that pairs two ideas on a single platform:

1. **Medical emergency crowdfunding** — view, filter, and (in sandbox) donate to verified hospital campaigns visualized on a live Bengaluru radius map.
2. **Organ donation pledge registry** — fill out a one-time profile and get a printable digital donor card with a unique ID.

> ⚠️ **Sandbox MVP** — donations are simulated, payments are mocked, and no real money changes hands. Built for demonstration, not production medical use.

---

## Tech stack

- **Frontend** — React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4 (via `@tailwindcss/vite`)
- **Animations** — Motion (Framer Motion 12)
- **Maps** — Leaflet + react-leaflet, OpenStreetMap tiles
- **Auth + DB** — Firebase Auth v12 (Google sign-in), Firestore (campaigns, user pledges, real-time `onSnapshot` sync)
- **Hosting** — Vercel (static frontend, auto-deploy on push to `main`)

---

## Features

- **Live Bengaluru emergency map** — Leaflet map with 12 km response radius, custom markers (urgent / fully-funded / standard), OpenStreetMap tiles
- **Campaign dashboard** — search, filter by category, urgent-only toggle, donate with quick chips (₹500/₹1000/custom)
- **Hospital admin portal** — launch new emergency campaigns tied to one of 4 verified Bangalore hospitals
- **Mock Razorpay checkout** — UPI / card / netbanking simulation with a 4-step "gateway handshake" and a donation receipt
- **Organ pledge + digital donor card** — editable, Firestore-backed profile, with a printable wallet card showing blood type, donor ID, and pledged organs
- **Role switcher** — donor vs. hospital admin views in the navbar
- **Actionable error UX** — surfaces `auth/unauthorized-domain` with a deep link to the Firebase Console and the exact domains to whitelist

---

## Project structure

```
src/
  App.tsx                       View router, auth listener, campaign CRUD
  firebase.ts                   Firebase client init (env-driven, no fallbacks)
  hospitals.ts                  Shared hospital lat/lng lookup
  mockData.ts                   Seed campaigns + blood types
  types.ts                      Campaign / OrganPledge / UserSession
  components/
    Navbar.tsx                  Top nav, role-conditional links
    LandingPage.tsx             Hero, stats, login card
    DashboardFeed.tsx           Map, filters, campaign grid, launch modal
    AdminPortal.tsx             Launch-campaign form
    OrganPledgePage.tsx         Pledge form + live donor card preview
    PaymentCheckout.tsx         Mock Razorpay (UPI / card / netbanking)
    DonorWall.tsx               Public donor acknowledgement feed
    GoogleLoginButton.tsx       Firebase popup sign-in
    icons/GoogleIcon.tsx
public/
  images/                       Two SVG illustrations
  favicon.svg                   Brand favicon
```

---

## Setup

### Prerequisites
- Node.js 18+
- A Firebase project with **Authentication → Google** enabled
- `localhost` whitelisted under **Authentication → Settings → Authorized domains**

### 1. Install
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

Open `.env` and fill in your Firebase project values. To find them:
- Firebase Console → ⚙️ Project settings → General → "Your apps" → Web app → **Config**

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Run the frontend
```bash
npm run dev
```
Open http://localhost:3000/

The Express `server/` directory is kept for historical reference only — it is **not** required for the deployed app, since all auth and persistence flow through Firebase from the client.

---

## Deploying to Vercel

1. Push the repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Vite — the build command is `npm run build`, the output directory is `dist`. No configuration needed.
4. Under **Settings → Environment Variables**, add the six `VITE_FIREBASE_*` values from your `.env` for each environment (Production, Preview, Development).
5. In the Firebase Console → **Authentication → Settings → Authorized domains**, add:
   - `localhost`
   - your production domain (e.g. `sahara-connect.vercel.app`)
   - any custom domain you map on Vercel
6. Push to `main` (or open a PR) to trigger a deploy.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on port 3000 with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | TypeScript typecheck (`tsc --noEmit`) |

---

## Firestore schema

The app expects two collections to exist (created on first write, no manual setup needed):

- `campaigns/{id}` — one document per medical campaign. Auto-seeded from `src/mockData.ts` on first load.
- `users/{email}` — one document per signed-in user. Stores the organ pledge + profile.

---

## Notes & limitations

- **No real payments** — the Razorpay panel is purely cosmetic. The "donation" just `increment()`s `amountRaised` and `donorCount` on the campaign document.
- **No production deploy hardening** — this is a college MVP. Do not deploy as-is to a public URL without re-reviewing Firebase security rules and adding rate limiting.
- **Hospital geocoding is a static lookup** in `src/hospitals.ts`. To support more hospitals, add them there once and they become available in both the dashboard and the admin portal.

---

## License

This is an academic project. Use at your own discretion.
