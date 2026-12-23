import { describe, expect, it } from "vitest";
import { createCity } from "../src/sim/city.js";
import { getMetrics, step } from "../src/sim/engine.js";

describe("simulation", () => {
  it("is deterministic and does not mutate state", () => {
    const city = createCity();
    expect(step(city)).toEqual(step(createCity()));
    expect(city).toEqual(createCity());
  });
  it("derives green space from park cells", () => {
    expect(getMetrics(createCity()).greenSpace).toBe((4 / 64) * 100);
  });
  it("grows toward capacity without passing it", () => {
    let city = createCity();
    for (let i = 0; i < 100; i++) city = step(city);
    const { capacity, population } = getMetrics(city);
    expect(population).toBeLessThanOrEqual(capacity);
    expect(capacity - population).toBeLessThan(10);
  });
  it("handles an empty city", () => {
    const m = getMetrics({ cells: {}, population: 0 });
    expect([m.greenSpace, m.congestion, m.monthlyBalance]).toEqual([0, 0, 0]);
  });
});
