# UNDERSTOOD: Nishu (Day 4)

**1. Why does the app have no backend, and where does the user's progress live?**

Answer: Everything Nishu needs can be done in the browser. The words and slang are fixed JSON files, and the test, rating and daily word are all simple calculations, so there is nothing for a server to do. Progress is saved in the browser's localStorage on that one device, under a single key called nishu.v1. The catch is that clearing browser data or switching to another device starts you from zero.

**2. In the placement test, what happens to the estimate after a correct answer and after a wrong answer? Why does the step shrink?**

Answer: The estimate starts at level 5. A correct answer moves it up by the step and a wrong answer moves it down by the step. The first step is big (2.25) and gets smaller after every answer, never going below 0.3. This works like a binary search: big jumps at the start to get close, then small adjustments to settle on your real level. I shrink it gently so one lucky early guess can still be corrected later.

**3. How is a question built from one word in words.json (the four options)? How does the test make sure a word never repeats?**

Answer: The app takes the right meaning and the three wrong meanings from quiz_options, puts all four together and shuffles them. To avoid repeats, every word that has been asked is added to a set of ids. When the next word is picked, anything already in that set is skipped.

**4. How is the final rating (1 to 10, one decimal) calculated from the test?**

Answer: After every answer the app records the estimate. The final rating is the average of the last 8 estimates, kept between 1 and 10 and rounded to one decimal. Averaging the last few answers means one lucky or unlucky answer at the end cannot decide the result.

**5. On a retest, why does the rating "blend" the old and new result? Work out one example: old rating 6.0, test result 8.0.**

Answer: A single test can be lucky or unlucky, so the old rating is not thrown away. The new rating is the old one plus 40 percent of the difference to the test result. With old 6.0 and test 8.0, the difference is 2.0, 40 percent of that is 0.8, so the new rating is 6.8. If you keep scoring high on later retests, the rating keeps climbing toward it.

**6. How is the word of the day chosen? What makes it the same word all day, and what happens when the band runs out of unseen words?**

Answer: The app looks for words not shown before whose difficulty is between your rating and your rating plus 1. Then it uses the date as a seed to pick one word from that list. The chosen word is saved with today's date, so on any later visit that day the app just returns the saved word. If no unseen words are left in the band, the band widens by one level on each side until it finds some. If you have seen every word, the history resets and it starts again.

**7. Which parts of the app are hidden or changed when the browser has no speech support, when storage is empty, or when the user is offline?**

Answer: Without speech support, the Listen button is hidden and everything else works. With empty storage, the app starts with default values and sends you to the welcome screen, then to the first test, because there is no rating yet. Offline, a service worker serves the saved copy of the app and data, so it still works after the first visit. The very first visit does need internet, and the Google Fonts may fall back to plain fonts when offline.

**8. What does verify.py prove, and what does it NOT prove about this app?**

Answer: It proves the project is structured correctly. The required files exist, the JSON files parse and have exactly the right fields, there are no duplicate ids, every image path in the code points to a real file, and no secrets are in the files. It does not prove the app actually works or looks right. It does not test the quiz logic, the rating maths, the word of the day, the layout, or how it behaves in different browsers. For that I have to click through it myself.