# 🎱 Bingo Host

A neon, party-ready **bingo host** that runs entirely in the browser — no build step, no dependencies.
Call numbers with a big animated ball, let a talking character with a **TIETO** cap announce them out loud
(in **English, Finnish, or Finnish + Swedish**), and print clean, unique bingo cards.

![stack](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20vanilla%20JS-ff3fa4) ![deploy](https://img.shields.io/badge/deploy-Vercel%20static-black)

## Features

**Host mode**
- Huge flashy call display (letter + number, e.g. **B‑7**) with pop/flip animation, ripple, sparks and a glow that follows the letter colour
- Board of all 1–75 numbers, colour‑coded per BINGO letter; called numbers light up, the latest one pulses
- History list (newest first), the previous five calls as mini balls, called / remaining counters
- **Talking characters**: choose the nerdy **host** or the classic “pubiruusu” **hostess**, both wearing a TIETO cap. The mouth moves while a call is spoken (driven by the speech events; falls back to a short mouth animation when voice is off or unavailable). Switch with the *Host / Hostess* (*Isäntä / Emäntä*) toggle under the portrait, or by clicking the portrait. The choice is saved.
- **Occasional wink**: the hostess normally has both eyes open and winks rarely (for 0.6–0.9 s; about a 10 % chance right after a call, otherwise randomly every 45–90 s while idle). While she winks, the mouth animation uses the winking images.
- **Call next**, **Auto mode** with an interval slider (3–15 s) and a countdown bar, **Repeat call**, **New game** (with confirmation)
- Fair draws: numbers are drawn without replacement using `crypto.getRandomValues` (unbiased rejection sampling)
- Voice via the Web Speech API, three language modes (header toggle, or `L` to cycle **EN → FI → FI+SV**):
  - **EN** – e.g. “G, fifty-two”
  - **FI** – proper Finnish number words, e.g. “gee, viisikymmentäkaksi”
  - **FI + SV** – the Finnish call, then *“Samma på svenska”*, then the Swedish call, e.g. “gee, viisikymmentäkaksi … Samma på svenska … ge, femtiotvå”. The caption under the ball shows both: `G, viisikymmentäkaksi · G, femtiotvå`. The Finnish UI is used in this mode.
- **Phonetic letters / Radioaakkoset** (toggle in the header, **on by default**, saved): letters are spoken as radio-alphabet words, e.g. “Gideon, kuusikymmentäyhdeksän”. The caption under the ball shows the same text; the big ball still shows the letter and number.

  | Letter | Finnish | English (NATO) | Swedish |
  | --- | --- | --- | --- |
  | B | Bertta | Bravo | Bertil |
  | I | Iivari | India | Ivar |
  | N | Niilo | November | Niklas |
  | G | Gideon | Golf | Gustav |
  | O | Otto | Oscar | Olle |

  In FI + SV mode: “Gideon, kuusikymmentäyhdeksän”, then “Samma på svenska”, then “Gustav, sextionio”. Turn the toggle off to go back to plain letter names (“gee, …”).
- Voices: the best matching `en-US` / `fi-FI` voice is picked; Swedish prefers a Finland-Swedish `sv-FI` voice, then `sv-SE`. With the hostess selected, a female-sounding voice (names containing e.g. *female*, *Satu*, *Alva*, *Klara*) is preferred when one exists. Speech only starts after your first click or key press.
- The three-part FI + SV announcement is queued in order and never cut off by auto mode: the auto countdown only starts once the host has finished talking. **Repeat** replays the whole sequence.
- Optional WebAudio chime (pitch depends on the letter)
- Fullscreen button for projectors, responsive from phone to 4K

**Card generator**
- 1–20 unique standard 5×5 cards (B 1–15, I 16–30, N 31–45 with FREE centre, G 46–60, O 61–75), each with a card number and ID
- Print layout: **2 cards per A4 portrait page by default** (1 or 4 per page can be chosen). Each card is about 155 mm wide; the cells are slightly wider than tall so two complete cards fit on one sheet, with a page break after every 2 cards. Black on white, no neon, UI and host hidden. On screen the cards scale to fit the window (responsive grid), so they are never cut off at the sides.
- On screen, called numbers can be highlighted on the cards and a **BINGO!** badge appears on winning cards — handy for checking a claim (never printed)

**Polish**
- Everything persists in `localStorage` (called numbers, language, character, voice/sound, interval, cards, view) and survives a refresh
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
| `L` | Cycle language EN → FI → FI+SV |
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
assets/           host-images.js – six character portraits (512 px WebP) embedded as data URIs:
                  host closed/open, hostess closed/open, hostess winking closed/open
favicon.svg
```

## Notes

- Voices come from your operating system/browser. If no Finnish or Swedish voice is installed you will get a notice and the default voice is used; the UI and captions still switch language.
- Printing tip: choose paper size **A4**; the print stylesheet draws everything in black and white, so “Background graphics” can stay off.
- Fonts (Bungee, Outfit) are loaded from Google Fonts when online; offline the app falls back to system fonts.

## License

MIT
