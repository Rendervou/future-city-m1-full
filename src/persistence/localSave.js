import { createCity } from "../sim/city.js";
import { TYPES } from "../sim/constants.js";

const KEY = "future-city-save";
const VERSION = 1;

export function parseSave(text) {
  try {
    const { schemaVersion, city } = JSON.parse(text);
    const base = createCity().cells;
        const valid =
      schemaVersion === VERSION &&
      [city.tick, city.budget, city.population].every(Number.isInteger) &&
      Object.keys(base).every((id) => Object.hasOwn(TYPES, city.cells[id])) &&
      city.cells["0,0"] === "road" &&
      Object.keys(city.cells).length === Object.keys(base).length;
    return valid ? city : null;
  } catch {
    return null;
  }
}

// broken means a save exists but can't be read, so it must not be overwritten.
export function loadCity() {
  try {
    const text = localStorage.getItem(KEY);
    if (text === null) return { city: createCity(), broken: false };
    const city = parseSave(text);
    return { city: city ?? createCity(), broken: !city };
  } catch {
    return { city: createCity(), broken: true };
  }
}

export function saveCity(city) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ schemaVersion: VERSION, city }));
    return true;
  } catch {
    return false;
  }
}