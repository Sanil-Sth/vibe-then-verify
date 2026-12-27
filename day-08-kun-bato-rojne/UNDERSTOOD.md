# Kun Bato Rojne: what I need to understand

**What it does.** Shows science study paths after SEE. Explore goes one step at a time. Goal shows every route in the data to a career. Choices sit in a "Pick one" box; choosing one highlights its route.

**Flow.**
1. The page loads `js/data.js` as a script and turns the list into a lookup by block id.
2. `readHash()` reads the address (`#p=…` or `#g=…`) and sets the mode and path.
3. `render()` clears the screen and draws Explore or Goal.
4. A tap changes the path or career, then `update()` rewrites the hash and redraws.
5. "Details" (or a full-width block in Goal) opens a dialog with requirements, duration, sources, date checked and a report form.

**Files.** `index.html` (page), `css/style.css` (look), `js/app.js` (logic), `js/data.js` (facts), `assets/` (logos and favicon).

**Key concepts.**
- *Graph:* blocks are points, links are arrows. `leads_to` draws solid, `pending_edges` dashed or dotted.
- *Depth-first search:* `routes()` follows every arrow from SEE and keeps the paths ending at the career.
- *URL hash:* the part after `#` stores the state, so a link reopens it. Invalid steps are cut off.
- *Form service:* the report form sends JSON with `fetch` to formsubmit.co, which emails it on. The browser validates the name, email and message first.

**Weak spots.**
- Most careers depend on unverified links. A solid trail means "listed in the data", not "confirmed"; read the "Needs checking" or "Sources differ" label and open Details.
- A route on the map does not mean every student qualifies. Read the entrance requirements.
- A loop in the data would make `routes()` run forever.
- `data.js` is a copy with internal notes removed. Changes to the original do not reach it by themselves.
- Reports depend on formsubmit.co. It must be activated once from the inbox, it receives the sender's name and email, and anyone can send spam to it.
- Source links were not opened while building the app.
