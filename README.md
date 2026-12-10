
# Vibe, Then Verify

**30 projects vibecoded with AI. A human learns to understand, verify, and explain them.**

Building with AI is easy. Understanding what you build is harder. This is an attempt to do both.

> Vibe first. Then verify.

## Progress

<!-- PROGRESS:START -->
**1 / 30 shipped**

| Day | Project | What it does | Size | Stack | Links | Status | Learned |
|---|---|---|---|---|---|---|---|
| 1 | [Mingotype](day-01-mingotype) | A calm, flamingo-themed typing test with time, words, quote and zen modes, a results chart, personal bests and history. | Light | HTML, CSS, JavaScript (ES modules), Canvas 2D, localStorage, Vercel (static hosting) | [Live](https://mingotype.vercel.app) · [Docs](day-01-mingotype/docs/HOW_IT_WORKS.md) | ✅ shipped | Keeping the typing logic separate from the screen made the scoring testable, and running the app in a real browser found bugs that unit tests could not. |
<!-- PROGRESS:END -->

## Verification

Every project must include:

- Working code and a live demo.
- PRD, TRD, and actual AI prompts.
- Technical documentation.
- An explain-back test without AI.
- Project metadata and security checks.

## Structure

```text
vibe-then-verify/
├── .github/workflows/
├── TEMPLATE/
├── scripts/
├── day-01-mingotype/
└── README.md
```

## New Project

```bash
python scripts/new_day.py "Project Name" --tier standard --type web-static
python scripts/check_structure.py
python scripts/build_table.py
```

**Types:** `web-static`, `web-fullstack`, `cli`, `desktop`, `extension`, `bot`, `data`, `other`.

**Tiers:** `light`, `standard`, `deep`.

## License

See [LICENSE](LICENSE).
