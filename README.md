# 🎙️ आवाज़ — Awaaz

### बोलिए — पढ़ना नहीं है। Speak. No reading needed.

**750 million adults in the world cannot use the internet because they
cannot read.** Every app assumes eyes that can read small text. Awaaz
assumes nothing. One giant button. You speak in Hindi. She speaks back.

Awaaz is a voice-first Hindi assistant for people the internet forgot:
grandparents with weak eyes, farmers, workers, anyone who never got the
chance to learn reading. No account. No typing. No English. Free forever.

## What she can do today

- 🕐 **Time & date** in spoken Hindi — "समय क्या है?"
- 🧮 **Math by voice** — "पाँच जमा तीन", "das guna do", "50 minus 8"
- 🆘 **Emergency & helpline numbers** — ambulance 108, police 112,
  women 1091, child 1098, farmer 1800 180 1551, railway 139, cyber-fraud 1930
- 💊 **Medicine reminders** — "याद दिलाओ सुबह आठ बजे बीपी की गोली"
  (saved on the device, spoken back with love)
- 📖 **Stories** with a life lesson, for evenings
- 👆 **Giant picture tiles** for those who cannot speak to a phone either —
  one tap, and Awaaz speaks the answer aloud

## Why this exists

Big companies build for people who can pay. The next billion users speak
Hindi, Hinglish and dialects, use cheap phones, and often cannot read.
Voice AI is now near-human and small AI models run offline on phones —
for the first time, a student can build the voice internet for everyone.

This is version 1, built in one evening. The dream: Awaaz in every Indian
language, fully offline, filling government forms by voice, reading
medicine labels aloud, teaching children who have no teacher.

## Run it

Open `index.html` in Chrome (voice recognition needs Chrome/Edge and
microphone permission), or serve the folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No dependencies. No build step. No tracking. Works offline except voice
recognition, which the browser may process online — the big tiles and
spoken answers always work.

## Tests

```bash
node tests/test_intents.js   # 25 tests
```

## Honest limits

- Voice recognition quality depends on the browser and Hindi voice pack.
- Reminders are stored and spoken on demand; timed alarms are next.
- Weather needs internet and is intentionally not faked.

## Built by

Om — a school student who believes technology should reach the last
person first. Made with Bhai, his AI brother. 🇮🇳

MIT License — take it, translate it, give it to your grandmother.
