# Vibe, Then Verify

**30 projects vibecoded with ai but a human tries to understand, verify and explain the logic and algorithms.**

Vibe coding makes it easy to ship things you don't understand. This repo is the fix. For every project I build with AI, I also document how it works, test whether I can explain it *without* the AI, and keep the specs, prompts and mistakes in the open.

> Vibe first. Then verify.

## Progress

<!-- PROGRESS:START -->
**0 / 30 shipped**

| Day | Project | What it does | Size | Stack | Links | Status | Learned |
|---|---|---|---|---|---|---|---|
| 1 | [Mingotype](day-01-mingotype) | A calm, flamingo-themed typing test with time, words, quote and zen modes, a results chart, personal bests and history. | Light | HTML, CSS, JavaScript (ES modules), Canvas 2D, localStorage, Vercel (static hosting) | [Live](https://mingotype.vercel.app) · [Docs](day-01-mingotype/docs/HOW_IT_WORKS.md) | 🚧 in progress | Keeping the typing logic separate from the screen made the scoring testable, and running the app in a real browser found bugs that unit tests could not. |
<!-- PROGRESS:END -->

*This table is generated from each project's `project.json`. Don't edit it by hand.*

## What "verified" means

A project only counts as shipped when it has all of this:

- [ ] **Working code** that runs from a fresh clone, and a live demo or demo video
- [ ] **README** with a screenshot and run instructions
- [ ] **`prompts/`**: the PRD, the TRD, the actual prompts I used (failures included) and a reflection
- [ ] **`docs/HOW_IT_WORKS.md`**: tech stack, concepts and algorithms in plain language
- [ ] **`docs/EXPLAIN_BACK.md`**: an explain-it-without-AI test, including the gaps I found
- [ ] **Security basics**: no committed secrets, config via `.env.example`
- [ ] **`project.json`**: metadata that feeds the table above

CI checks the structure and scans for secrets on every push.

## Project sizes

| Size | Rough effort | Typical project |
|---|---|---|
| Light | ~2 hours | small tool or script |
| Standard | ~4-5 hours | a complete small app |
| Deep | ~7-8 hours | full-stack or non-web build |

Projects are a mix of static web apps, full-stack apps, CLI tools and other non-web builds.

## Repo layout

```
vibe-then-verify/
├── README.md
├── RETROSPECTIVE.md        # written at the end
├── TEMPLATE/               # copied for every new project
├── scripts/
│   ├── new_day.py          # scaffold a new project folder
│   ├── build_table.py      # regenerate the progress table above
│   └── check_structure.py  # verify every project is complete
├── .github/workflows/      # CI: structure check + secret scan
└── day-01-example/
    ├── README.md
    ├── project.json
    ├── log.md
    ├── prompts/            # 01-PRD, 02-TRD, 03-PROMPTS, 04-REFLECTION
    ├── docs/               # HOW_IT_WORKS, EXPLAIN_BACK, ARCHITECTURE (optional)
    └── src/
```

## Starting a new project

```bash
python scripts/new_day.py "Project Name" --tier standard --type web-static
# ...build it, fill in the docs...
python scripts/check_structure.py   # is everything in place?
python scripts/build_table.py       # update the progress table
```

Types: `web-static`, `web-fullstack`, `cli`, `desktop`, `extension`, `bot`, `data`, `other`.
Tiers: `light`, `standard`, `deep`. Statuses: `planned`, `in-progress`, `shipped`.

## License

See [LICENSE](LICENSE).
