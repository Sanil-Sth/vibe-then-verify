// Seeded random numbers, so the map looks the same on every visit.

// ---- detail pass ----
let seed = 7;

const seededRandom = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export { seededRandom };
