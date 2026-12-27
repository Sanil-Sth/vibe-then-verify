// Saved looks live in this browser's localStorage.
const LOOKS_KEY = "woshakosha.looks";

function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (error) { console.warn("Could not read saved data", error); return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (error) { console.warn("Could not save", error); return false; }
}
function loadLooks() {
  const looks = readStore(LOOKS_KEY, []);
  return Array.isArray(looks) ? looks.filter((l) => l && l.outfit) : [];
}
function addLook(tag, worn) {
  return writeStore(LOOKS_KEY, [{ id: Date.now(), tag, outfit: { ...worn } }, ...loadLooks()]);
}
const deleteLook = (id) => writeStore(LOOKS_KEY, loadLooks().filter((l) => l.id !== id));
