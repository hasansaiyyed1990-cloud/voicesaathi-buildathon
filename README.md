# VoiceSaathi — Boliye, kaam ho jayega

**Buildathon 1.0 Finale • PS-7: Build for Bharat's Next 100 Million**
**Team:** Stoic devil's — Hasan Saiyyed (+ Aayush Niranjan Shape, add pending)
**Built fresh on 16 Dec 2026, inside the finale build window.**

> "HeyClicky Mac ke liye hai, Skydive Mac ke liye hai — VoiceSaathi Bharat ke phone ke liye hai."

VoiceSaathi is a voice-first phone web app for blind, illiterate, no-hands and
elderly users. The user story behind it: Mummy cannot operate a mobile or read
easily. A big floating mic sits on the side of the screen — she taps it, speaks,
and the work gets prepared. Before anything is sent or ordered, the app reads it
back and waits for her **"Haan"** (approval). **PIN/OTP is never asked.**

The AI finds the contact or item and fills the message or cart. The user only
approves or pays. No searching names, no typing, no extra buttons.

## Setup / Run

No build step, no framework, no install. Total app size: **40 KB** (5 files).

```bash
# Option 1: serve the folder (recommended)
cd app
python3 -m http.server 8000
# then open http://localhost:8000 in Chrome
```

```text
# Option 2: open index.html directly in a browser.
# Note: microphone (Web Speech API) and the service worker need
# HTTPS (or localhost). On a phone, use an HTTPS link for the mic to work.
```

Files: `index.html`, `styles.css`, `app.js`, `sw.js` (service worker),
`manifest.json`.

## What works today

- **Voice in + voice out, Hindi + English** (Web Speech API), with a language toggle — full flow in both languages.
- **Generic command parser** — not a fixed list:
  - Message to **any name** (prepared, read back, sent only after "Haan")
  - Grocery price compare for **any item** — prices are **SAMPLE and labeled as sample**
  - YouTube for **any query** (gaana, bhajan, anything)
  - Call by name
  - Bill card (sample), payment only *prepared*
  - Reminder — saved on the device
  - SOS guide pointing to **112**
  - Time / date
  - Live weather — Open-Meteo, Navi Mumbai
  - Any question — Wikipedia + web search
  - **Fraud protection:** PIN/OTP requests are refused; VoiceSaathi never asks for PIN/OTP
- **HeyClicky-style animated circle guide** that points at the next tap.
- **Haan / Nahi approval cards** + voice confirmation before send/order.
- **Offline core:** service worker caches the app; core commands and saved
  reminders work offline.

## Architecture

```text
Floating Mic
   -> Speech (Web Speech API, Hindi + English, voice in/out)
   -> Generic Parser (any name / any item / any query)
   -> Task Cards (message / grocery compare / gaana / call / bill / SOS / reminder)
   -> Approval (read back -> Haan / Nahi, tap or voice)
   -> Execute / open app (YouTube, call, 112, search)
Offline: service worker cache (app shell + core commands + reminders)
Live data when online: Open-Meteo weather, Wikipedia + search
```

See `../architecture.svg` for the diagram.

## PS-7 must-haves checklist

- [x] **Fast on low-end phones** — 40 KB total, no framework, 5 plain files (HTML/CSS/JS).
- [x] **2 languages, full flow** — Hindi + English voice in/out, language toggle.
- [x] **Offline core** — service worker cache; core commands + reminders work offline.
- [ ] **3 real-user tests** — happening today (16 Dec) afternoon; results to be
      filled into slide 9 of the PPT (currently a clearly marked placeholder).

## Test result

**Parser test: 40/40 varied commands PASS** (Hindi / Hinglish / English) —
different names, items, queries and phrasings, not just fixed examples.

## Honest limits (what does NOT work yet)

- This is a **web app today**. It cannot click inside other apps
  (WhatsApp / Blinkit etc.). That needs **Android Accessibility Service + a
  native APK** — that is the roadmap, not today's claim.
- Grocery/bill **prices are sample data, labeled "sample"** in the app.
  A real price API is the next step.
- The **last send / order / payment tap stays with the user**. VoiceSaathi
  prepares everything and reads it back; it never enters PIN/OTP.
- Microphone needs **HTTPS** (or localhost) in the browser.

## Roadmap

1. Android Accessibility + native APK — act inside other apps, floating mic everywhere.
2. Real grocery price APIs (replace labeled sample prices).
3. More Indian languages, same zero-reading flow.

---

Team Stoic devil's • Hasan Saiyyed (+ Aayush Niranjan Shape, add pending) •
PS-7 Build for Bharat's Next 100 Million • Buildathon 1.0 Finale, 16 Dec 2026
