# Hyperframes Composition Brief: Admi

## Objective
Create a short, polished launch video for Admi in two languages (EN and FR) with voiceover.

## Output
- Compositions: `en/composition/`, `fr/composition/` (generated from one source by `build.mjs`)
- Renders: `en/brag.mp4`, `fr/brag.mp4` · posters `en/brag.jpg`, `fr/brag.jpg`
- Format: landscape — 1920x1080, 30 fps
- Duration: EN ≈ 23.3 s, FR ≈ 24.6 s

## Source Material
- Project root: `mamsss121/hesmit-ai`
- Files read: `CLAUDE.md`, `README.md`, `app/console/static/console.html`,
  `app/bot/instructions.md`, `app/bot/tools.py`, `app/conversations/service.py`,
  `evals/whatsapp_cases.json`
- Product name: Admi (console title "Admi · Console HESTIM")
- Strongest claim: "Admi répond aux prospects ; vous reprenez la main quand il le faut."
- Key UI to recreate: the staff console (list, filters, chips, chat thread, notices, Prendre le
  contrôle / Rendre à Admi), plus a WhatsApp conversation
- Copy that must appear verbatim: "Ina master 3andkoum ?", "Admi écrit…", "À traiter",
  "Toutes", "Conseiller", "Prendre le contrôle", "Rendre à Admi", "Admi a transmis à admissions",
  "Sara a pris le contrôle", "Fiche CRM dans Odoo ↗", the console tagline

## Creative Direction
- Tone preset: polished; direction: quiet, premium product film for a school leadership demo
- Angle: the handoff is the product (see brag-plan.md)
- Hook: Darija line in big type, and the bubble lands in the phone
- Outro: navy iris → mark → tagline
- Avoid: generic SaaS language, abstract filler, any real personal data

## Visual Identity
- Ground #edf1f5 with navy dot grid · navy #0b2e4f · ink #14202b · teal #14a38b · dot #ffd166
- Font: Roboto (the console's system stack), weights 400/500/700

## Storyboard
1. Darija in — phone with the student's bubble, Darija headline + gloss
2. French out — typing, then the programme list reply
3. Hand-over — enrol request, Admi confirms, "Admi a transmis à admissions" pill
4. Console — click Prendre le contrôle → Rendre à Admi, "Sara a pris le contrôle", Sara replies
5. Outro — iris, mark, tagline

## Audio
- Role: warm bed under the voice · Music: vol-12 at ≈0.15, fade-in 0.5 s / fade-out 1.2 s
- Voice: one WAV per scene (Kokoro via `hyperframes tts`), starting 0.25 s into each scene
- Cue source: `assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json`;
  beat-lock the outro mark to the nearest beat or strong cue
- Audio-reactive: none (music sits under near-continuous narration; documented in the plan)
- SFX: interface/drop_001–003 on bubbles, ui/mouseclick1 on the click, impact/impactBell_heavy_000
  on the mark; volumes 0.45–0.7

## Hyperframes Instructions
Follow the Hyperframes contract (`format.md`, `motion.md`, `look.md`). Keep creation and
rendering local. `hyperframes check` is the gate before render.
