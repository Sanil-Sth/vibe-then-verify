
# Vibe, Then Verify

**30 AI-built projects. Understand, verify, and explain every line.**

Building with AI is easy. Understanding what you build is harder. This is an attempt to do both.

> Vibe first. Then verify.

## Progress

<!-- PROGRESS:START -->

**1 / 30 shipped**

| Day | Project | Description | Stack | Links |
|---|---|---|---|---|
| 01 | [Mingotype](day-01-mingotype) | A flamingo-themed typing test with multiple modes and performance tracking. | HTML, CSS, JavaScript | [Live](https://mingotype.vercel.app) · [Docs](day-01-mingotype/docs/HOW_IT_WORKS.md) |

<!-- PROGRESS:END -->

## Verification

Every project includes:

- Working code and a live demo.
- PRD, TRD, and AI prompts.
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
```

```bash
python scripts/check_structure.py
python scripts/build_table.py
```

**Types:** `web-static`, `web-fullstack`, `cli`, `desktop`, `extension`, `bot`, `data`, `other`.

**Tiers:** `light`, `standard`, `deep`.

## License

See [LICENSE](LICENSE).
