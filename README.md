# P30 Magnetism · Theory MC Cram Test

A static, no-build quiz site for last-minute review of the Physics 30 IB magnetism unit: **166 theory multiple-choice questions**, with extra weight on electromagnetic induction (moving conductors, flux, Faraday's law, Lenz's law, generators).

## Features
- **Presets:** Hardest 50 (a fixed, hand-picked set of the trickiest questions covering every topic, 30 of them on induction) · Induction focus · Full unit test · Quick 30 · Retry missed questions
- **Custom test:** pick topics and number of questions
- **Practice mode** (instant feedback with explanations) or **Exam mode** (answers revealed at the end)
- Questions and answer options are shuffled every time
- Results page with a per-topic breakdown and a full review of every answer
- Missed questions are remembered in your browser (localStorage)
- Hand-rule cheat sheet, keyboard shortcuts (1–4 / A–D, Enter), mobile and dark-mode friendly

Hand-rule convention: **right hand** for conventional current / positive charges, **left hand** for electron flow / negative charges.

## Deploy to GitHub Pages
Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch: **main**, folder **/ (root)** → Save.
The site will be live at `https://<username>.github.io/p30-magnetism-theory-mc-cram-test/` within a minute or two.

## Editing questions
All questions are in `questions.js`. Each entry is
`{ t: topicKey, h: 1 (optional), q: "question", o: [correct, wrong, wrong, wrong], a: 0, e: "explanation" }`.
Options are shuffled at runtime, so the correct answer can be listed first. Questions marked `h: 1` make up the Hardest 50 preset.
