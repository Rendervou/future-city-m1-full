import { START_BUDGET, START_OCCUPANCY, TYPES } from "./constants.js";

const PARKS = ["-3,-2", "2,3", "3,-3", "-2,2"];

function typeAt(x, z) {
  const id = `${x},${z}`;
  if (!x || !z) return "road";
  if (PARKS.includes(id)) return "park";
  if ((x * x + z * z + 3) % 5 < 3) return "shophouse";
  return Math.min(Math.abs(x), Math.abs(z)) === 1 ? "office" : "apartment";
}

export function createCity() {
  const cells = {};
  for (let x = -4; x <= 4; x++)
    for (let z = -4; z <= 4; z++) cells[`${x},${z}`] = typeAt(x, z);
  const capacity = Object.values(cells).reduce((sum, t) => sum + TYPES[t].residents, 0);
  return { tick: 0, budget: START_BUDGET, population: Math.round(capacity * START_OCCUPANCY), cells };
}
