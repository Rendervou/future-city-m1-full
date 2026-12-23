// Game assumptions, not real-world data. Money is in tenths of a billion rupiah (integers).
export const TYPES = {
  shophouse: { cost: 200, label: "Shophouses", residents: 40, jobs: 25, upkeep: 2, tax: 5, height: 1.5 },
  apartment: { cost: 600, label: "Apartments", residents: 200, jobs: 0, upkeep: 8, tax: 12, height: 3.9 },
  office: { cost: 900, label: "Office tower", residents: 0, jobs: 250, upkeep: 10, tax: 20, height: 4.7 },
  park: { cost: 100, label: "Park", residents: 0, jobs: 0, upkeep: 3, tax: 0, height: 0 },
  empty: { label: "Empty lot", residents: 0, jobs: 0, upkeep: 0, tax: 0, height: 0 },
  road: { cost: 50, label: "Road", residents: 0, jobs: 0, upkeep: 1, tax: 0, height: 0 },
};
export const BUILDABLE = ["shophouse", "apartment", "office", "park", "road"];
export const DEMOLISH_COST = 50;
export const START_BUDGET = 24000; // Rp 2.4T
export const START_OCCUPANCY = 0.9;
export const GROWTH_RATE = 0.1;
export const ROAD_CAPACITY = 500; // trips per road cell