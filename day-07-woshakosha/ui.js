const $ = (id) => document.getElementById(id);
let tab = "tops";

function make(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
function image(src, alt = "") {
  const img = make("img", { src, alt });
  img.onerror = () => console.warn("Missing image:", src);
  return img;
}
function thumb(item) {
  const [l, t, r, b] = item.box;
  const size = Math.max(r - l, b - t);
  const img = image(item.src);
  img.style.width = (102400 / size) + "%";
  img.style.left = (50 - (l + r) * 50 / size) + "%";
  img.style.top = (50 - (t + b) * 50 / size) + "%";
  return make("span", { className: "thumb" }, img);
}
const label = (c) => c[0].toUpperCase() + c.slice(1);

function renderInventory() {
  $("tabs").replaceChildren(...CATEGORIES.map((c) => {
    const button = make("button", { onclick: () => { tab = c; renderInventory(); } }, label(c));
    button.setAttribute("aria-pressed", c === tab);
    return button;
  }));
  $("items").replaceChildren(...ITEMS.filter((i) => i.category === tab).map((i) => {
    const worn = outfit[tab] === i.id;
    const button = make("button", { draggable: true }, thumb(i));
    button.setAttribute("aria-label", i.name);
    button.setAttribute("aria-pressed", worn);
    button.dataset.name = i.name;
    button.onclick = () => { worn ? unequip(i.category) : equip(i.id); render(); };
    button.ondragstart = (e) => e.dataTransfer.setData("text/plain", i.id);
    return button;
  }));
  // empty slots keep the grid the same size on every tab
  for (let n = $("items").children.length; n < 9; n++) $("items").append(make("span", { className: "empty" }));
}

let shown = []; // ids already on the stage, so only new layers animate
function renderStage() {
  const worn = wornItems();
  $("stage").replaceChildren(image("assets/model.png", "Model"), ...worn.map((i) => {
    const img = image(i.src, i.name);
    if (!shown.includes(i.id)) img.className = "new";
    return img;
  }));
  $("slots").replaceChildren(...CATEGORIES.map((c) => {
    const i = findItem(outfit[c]);
    const button = make("button", { disabled: !i, onclick: () => { unequip(c); render(); } },
      i ? thumb(i) : make("span", { className: "thumb" }), i ? "Remove" : label(c));
    button.setAttribute("aria-label", i ? "Remove " + i.name : c + " empty");
    button.dataset.cat = c;
    if (i && !shown.includes(i.id)) button.className = "just"; // flash newly equipped slot
    return button;
  }));
  shown = worn.map((i) => i.id);
  const warning = clashMessage();
  $("clash").replaceChildren(...(warning ? [make("img", { src: "assets/icons/warn.svg", className: "icon", alt: "" }), warning] : []));
}

function renderLooks() {
  const looks = loadLooks();
  $("saved").replaceChildren(...looks.map((look, index) => {
    const names = Object.values(look.outfit).map((id) => findItem(id)?.name).filter(Boolean);
    const restore = make("button", { title: names.join(", "), onclick: () => {
      outfit = {}; Object.values(look.outfit).forEach(equip); render();
    } }, `${look.tag} look ${looks.length - index}`);
    const remove = make("button", { onclick: () => { deleteLook(look.id); renderLooks(); } },
      make("img", { src: "assets/icons/bin.svg", className: "icon", alt: "" }));
    remove.setAttribute("aria-label", "Delete " + restore.textContent);
    return make("li", {}, restore, remove);
  }));
  $("message").textContent = looks.length ? "" : "No looks yet. Dress up and press Save.";
}

function render() { renderInventory(); renderStage(); }
function replay(node, name) { node.classList.remove(name); void node.offsetWidth; node.classList.add(name); }

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("logo").src = `assets/logo/wosha_kosha_${dark ? "dark" : "light"}_mode.png`;
  $("theme").querySelector("span").textContent = dark ? "Light" : "Dark";
}

$("theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  setTheme(dark); writeStore("woshakosha.dark", dark);
};
$("shuffle").onclick = () => { shuffle(); render(); replay($("stage"), "shake"); };
$("clear").onclick = () => { outfit = {}; render(); };
$("save").onclick = () => {
  if (!wornItems().length) { $("message").textContent = "Put something on first."; return; }
  if (!addLook($("tag").value, outfit)) { $("message").textContent = "This browser blocked saving."; return; }
  renderLooks(); replay($("saved"), "saved-pop");
};
$("stage").ondragover = (e) => { e.preventDefault(); $("stage").classList.add("over"); };
$("stage").ondragleave = () => $("stage").classList.remove("over");
$("stage").ondrop = (e) => {
  e.preventDefault(); $("stage").classList.remove("over");
  equip(e.dataTransfer.getData("text/plain")); render();
};

setTheme(readStore("woshakosha.dark", false));
render();
renderLooks();
