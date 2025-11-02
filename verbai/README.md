# VerbAI MVP

VerbAI is a local-first companion for the Steam Marketplace that accepts text (and soon voice) prompts to look up skin prices, manage a personal watchlist, and review the latest results in a conversational UI.

## Architecture Overview

- **Frontend:** Expo (React Native + TypeScript) dark theme app with a chat-driven Home screen and a Watchlist manager.
- **Backend:** Firebase Cloud Functions (Node 20) exposed through a single `POST /intent` endpoint that performs intent parsing and Firestore updates. The Firebase Emulator Suite powers local development (no paid APIs).
- **Data Providers:** Mock price provider backed by `shared/prices.json`. A `SteamApiProvider` stub describes how to integrate a real price feed later.

### Key Features

| Area      | Highlights |
|-----------|------------|
| Chat UI   | Input box, send button, Mic button (TODO), transcript history, and a live price card. |
| Watchlist | Add items via `watch <item> <target>`, remove with `unwatch <item>`, toggle alerts, and refresh the list from Firestore. |
| Backend   | Command parser (`price`, `watch`, `unwatch`, `list watch`), Firestore persistence, and a mock pricing provider. |
| Testing   | Vitest unit coverage for the intent parser and price provider. |
| Tooling   | ESLint (recommended config) across backend and frontend, CI workflow for lint/test/build, TypeScript end-to-end. |

## Getting Started

### Prerequisites
- Node.js 20+
- Firebase CLI (`npm install -g firebase-tools`)
- Expo CLI (`npm install -g expo-cli`) or `npx expo` commands

### Initial Setup

```bash
git clone https://github.com/ImElijah88/autodanken.git
cd autodanken/verbai
```

#### Backend (Firebase Functions + Emulator)

Install dependencies and run local checks:

```bash
cd backend/functions
npm install
npm run lint
npm run test
npm run build
```

Start the emulators from the backend root (where `firebase.json` lives):

```bash
cd ..
firebase emulators:start
```

- The HTTPS emulator exposes `POST http://127.0.0.1:5001/verbai/us-central1/intent`.
- Authentication is optional in MVP mode; anonymous requests fall back to `demoUser`.
- Update `shared/prices.json` to extend the mock catalog.

#### Frontend (Expo)

```bash
cd frontend
npm install
npx expo start
```

- The app defaults to the local emulator endpoint. Override by setting `EXPO_PUBLIC_BACKEND_URL`.
- Home screen commands to try:
  - `price Huntsman Knife Fade`
  - `watch Huntsman Knife Fade 450`
  - `list watch`
  - `unwatch Huntsman Knife Fade`

### Tests & Linting

```bash
# Backend
cd backend/functions
npm run lint
npm run test

# Frontend
cd ../../frontend
npm run lint
```

GitHub Actions (`.github/workflows/ci.yml`) runs the same checks on pushes and pull requests.

## Intent Contract

| Command                          | Description                                                      |
|----------------------------------|------------------------------------------------------------------|
| `price <item>`                   | Returns the latest mock price (`shared/prices.json`) and as-of.  |
| `watch <item> <target> [on/off]` | Adds or updates a watch entry with a target and alert toggle.    |
| `unwatch <item>`                 | Removes an item from the watchlist.                              |
| `list watch`                     | Lists the current watch entries for the user.                    |

Unknown commands respond gracefully with guidance rather than failing.

## Future Enhancements

- Replace the mock provider by implementing `SteamApiProvider` once Steam API credentials are available.
- Expand Firestore security rules and authentication for production deployments.
- Implement microphone capture and speech-to-text integration for the Mic button.
- Automate emulator interactions (e.g., seed data, scripted flows) in CI.

## Project Structure

```
verbai/
  frontend/                Expo application
  backend/                 Firebase Functions + emulators
  shared/prices.json       Mock pricing data
  .github/workflows/ci.yml Continuous integration pipeline
```

Happy building! 🎮
