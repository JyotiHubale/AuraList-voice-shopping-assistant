Deploy link- https://auralist-voice-shopping-assistant.onrender.com

# AuraList - Smart Voice Command Shopping Assistant

AuraList is a responsive, voice-activated shopping list manager and smart product assistant built with **HTML5**, **Vanilla CSS (Frosted Glassmorphic layout)**, and **modular JavaScript**. It leverages the browser's native **Web Speech API** for high-quality, multilingual speech-to-text recognition with zero API keys or external server dependencies.

## Key Features

1. **Multilingual Voice Input**: Supports voice commands in English, Spanish (Español), French (Français), and Hindi (Devanagari or Hinglish).
2. **NLP Parser**: Client-side parsing engine extracts intent (`ADD`, `REMOVE`, `SEARCH`, `CLEAR`, `HELP`), product name, quantity, unit (e.g., "bottles of"), and price filters.
3. **Smart Discovery Hub**:
   - **Running Low**: Suggests refilling items based on local shopping history frequency.
   - **Seasonal Deals**: Suggests fresh produce dynamically based on the current season.
   - **Smart Substitutes**: Suggests plant-based or healthier alternatives when matching items are added (e.g., swapping regular milk for almond milk).
4. **Voice-Activated Search & Filter**: Verbal product catalog search with price filters (e.g. *"find toothpaste under $5"*).
5. **Real-time UX**: Dynamic gradient waveform animations when listening, loading spinner states, and toast notifications.
6. **Local Caching**: Persists the list and user history using browser `localStorage`.

## Tech Stack & Architecture

- **Core**: Vanilla HTML5, CSS3, and JavaScript (ES Modules).
- **Tooling**: Built & packaged with **Vite**.
- **Testing**: Structured unit tests powered by **Vitest**.
- **Icons**: FontAwesome 6 icons.
- **Fonts**: Outfit (Google Fonts).

## Project Structure

```
├── index.html        # App structure
├── package.json      # Dependencies and build scripts
├── src
│   ├── main.js       # App UI controller and state syncing
│   ├── speech.js     # Web Speech API wrapper
│   ├── nlp.js        # Multilingual command parser
│   ├── nlp.test.js   # Vitest unit test suite
│   ├── store.js      # LocalStorage state, catalog, & recommendation engine
│   └── style.css     # Cosmic Aurora design system
```

## How to Setup & Run

### 1. Installation
Install project dependencies:
```bash
npm install
```

### 2. Local Development
Start the local development server:
```bash
npm run dev
```
Open the provided URL (typically `http://localhost:5173`) in Google Chrome, Microsoft Edge, or Safari.

### 3. Run Automated Tests
Execute the Vitest suite to verify command parsing:
```bash
npx vitest run
```

### 4. Build for Production
Generate the static assets for deployment:
```bash
npm run build
```
This builds the site into the `dist/` directory, which is ready to be hosted on platforms like GitHub Pages, Netlify, or Vercel.
