// An outfit is { category: itemId }, so there can only be one item per category.
let outfit = {};
const CLASHING = [["red", "green"], ["red", "orange"], ["green", "orange"]];

const findItem = (id) => ITEMS.find((i) => i.id === id);
const wornItems = () => CATEGORIES.map((c) => findItem(outfit[c])).filter(Boolean);
const equip = (id) => { const i = findItem(id); if (i) outfit[i.category] = i.id; };
const unequip = (category) => delete outfit[category];
const pick = (category) => {
  const list = ITEMS.filter((i) => i.category === category);
  return list[Math.floor(Math.random() * list.length)].id;
};

function shuffle() {
  outfit = { shoes: pick("shoes"), bottoms: pick("bottoms"), tops: pick("tops") };
  if (Math.random() < 0.5) outfit.jackets = pick("jackets");
  if (Math.random() < 0.4) outfit.shades = pick("shades");
}

// Returns a friendly warning, or "" if nothing stands out.
function clashMessage() {
  // A jacket covers most of the top, but both still count.
  const worn = wornItems();
  const colors = worn.map((i) => i.color);
  const pair = CLASHING.find(([a, b]) => colors.includes(a) && colors.includes(b));
  if (pair) return `Heads up: ${pair[0]} and ${pair[1]} can fight each other. Wear it if you like it.`;
  if (worn.filter((i) => i.bold).length > 1) return "Heads up: two or more bold patterns. One plain piece could calm it down.";
  return "";
}
