# Explain-back test: Bagchal

## 1. Explain it in 5 sentences

Bagchal is a Nepali board game where 4 tigers hunt 20 goats, and I built a browser version where you can play against two computer players or a friend. It runs fully in the browser with plain HTML, CSS and JavaScript, so there is no server and no database. The rules live in their own engine, separate from the screens, so I could test them without opening a browser. The computer players are Raju, who is mostly random, and Baje, who looks four moves ahead and scores each position. Your username, settings and history are saved on your own device, and the whole app works in English and Nepali.

## 2. Trace one input end to end

Say I'm playing goats against Baje and I tap the middle point to place a goat. The board is one SVG with an invisible circle on every point, and the circle I tapped tells game.js that point 12 was tapped. The board view knows nothing about rules, it only reports the tap. Game.js sees that goats are still being placed, so it asks the session to play a place move on point 12. The session checks that move against the engine's legal moves first, so even a bug in the screen can't break the rules. If the move is legal, the engine makes a new state and the old one goes into a history list, which is what Undo uses. The session then tells the screen something changed, and the screen redraws the board with a small animation. Now it's the tigers' turn, which is Baje, so the session waits about 900 ms, asks baje.js for a move and plays it the same way. When the game ends, the result is saved once to history in localStorage and I land on the Result screen.

## 3. Why, and what if

I used plain JavaScript with no framework and no build step because the game is small, and it means I can host it on any static site with nothing to break from dependencies. I used SVG for the board because the lines, pieces and tap areas all share one coordinate system and scale to any screen size.

If the neighbour list in board.js changed, both the rules and the drawing would change together, because both read from it. That's the point of it. If I had drawn the lines by hand, the picture and the rules could slowly drift apart.

To add a third computer player, I would write a new file in the ai folder with a chooseMove function that returns a legal move. Then I would add its name and thinking time to the session, add it to the Setup screen, and add its text to both the English and Nepali files. The engine would not need to change.

## Pitch

Bagchal is a game from Nepal that I wanted people to be able to play in a browser, so I built it with plain HTML, CSS and JavaScript and no server. The main design choice was to keep the rules in their own tested engine, separate from the screens. Because of that, I could add a computer opponent that thinks four moves ahead, plus undo, hints and a Nepali version, without ever breaking the rules. The part I'm proudest of is that the board's lines are drawn from the same data the rules use, so the picture and the game can't disagree. It's a small project, but it taught me how much easier everything gets when each part has one job.