# Simulateur de cadenas — notes for Claude

A one-page web simulator that shows how the code of a combination lock can be worked out from the
digits seen on the closed lock, day after day. The owner of the lock never changes the code, but
opens it and scrambles the wheels "the same way" every time. The observer knows nothing about that
habit: the page infers both the habit and the code from the readings alone.

A personal, educational project for the owner (and anyone curious). The owner asks for changes in
French or English, reviews the result in the browser, then says "Yes, push it".

- Live: https://nicomeynet.github.io/cadenas-simulator/ (English: `?lang=en`)
- GitHub: public repo `nicoMeynet/cadenas-simulator`, GitHub account `nicoMeynet`,
  Pages served from the `main` branch, root folder. A push takes about 1 minute to go live.
- A copy of `index.html` was also published as a private claude.ai artifact from the owner's other
  account. That copy is optional and cannot be updated from another account; GitHub Pages is
  the reference.

## How to work on it

- **Commit and push only when the owner says so** (usually "Yes, push it"). Show what changed and
  how it was tested first.
- **Bump `APP_VERSION`** in `index.html` on every push: the date (`2026.12.22`), then `.2`, `.3`…
  for more pushes the same day. It is shown in the footer ("Version …" · © 2026 Nicolas Meynet).
- **Every new text in two languages**, French and English, in the `I18N` object of `index.html`
  (static elements use `data-i18n="key"`). Then run `python tools/i18n_check.py`: it must print `ok`.
- **Update `README.md`** (French, with a short English section) when a feature changes.
- **Test before proposing a push**: preview with `.claude/launch.json` ("cadenas-simulator",
  port 8785), at phone width (393 px) and on a big desktop (1440 px), in FR and EN, light and dark.
  Run a simulation to 99 % and press "Dévoiler le code". Check there is no sideways scrolling and
  no console error. For accuracy after changing the inference, paste `tools/accuracy-check.js`
  into the browser console and compare with the numbers written at the top of that file.
- Keep it a single self-contained file: no build step, no framework, no external script or font.

## Files

- `index.html` — the whole app (HTML + CSS + JS). Main parts of the script: `APP_VERSION`, `I18N` texts,
  `realOffset` (hidden owner behaviour), `BEHAV` (all habits tested), `infer` (inference),
  `render*` functions (lock, ranked codes, per-wheel charts, confidence curve), controls.
- `README.md` — user documentation (French + short English section).
- `CLAUDE.md` — this file. Keep it up to date when decisions change.
- `tools/i18n_check.py` — checks that FR and EN have the same keys and that every `data-i18n`
  key exists.
- `tools/accuracy-check.js` — console snippet: runs 300 random hidden habits for up to 500 days
  and counts sure and wrong verdicts at 95 % and 99 %.
- `.claude/launch.json` — local preview server (`python -m http.server 8785`).

## Data and storage

- No network calls, no data sources: everything is simulated in the browser with `Math.random`.
- Only stored value: the chosen language in `localStorage["cadenas-lang"]` ("fr" or "en"),
  wrapped in try/catch. Language order: `?lang=` in the URL, then that value, then the browser
  language (French if it starts with "fr", else English).
- No cookies, no accounts, no analytics.

## Design decisions (keep unless the owner changes them)

- **The observer knows nothing about the owner.** The real habit lives in a folded "Coulisses /
  Backstage" panel and is drawn at random for each new code (`randomBehaviour`: up 42 %, down
  42 %, both ways 16 %; min 1–2 clicks, max min+1..min+4; 0–4 % full turns; 0–2 % unusual turns).
  Unticking "Habitude tirée au hasard" lets you set it by hand.
- **Controls are only**: Démarrer/Arrêter (one big button), Vitesse (1 to 250 days per second),
  Dévoiler le code, Nouveau code, Nombre de chiffres (3, 4, 5, 6, 8, 10, 12). No step-by-step or
  +10/+100 buttons (removed on request).
- **Auto-stop at 99 %** (`STOP_AT`) the first time the leading code reaches it; pressing Démarrer
  again continues without stopping again. The message then says "Code trouvé au jour N…".
- **Main panels, in this order**: the lock (with "Vrai code : ? ? ? ?" under it and the status
  message), "Codes les plus probables" (top 10 codes with exact probability and the habit that
  explains each; the true code is highlighted green with a "VRAI CODE / TRUE CODE" tag after
  reveal, and added at the bottom if not in the top 10), then "Évolution jour après jour".
- **One chart per wheel**, single 0–100 % scale with a 50 % line: blue bar = share of days the digit
  is shown, green bar on top, **same width as blue**, slightly see-through = probability that the
  digit is the code. Blue and green numbers under the digits. Then the confidence curve of the
  leading code (green when right, red when wrong after reveal).
- The old elimination approach (candidate grid, tolerance, "combinations left" chart, Monte Carlo
  card, manual hypothesis settings, long "why it works" text) was **removed on request: do not
  bring it back**.
- **Inference** (`infer`): habits = every contiguous range of offsets 1–9 (read as "up a–b" or
  "down a–b", whichever needs fewer clicks) plus "both ways lo–hi" for lo ≤ hi ≤ 4. For each habit,
  a 3-part offset model fitted by maximum likelihood: uniform inside the range, a separate mass on
  offset 0 (full turn / forgot, capped at 10 %), uniform elsewhere. Prior −0.7 × max clicks
  (`LAMBDA`). Code probability = mixture over habits × per-wheel posteriors; candidates come from a
  beam search keeping 200 partial codes (needed for 8–12 digits). Probabilities are shown rounded
  down ("94.9 %" shows 94 %).
- **Known limit, by design**: without full turns, several codes explain the readings equally well
  (shifted copies, or code + 5 for symmetric "both ways" habits). The page then says it is not
  sure instead of guessing. More wheels make the habit easier to find (12 digits: ~30 days median).
- Long codes (more than 6 digits) are written without spaces, and the wheels then show only the
  current digit, larger, so they stay readable on a phone.

## Not verified on real hardware

- Only tested in the desktop app's built-in browser and its phone-size emulation (375–393 px):
  never on a real iPhone or Android phone, never in Safari or Firefox.
- The model is a simulation: no real lock or real owner was observed.
- The probabilities are a little overconfident: in the 2026-12-17 check (4 digits, 300 runs),
  5 of the 243 codes announced at 99 % were wrong (about 2 %), and 16 of 251 at 95 % (about 6 %).
  The wrong ones had all kinds of habits. A possible fix: calibrate the prior or the 10 % cap.

## Ideas not done yet

- Let the observer type real readings (from a real lock) instead of simulated ones.
- A short "how it works" explainer in both languages, if the owner wants one back.
- Share button (native share / copy link).
