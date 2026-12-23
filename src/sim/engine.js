import { GROWTH_RATE, ROAD_CAPACITY, TYPES } from "./constants.js";

export function neighbors(cells, id) {
  const [x, z] = id.split(",").map(Number);
  return [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]
    .map(String)
    .filter((next) => cells[next] === "road");
}

// Only roads linked to the central junction carry traffic.
export function connectedRoads(cells) {
  const found = new Set(cells["0,0"] === "road" ? ["0,0"] : []);
  for (const id of found) neighbors(cells, id).forEach((next) => found.add(next));
  return found;
}

export function getMetrics({ cells, population }) {
  const list = Object.values(cells);
  const sum = (key) => list.reduce((total, t) => total + TYPES[t][key], 0);
  const roads = list.filter((t) => t === "road").length;
  const land = list.length - roads;
  const network = connectedRoads(cells).size;
  const capacity = sum("residents");
  const jobs = sum("jobs");
  const occupancy = capacity ? Math.min(1, population / capacity) : 0;
  const trips = population * 0.4 + jobs * 0.2;
  return {
    population,
    capacity,
    jobs,
    greenSpace: land ? (list.filter((t) => t === "park").length / land) * 100 : 0,
    congestion: network ? Math.min(100, (trips / (network * ROAD_CAPACITY)) * 100) : 0,
    monthlyBalance: Math.round(sum("tax") * occupancy - sum("upkeep")),
  };
}

export function snapshot(state) {
  const { population, congestion, capacity, monthlyBalance } = getMetrics(state);
  return {
    tick: state.tick, budget: state.budget, population, congestion, capacity, monthlyBalance,
    roads: connectedRoads(state.cells).size,
  };
}

// One tick is one game month. Pure: never mutates the input.
export function step(state) {
  const { capacity, monthlyBalance } = getMetrics(state);
  const next = {
    ...state,
    tick: state.tick + 1,
    population: state.population + Math.round((capacity - state.population) * GROWTH_RATE),
    budget: state.budget + monthlyBalance,
  };
  next.history = [...(state.history ?? [snapshot(state)]), snapshot(next)].slice(-24);
  return next;
}