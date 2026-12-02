# Brag Plan: Admi (HESTIM)

Two cuts from one storyboard: **EN** (voice `af_heart`) and **FR** (voice `ff_siwis`).
The product UI stays in French in both cuts, because Admi always replies in French. Only the
captions and the narration change language.

## What is this app?
Admi is a WhatsApp assistant for HESTIM's prospective students. It understands Darija, Arabic
and English and always answers in French, using programmes read live from Odoo. When someone
wants to apply, it hands over to a person, and staff run everything from a console.

## The angle
"The handoff is the product." Most bots try to answer everything. Admi answers what it knows,
in French, and passes the person to a human at the right moment. The video follows one real
conversation from the student's phone to the staff console, where Sara takes control and Admi
steps back.

## Hook (first 2-3 seconds)
The Darija line from the evals, set in big type: **"Ina master 3andkoum ?"**, plus a gloss
("Darija for 'Do you have master's programmes?'"). At the same time, the bubble lands in a
WhatsApp-style phone.

## Key moments (the middle)
- "Admi écrit…" typing dots, then a French reply listing programmes as bullets ("• Master
  QHSE", "• Master Supply Chain"), ending with one question, as `instructions.md` requires.
- The student writes "Je veux m'inscrire en master supply chain, comment je fais ?" and Admi
  hands over. Pill: "Admi a transmis à admissions".
- The console: the "À traiter" filter, the yellow notice, then a cursor clicks **Prendre le
  contrôle**. The button flips to **Rendre à Admi**, the notice "Sara a pris le contrôle"
  appears and Sara replies.

## Outro / punchline
Navy iris from the console's Admi mark, then the mark, the wordmark and the console's own
placeholder line: *"Admi répond aux prospects ; vous reprenez la main quand il le faut."*
(EN: "Admi answers prospects. You take over when it matters.")

## User flow worth showing
Prospect writes in Darija → Admi replies in French with programmes → prospect wants to apply →
hand-over → staff take control in the console.

## Tone
- Preset: polished
- Creative direction: "quiet, premium product film for a school leadership demo"
- Interpretation: few scenes, a calm voice, one continuous phone stage, clean holds, no jokes.
  Confidence comes from showing the real flow.

## Format: landscape — 1920x1080, 30 fps
## Duration: EN ≈ 23.3 s, FR ≈ 24.6 s (driven by the generated narration)

## Visual identity (from `app/console/static/console.html`)
- Ground: `--chat` #edf1f5 with the console's dotted navy grid
- Navy: `--navy` #0b2e4f (top bars, outro ground) · Text: `--ink` #14202b · Muted #667585
- Accent: `--teal` #14a38b (Admi mark, primary button) · mark dot #ffd166
- Bubbles: Admi #d8f3ee / #0b5e50, staff #e9e7fb / #3c3489, notice #fff4cf / #6b4a07,
  alert #fde8e8 / #a32d2d
- Fonts: the console uses the system stack (`-apple-system, "Segoe UI", Roboto`), so the video
  uses Roboto (bundled).
- Strongest visual: the chat-style console with the teal "A" mark and its yellow dot.

## Privacy
The conversations, names (Salma, Yassine, Rania, Karim, Sara) and masked phone numbers in the
video are made up. No real HESTIM records, Odoo URLs or credentials appear.

## Share copy (draft)
Admi answers HESTIM's future students on WhatsApp in French, whatever language they write in,
and hands them to a real advisor when they're ready to apply.

## Audio direction
- Role: warm bed under continuous narration
- Music: happy-beats-business-moves-vol-12 (steady, clean), volume ≈ 0.15 under the voice,
  fade-in 0.5 s, fade-out over the last 1.2 s
- Music cue guidance: bundled preset `vol-12` (≈110 BPM). Strong cues: 18.56 s, 19.66 s, 22.93 s.
  Lock the outro mark landing to the nearest beat or strong cue (within ±0.15 s).
- Audio-reactive treatment: none. The bed sits at 0.15 under almost constant narration, so it
  would track the voice rather than the music.
- SFX posture: sparse (4-5 cues): soft drops on message bubbles, a mouse click on "Prendre le
  contrôle", and one low bell on the outro mark
- Restraint rule: nothing over the voice that competes with it, and no stingers on caption changes

## Voiceover script
| # | EN (af_heart) | FR (ff_siwis, speed 1.06) |
|---|---|---|
| 1 | A future student messages HESTIM on WhatsApp. In Darija. | Un futur étudiant écrit à HESTIM sur WhatsApp. En darija. |
| 2 | Admi answers in clear French, with programmes read live from Odoo. | Admi répond en français clair, avec les programmes lus en direct dans Odoo. |
| 3 | Ready to apply? Admi doesn't improvise. It hands over to admissions. | Il veut s'inscrire ? Admi n'improvise pas : il passe la main aux admissions. |
| 4 | In the console, the team sees what needs attention, takes control, and Admi steps back. | Dans la console, l'équipe voit ce qui est à traiter, prend le contrôle, et Admi se met en retrait. |
| 5 | Admi answers prospects. You take over when it matters. | Admi répond aux prospects. Vous reprenez la main quand il le faut. |

Each scene lasts 0.25 s lead + its line + 0.30 s tail; the last scene holds 1.3 s after the voice.

## Storyboard

### Scene 1 — Darija in — ≈4.1 s (EN) / 4.4 s (FR)
Left: eyebrow "A prospective student, on WhatsApp", headline "“Ina master 3andkoum ?”",
gloss. Right: the phone slides in, header "HESTIM · Admi, assistant virtuel"; the student's
bubble lands.
Sequential/interaction: bubble lands after the phone settles
Audio intent: calm start, the voice carries it · Audio-coupled idea: soft drop on the bubble
Transition mood: soft (caption blur swap; the phone stays)

### Scene 2 — French out — ≈4.4 / 5.1 s
Caption: "Any language in. **French out.**" / "Darija, arabe, anglais… **Réponse en
français.**" In the phone: "Admi écrit…" typing dots, then the programme list reply.
Sequential/interaction: typing, then the reply · Audio-coupled idea: drop when the reply lands
Transition mood: soft

### Scene 3 — Hand-over — ≈4.6 / 4.5 s
Caption: "Ready to apply? **Straight to a person.**" / "Prêt à s'inscrire ? **Direct vers un
conseiller.**" Student asks to enrol; Admi confirms someone from admissions will reply; a pill
"Admi a transmis à admissions" appears under the caption.
Audio-coupled idea: drop on the student bubble
Transition mood: clean (blur swap into the console on the same ground)

### Scene 4 — Console — ≈5.7 / 5.6 s
Caption: "Your team takes control. **Admi steps back.**" / "L'équipe reprend la main. **Admi
se met en retrait.**" A full recreation of the console: list with filters (À traiter 1), Salma
selected, yellow hand-over notice. The cursor clicks Prendre le contrôle, the button flips,
"Sara a pris le contrôle", Sara replies.
Sequential/interaction: simulated click · Audio-coupled idea: mouse click on the button
Transition mood: dramatic but clean (navy iris from the Admi mark)

### Scene 5 — Outro — ≈4.7 / 5.0 s
Navy ground, teal mark, "Admi", tagline, footer "WhatsApp · Console · Odoo" and "FISSA × HESTIM".
Audio-coupled idea: low bell on the mark landing (beat-locked)

**Music mood for this video:** steady, warm, understated
**Audio summary:** a quiet bed under a continuous voice, small drops on messages, one click and
one bell, then the music fades out under the final line.
