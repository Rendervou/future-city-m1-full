import { create } from "zustand";
import { createCity } from "../sim/city.js";
import { applyAction } from "../sim/actions.js";
import { step } from "../sim/engine.js";
import { loadCity, saveCity } from "../persistence/localSave.js";

const saved = loadCity();

export const useCityStore = create((set) => ({
  city: saved.city,
  broken: saved.broken,
  tool: null,
  message: saved.broken ? "Your save couldn't be read. Autosave is off until you start a new city." : "",
  setTool: (tool) => set({ tool, selected: null, message: "" }),
  clickCell: (id) =>
    set((s) => {
      if (!s.tool) return { selected: id };
      const { state, error } = applyAction(s.city, s.tool, id);
      return error ? { message: error } : { city: state, message: "" };
    }),
  nextMonth: () => set((s) => ({ city: step(s.city), message: "" })),
  newCity: () => set({ city: createCity(), broken: false, selected: null, tool: null, message: "" }),
  selected: null,
  night: false,
  running: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  select: (selected) => set({ selected }),
  toggleNight: () => set((s) => ({ night: !s.night })),
  toggleTraffic: () => set((s) => ({ running: !s.running })),
}));

useCityStore.subscribe((s, previous) => {
  if (!s.broken && s.city !== previous.city && !saveCity(s.city))
    useCityStore.setState({ message: "Couldn't save in this browser." });
});