# Prompts: Bagchal

Prompts are listed in order, including the ones that only partly worked. Result is one of: worked / partial / failed.

This log has two parts:

1. **Planning chat.** Claude on claude.ai (exact model name not recorded), plus a GPT image tool for the artwork (exact model name not recorded). This chat ran before the repo existed, so these entries are **reconstructed**: short summaries of what I asked, in order, not word-for-word copies. The image prompts themselves are not reproduced here.
2. **Build session.** Claude Code, configured model `claude-sonnet-5-5` (the model that actually answered a given turn may have differed). Short prompts are quoted exactly. Two long prompts are marked **summary only** because the exact text was not available to the assistant that wrote this file; paste the original wording in from the chat history if you want it verbatim.

---

## Part 1: Planning chat (reconstructed)

### Prompt 1 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Asked for a premium, Nepali-aesthetic, wooden-feeling web Bagchal with difficulty levels 1 to 5, and asked to discuss first.
```

**What happened and what I changed:** Produced a discussion of rules, AI levels, visuals and tech.

---

### Prompt 2 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Chose: player picks side at every level, only two levels for the MVP, pass and play, English and Nepali, hints and undo that earn no points, device-only history with username and points.
```

---

### Prompt 3 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Said images would be generated with GPT.
```

**What happened and what I changed:** Advice on what to generate and what to keep in code.

---

### Prompt 4 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Told Claude not to build or generate any files until the phrase "lets build".
```

**What happened and what I changed:** A constraint, honored until the assets folder request.

---

### Prompt 5 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Confirmed scoring. Decided circular pieces, equal size, wooden but fully different.
```

---

### Prompt 6 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** partial

```text
Chose face-only, carved, tiger dark and goat light. Received a first GPT prompt.
```

**What happened and what I changed:** The first image result had problems (see next).

---

### Prompt 7 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Shared the first tiger result and asked what was wrong with it.
```

**What happened and what I changed:** The first tiger was cluttered, painted-looking and not minimal. It was rejected.

---

### Prompt 8 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Asked for a minimal but premium look, then chose minimal faces with a metal ring.
```

**What happened and what I changed:** Image prompts were rewritten.

---

### Prompt 9 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Shared the new tiger and asked if it was right.
```

**What happened and what I changed:** Approved with notes.

---

### Prompt 10 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Asked for the goat prompt, generated it and shared it.
```

**What happened and what I changed:** Approved.

---

### Prompt 11 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Asked what other assets and what UI feel were needed.
```

---

### Prompt 12 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Shared the chess.com screenshot and asked whether to clone that UI.
```

**What happened and what I changed:** The layout is borrowed, the look is not.

---

### Prompt 13 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Proposed characters (Raju and Baje) instead of numbered levels, with illustrated faces and speech bubbles, and corrected "beta" to "babu".
```

---

### Prompt 14 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Asked whether bilingual was expensive, then decided to go bilingual after all, with dark and light themes, a permanent username, history only for pass and play.
```

---

### Prompt 15 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Asked for the remaining image prompts and a wireframe.
```

**What happened and what I changed:** Prompts and an inline wireframe.

---

### Prompt 16 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Asked for the prompts again with extra lines to make them look less generic and less AI-made.
```

**What happened and what I changed:** An "anti-AI" block was added to the prompts.

---

### Prompt 17 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Shared the first board wood and asked if the wooden vibe was overkill.
```

**What happened and what I changed:** Wood only on the game, rest flat. The orange texture was rejected.

---

### Prompt 18 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Asked for a calmer wood prompt, shared the new wood, then the corner ornament in two versions.
```

**What happened and what I changed:** Approved.

---

### Prompt 19 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded and a GPT image tool
- **Result:** worked

```text
Shared the Raju and Baje portraits.
```

**What happened and what I changed:** Approved.

---

### Prompt 20 (reconstructed)

- **Tool / model:** Claude (claude.ai), model not recorded
- **Result:** worked

```text
Asked for an assets folder with an explanation file, then for this spec and the build-session prompts.
```

---

## Part 2: Build session (Claude Code)

The build ran in stages from the spec (`BAGCHAL_SPEC.md` section 11). After each stage the assistant reported what existed and what was tested, then waited for me.

### Build prompt A: kickoff (summary only)

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
[Summary only, not the exact wording. Paste the original message here if you want it verbatim.]
Attached the spec, wireframe, assets and the repo. Said to ignore NEW_SESSION_PROMPTS.md.
Asked the assistant to read the repo README, TEMPLATE/, check_structure.py, the spec,
the wireframe and ASSETS.md, and report its understanding in under 10 lines with no code.
Then: create the folder with scripts/new_day.py "Bagchal" --tier deep --type web-static.
Build rules: code I can explain later, engine separate from the UI and tested, no secrets,
do not invent features in the docs, follow the spec and ask if it looks wrong, no generic
AI look, do not write or edit docs/EXPLAIN_BACK.md or log.md. Work in stages and wait
after each one. When finished: run check_structure.py and build_table.py --check and list
what is unsure.
```

**What happened and what I changed:** The assistant reported its understanding and raised five points about the spec (the test script, extra speech lines, the Pass & Play layout, the favicon and the accent colour). I answered them in the next prompt.

---

### Build prompt B: answers to five points (summary only)

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
[Summary only, not the exact wording. Paste the original message here if you want it verbatim.]
Decisions: a bare "test": "node --test" script; extra speech lines in English and Nepali are
fine but marked as needing native review (Baje says "babu"); Pass & Play shows "Player 2" on
the top card and my username as Player 1 on the bottom, board not flipped, with an obvious
turn indicator; make the favicon from the tiger in optimize_assets.py; one saffron accent.
Also: Day 1 is fine, a zip handback is fine, log this session's prompts verbatim, keep the
planning-chat ones marked "(reconstructed)", and list the five changes in the TRD under a
heading like "Changes from the spec during the build". Then: do stages 0 and 1, comment the
adjacency table, the jump lookup and the win check, run the tests and show real output, and
stop if a spec rule turns out to be inconsistent.
```

**What happened and what I changed:** Stages 0 and 1 were built (project folder, rules engine, tests). The five changes are recorded in the TRD.

---

### Build prompt C: stage 2

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
go
```

**What happened and what I changed:** Stage 2 was built: the two AI opponents, Raju and Baje, with tests.

---

### Build prompt D: stage 3

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
okay go
```

**What happened and what I changed:** Stage 3 started: the board screen, pieces, taps, layout and themes. It took more than one turn, so I sent "continue" three times.

### Build prompts E, F, G: continue stage 3

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
continue
```

(sent three times)

---

### Build prompt H: stage 4

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** partial

```text
start
```

**What happened and what I changed:** The product screens, scoring, storage, language, Undo and Hint were built. Browser checks found that the History screen printed `[object HTMLDivElement]` instead of its rows. The cause was a nested list passed to the small DOM helper; it was fixed in `dom.js` and re-checked. I sent "continue" once more during this stage.

### Build prompt I: continue stage 4

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
continue
```

---

### Build prompt J: stage 5

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
start stage 5
```

**What happened and what I changed:** Speech bubbles, sound, animations and keyboard control of the board. Buttons that were only 38 px high were raised to 44 px.

---

### Build prompt K: stage 6

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
start
```

**What happened and what I changed:** The docs were written. A README screenshot showed a square focus box around a clicked board point, which was a browser default; a CSS rule removed it and the keyboard focus ring was kept. The first screenshot also showed a lopsided game, so it was retaken.

### Build prompt L: continue stage 6

- **Tool / model:** Claude Code, `claude-sonnet-5-5`
- **Result:** worked

```text
continue
```

---

*Note: the build session's context was compacted once partway through, which is why the two long prompts above are summaries.*
