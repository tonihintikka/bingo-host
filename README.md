# 🎱 Bingo Host

A neon, party-ready **bingo host** that runs entirely in the browser — no build step, no dependencies.
Call numbers with a big animated ball, let a nerdy host with a **TIETO** cap announce them out loud
(in **English or Finnish**), and print clean, unique bingo cards.

![stack](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20vanilla%20JS-ff3fa4) ![deploy](https://img.shields.io/badge/deploy-Vercel%20static-black)

## Features

**Host mode**
- Huge flashy call display (letter + number, e.g. **B‑7**) with pop/flip animation, ripple, sparks and a glow that follows the letter colour
- Board of all 1–75 numbers, colour‑coded per BINGO letter; called numbers light up, the latest one pulses
- History list (newest first), the previous five calls as mini balls, called / remaining counters
- **Talking host**: a nerdy host character whose mouth moves while a call is spoken (driven by the speech events; falls back to a ~1.2 s mouth animation when voice is off or unavailable)
- **Call next**, **Auto mode** with an interval slider (3–15 s) and a countdown bar, **Repeat call**, **New game** (with confirmation)
- Fair draws: numbers are drawn without replacement using `crypto.getRandomValues` (unbiased rejection sampling)
- Voice via the Web Speech API — English (default) and Finnish, with proper Finnish number words (`G, viisikymmentäkaksi`). The best matching `fi-FI` / `en-US` voice is picked automatically; speech only starts after your first click or key press
- Optional WebAudio chime (pitch depends on the letter)
- Fullscreen button for projectors, responsive from phone to 4K

**Card generator**
- 1–20 unique standard 5×5 cards (B 1–15, I 16–30, N 31–45 with FREE centre, G 46–60, O 61–75), each with a card number and ID
- Print layout: 1, 2 or 4 cards per A4 page, black on white, no neon, UI hidden, page breaks between sheets
- On screen, called numbers can be highlighted on the cards and a **BINGO!** badge appears on winning cards — handy for checking a claim (never printed)

**Polish**
- Everything persists in `localStorage` (called numbers, language, voice/sound, interval, cards, view) and survives a refresh
- English / Finnish UI toggle (also switches the voice)
- Respects `prefers-reduced-motion`

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` / `Enter` | Call next number |
| `A` | Auto mode on / off |
| `+` / `-` | Auto interval ±1 s |
| `R` | Repeat last call |
| `V` | Voice on / off |
| `S` | Sound effects on / off |
| `L` | Switch EN / FI |
| `F` | Fullscreen |
| `H` / `C` | Host view / Cards view |
| `N` | New game (asks to confirm) |
| `?` | Help |

## Run locally

It is a static site — pick one:

```bash
# 1. just open the file
open index.html            # or double-click it

# 2. or serve it (recommended; some browsers restrict features on file://)
npx serve .
# or
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploy to Vercel

1. Push this repository to GitHub (already done if you are reading this there).
2. In Vercel choose **Add New… → Project** and import the `bingo-host` repo.
3. Framework preset: **Other**. Leave build command and output directory empty — no configuration needed.
4. Click **Deploy**. Every push to `main` redeploys automatically.

(Netlify, GitHub Pages or any static host work the same way.)

## Project layout

```
index.html        markup (host view, cards view, control bar, dialogs)
styles.css        theme, animations, responsive layout, @media print rules
app.js            state, draw logic, speech + host lip-sync, i18n, cards
assets/           host-images.js – the two host portraits (512 px WebP) embedded as data URIs
favicon.svg
```

## Notes

- Voices come from your operating system/browser. If no Finnish voice is installed you will get a notice and the default voice is used; the UI and captions still switch to Finnish.
- Printing tip: choose paper size **A4**; the print stylesheet draws everything in black and white, so “Background graphics” can stay off.
- Fonts (Bungee, Outfit) are loaded from Google Fonts when online; offline the app falls back to system fonts.

## License

MIT
