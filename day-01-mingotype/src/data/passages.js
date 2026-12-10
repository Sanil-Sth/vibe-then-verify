/**
 * passages.js — original short passages (2 to 4 sentences each).
 *
 * Used by quote mode (together with the sentences). Written for this
 * project; plain ASCII; topics: nature, travel, learning, food, science,
 * habits. The `length` tag is derived from the character count.
 */

import { LENGTH_LIMITS } from '../config.js';
import { buildEntries } from '../utils/text.js';

const PASSAGE_TEXTS = [
  // --- nature
  'Every autumn, the maple trees along our street turn bright orange and red. Children rush outside to gather the fallen leaves and jump into the biggest piles. By evening, the whole neighborhood smells like woodsmoke and cold air.',
  'The river was calm in the early morning, and a thin mist rested on the water. A heron stood perfectly still near the bank, waiting for breakfast.',
  'Hiking up the hill takes about an hour, but the view is worth every step. At the top, a wide field of wild flowers sways in the breeze. You can see the lake, the village, and the far blue mountains. It is the perfect place to sit quietly and eat a simple lunch.',
  'In the forest, the light changes with every hour. Early in the day it is pale and golden, and at noon it falls in bright patches between the leaves. By evening, the trees glow with a deep, quiet orange.',
  'The storm passed quickly, and the garden sparkled afterward. Every leaf held a tiny drop of light.',
  'Near the top of the mountain, the trees grow smaller and the air feels thin. Moss covers the rocks, and tiny flowers hide in the cracks. A cold wind sweeps across the ridge, but the sun is warm on your face. For a few minutes, everything feels simple and still.',
  'Winter arrived overnight. When I opened the door, the yard was white, the air was still, and the only sound was my own footsteps in the snow.',
  'At dusk, the meadow fills with fireflies. They rise from the grass in slow, blinking clouds, and the children run among them with open hands. It feels like the night itself is whispering a secret.',
  'The sea was gray and restless in the morning, but by noon it had turned a deep, clear green. Gulls drifted above the rocks, and the smell of salt was everywhere. We sat on the sand with our shoes off and listened to the waves. No one spoke for a long time, and no one needed to.',

  // --- travel
  'We arrived in the small coastal town just as the shops were opening. The streets were narrow and paved with smooth stones, and every window seemed to hold a pot of flowers. After a short walk, we found a bench by the water and watched the boats come in.',
  'The night train rolled slowly through sleeping villages. I fell asleep to the steady rhythm of the wheels and woke up in a new country.',
  'Traveling by bicycle changes how you see a place. You notice the smell of fresh bread outside a bakery and the sound of a stream under a bridge. You can stop whenever something interests you, and no one is in a hurry. At the end of the day, your legs are tired, but your mind feels wonderfully clear.',
  'The ferry was crowded with commuters, tourists, and a few sleepy dogs. Everyone gathered at the rail to watch the city grow smaller. Soon there was only water, sky, and the steady sound of the engine.',
  'A map can show you where to go, but only walking teaches you what a place feels like. Keep both in your pocket.',
  'The best part of the trip was not the famous sights. It was the small moments: a shared table at a busy cafe, a kind stranger with directions, and a sunset that appeared when we least expected it.',
  'Before every trip, I make a short list of things I hope to see. Then I leave room for surprises, because they are usually better than the plan. A hidden courtyard, a street musician, or a friendly conversation can become the highlight of the journey. The list simply gives me a place to begin.',

  // --- learning
  'Learning to type well is a lot like learning to play an instrument. At first, every key feels strange and slow. With patient practice, your fingers begin to remember the way, and the words simply flow.',
  'When I started studying a new subject, I felt lost for the first few weeks. Then I began to write short summaries after every lesson. Those summaries showed me what I understood and what I still needed to review. Slowly, the confusion turned into confidence.',
  'Questions are the doorway to understanding. The more you ask, the more rooms you discover.',
  'A good notebook is more than a place to store information. It is a place to think, to test ideas, and to find mistakes before they matter. Many great discoveries began as a quick sketch on a page.',
  'Reading aloud helps you notice rhythm, spelling, and meaning all at once. Try it with a short paragraph each day. You may be surprised how quickly your voice becomes steadier. Over time, your typing will become smoother too, because your mind learns to move ahead of your hands.',
  'When you practice, focus on accuracy first and speed second. Fast, messy typing only teaches your fingers to repeat mistakes. Slow, careful typing builds a strong foundation, and speed will follow in its own time.',
  'Take breaks when your mind feels heavy. A short walk can untangle a problem that hours of staring could not.',
  'Teachers often say that confusion is a sign of growth. If everything feels easy, you may not be learning anything new. So when a problem feels tricky, smile, and keep going.',

  // --- food
  'On cold evenings, my father makes a big pot of vegetable soup. He chops the carrots, onions, and celery with careful, even strokes. By the time it is ready, the whole house smells wonderful, and nobody wants to leave the table.',
  'The little bakery on the corner sells warm rolls every morning. If you arrive early, you might even get one straight from the oven.',
  'To make a simple tomato sauce, begin by warming olive oil in a wide pan. Add chopped garlic and let it cook gently until it smells sweet. Pour in ripe tomatoes, a pinch of salt, and a few leaves of basil. Let everything simmer for twenty minutes, and then taste it.',
  'We spent the afternoon making dumplings together at the kitchen table. Some were neat and round, and others looked like tiny hats. They all tasted delicious, and the mess was part of the fun.',
  'A bowl of warm oatmeal with sliced bananas is my favorite way to start a cold morning. A spoonful of honey on top makes it even better.',
  'The farmers market opens early on Saturday mornings. We bring cloth bags and walk slowly past tables of apples, cheese, and bright flowers. Everything is fresh, and the vendors are always happy to chat.',
  'To bake a good loaf of bread, you need only flour, water, salt, and yeast. The real secret is time. Let the dough rise slowly in a warm, quiet corner of the kitchen. When it comes out of the oven, the crust should crackle softly as it cools.',

  // --- science
  'Every day, the sun sends enormous amounts of energy toward the earth. Plants capture some of that light and use it to make food. Animals then eat the plants, and the energy keeps moving through the living world.',
  'Have you ever wondered why the ocean tastes salty? Rain slowly wears away rocks and carries tiny amounts of salt to the rivers. The rivers flow into the sea, and over a very long time the salt builds up. Meanwhile, fresh water keeps evaporating, leaving the salt behind.',
  'A seed knows nothing about the seasons, yet it waits for warmth and water. When both arrive, it begins to grow.',
  'The moon does not make its own light. It simply reflects the light of the sun, and that is why it seems to change shape each month. Once you understand that, the night sky begins to feel a little friendlier.',
  'Birds migrate thousands of miles every year, and scientists are still learning how they do it. Some follow the stars, some follow coastlines, and some seem to feel the magnetic field of the earth. Young birds often travel with older ones and learn the route as they go. It is a remarkable journey for such small travelers.',
  'Lightning is a giant spark of electricity moving between clouds or between a cloud and the ground. It heats the air around it so quickly that the air expands with a loud crack. That crack is the thunder we hear a few seconds later.',
  'A rainbow is not an object that sits in one place. It is a pattern of light that depends on where you are standing. Two people standing side by side actually see slightly different rainbows.',

  // --- habits
  'I used to think that big changes required big efforts. Now I believe that small steps, taken every day, are more powerful. A single page, a short walk, or a quiet minute can slowly change the shape of a week.',
  "Put your keys in the same place every night. It's a tiny habit, but it saves you a surprising amount of morning stress.",
  "Every morning, my neighbor sets aside fifteen minutes for quiet practice. She turns off her phone, opens her notebook, and begins slowly. Some days the words come easily, and other days they don't. Either way, she shows up, and that is what matters most.",
  'A quiet morning routine can set the tone for the whole day. Stretch a little, drink some water, and write down one thing you want to finish. Then begin, and let the rest of the day unfold from there.',
  'Instead of aiming to be perfect, aim to be a little better than yesterday. That goal is kind, clear, and always within reach. Over many months, the results can be astonishing.',
  'Drink a glass of water before you check your messages. It is a small way to start the day on your own terms.',
  'Make your goals so small that they feel almost silly. One sentence, one push-up, one page. Once you begin, you will often keep going, and even if you stop, you have still kept your promise.',
];

/** @type {Array<{text: string, length: 'short'|'medium'|'long'}>} */
export const PASSAGES = buildEntries(PASSAGE_TEXTS, LENGTH_LIMITS.english);
