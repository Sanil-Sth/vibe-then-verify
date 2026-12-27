# Kun Bato Rojne, explained

## What it does

The app is a map of what can follow SEE.

- **Explore** answers “what can I do next?” Each tap adds a step to your path.
- **Goal** answers “how do I become this?” It works out the routes to a career. When you pick a starting option, the box folds down and that route is highlighted.

## What happens when you use it

1. **Loading.** `index.html` loads `js/data.js`, which defines a list called `DATA`, then `js/app.js`. The app turns the list into an object keyed by id, so `nodes['exam-see']` finds a block directly.
2. **Reading the address.** `#p=exam-see.plus2-science-math` means Explore with two steps. `#g=career-doctor.diploma-pharmacy` means Goal, Doctor, with Pharmacy chosen.
3. **Drawing.** `render()` empties the map and builds it again from `mode`, `path`, `goal` and `pick` (your choice in Goal).
4. **Tapping.** A tap changes one of those values. `update()` writes it into the address and calls `render()`.
5. **Details.** The corner **i** opens a dialog for that block. So does tapping a full-width block in Goal.

## The graph

Each block stores where it can lead:

- `leads_to` holds listed links.
- `pending_edges` holds links still unverified or disputed.

`links(id)` merges the two and remembers which kind each was, so the screen can draw them differently.

## How routes are found

`routes()` starts at SEE and follows one link as far as it goes, then backs up and tries the next. This is **depth-first search**.

```js
if (last === target) return [route];   // reached the career: keep it
return links(last).flatMap(l => routes(target, [...route, l.to]));
```

A dead end has no links, so it returns nothing and drops out. Routes that differ only in the first choice after SEE are then grouped into one “way”.

## The report form

The browser checks that the fields are filled in and the email looks right. That checks only the format, not that the address exists. `fetch` then sends the text to FormSubmit, which emails it to `easypadh@gmail.com`.

## Where it can break

- **Trust:** a confirmed block can be reached through an unverified link, so read both the label and the details.
- **Loops:** if the data ever linked A to B and back to A, `routes()` would keep calling itself until the browser threw an error.
- **Stale data:** editing your original JSON changes nothing until `js/data.js` is regenerated.
- **Reports:** they fail if FormSubmit is down or not yet activated.

## Check yourself

If you added a new career block but no link pointed to it, what would Goal mode show, and why?
**Answer** The career would **appear in the dropdown**, but picking it would show **no route blocks**. The message would read:

> 0 route to [career name] in this data. Choose a starting option to highlight it.

**Why it appears:** the dropdown lists every block whose `type` is `career`. It doesn't check whether anything links to it.

**Why there's no route:** `routes()` starts at SEE and only moves along links. No link points to your new block, so the search never reaches it and returns an empty list. With no routes there are no "ways", so nothing gets drawn.

This assumes you added the block to `js/data.js` with the same fields as the others, including empty lists for links.

The message is also a small bug: "0 route" is bad grammar, and there's nothing to choose. It should say something like "No route to this career is listed yet." All 21 careers currently have a route, so students won't see it unless the data changes. 
