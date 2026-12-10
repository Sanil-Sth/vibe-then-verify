# Content guide

How to add typing content to Mingotype.

## Where content lives

| File | Contents | Used by |
|---|---|---|
| `src/data/sentences.js` | Single sentences, grouped by topic | time, words, and quote modes (english) |
| `src/data/passages.js` | 2 to 4 sentence passages | quote mode (english) |
| `src/data/codeSnippets.js` | `[language, ...lines]` snippets (python, java, c, js) | all modes (code) |
| `src/data/symbolDrills.js` | Rhythmic symbol and number patterns | all modes (symbols) |

To add something, append a string to the right array. The `length` tag (`short`, `medium`, `long`) is computed from the character count using `LENGTH_LIMITS` in `config.js`, so you never tag entries by hand.

## Rules for new content

1. **Original only.** Write it yourself. Do not copy or paraphrase closely from books, songs, poems, articles, websites, or code under restrictive licenses. Short generic code idioms are fine.
2. **Plain, pleasant English** about everyday topics: nature, travel, learning, food, science, habits.
3. **Plain ASCII only.** Straight quotes (`'` and `"`), hyphens, no curly quotes, em dashes, or accents. Every character must be typeable on a standard keyboard.
4. **Nothing offensive, political, or distressing.** Avoid rare proper nouns and awkward letter clusters.
5. **No duplicates.** The content test fails on repeated entries.

## Length targets

| Type | Target |
|---|---|
| Sentence | 40 to 190 characters (short up to 80, medium up to 160, long beyond) |
| Passage | 2 to 4 sentences, roughly 100 to 330 characters |
| Code snippet | 1 to 3 short lines |
| Symbol drill | One rhythmic line, 15 to 60 characters |

Keep a healthy mix of lengths so quote mode's length filter always has options.

## Punctuation balance

Across the whole set, aim for roughly:

- most entries end with a period,
- about one in ten is a question (`?`),
- about one in five contains a comma,
- about one in six contains an apostrophe (contractions such as `it's`, `don't`),
- a few contain a colon, semicolon, quotation marks, or a hyphenated word.

Mixed case should happen naturally (sentence starts, `I`, rare proper nouns). Do not overdo punctuation in any single entry.

## Code snippets

- Write each snippet as 1 to 3 lines. Lines are trimmed and joined with a space when typed.
- **Python must stay valid when flattened to one line**, so prefer one-liners such as `for i in range(10): print(i)`.
- Emphasize practice value: brackets `() [] {}`, operators `= + - * / % == !=`, quotes, semicolons, underscores, and digits.
- Tag the language (`python`, `java`, `c`, `js`) as the first array item. The list of languages is `CODE_LANGUAGES` in `config.js`; keep at least 10 snippets per language.

## Symbol drills

Short, rhythmic, and repetitive, such as `{} [] () <> ;;` or `1234 5678`. Use spaces between chunks, because spaces are where the typing engine moves to the next word.

## Check your work

Open `/tests/content.test.html` through a static server. It verifies counts, length tags, ASCII-only text, duplicates, passage sentence counts, symbol coverage, and that the generator never repeats a word back to back.
