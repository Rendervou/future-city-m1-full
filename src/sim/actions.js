import { BUILDABLE, DEMOLISH_COST, TYPES } from "./constants.js";
import { getMetrics } from "./engine.js";

// tool is a buildable type or "demolish". Returns { state } or { error }.
export function applyAction(state, tool, id) {
  const current = state.cells[id];
  if (!current || id === "0,0") return { error: "The monument junction is protected." };
  const demolish = tool === "demolish";
  if (!demolish && !BUILDABLE.includes(tool)) return { error: "Unknown building type." };
  if (demolish && current === "empty") return { error: "This lot is already empty." };
  if (!demolish && current !== "empty") return { error: "Demolish this block first." };
  const cost = demolish ? DEMOLISH_COST : TYPES[tool].cost;
  if (cost > state.budget) return { error: "Not enough budget." };
  const next = { ...state, budget: state.budget - cost, cells: { ...state.cells, [id]: demolish ? "empty" : tool } };
  // Residents without a home leave immediately.
  next.population = Math.min(next.population, getMetrics(next).capacity);
  return { state: next };
}