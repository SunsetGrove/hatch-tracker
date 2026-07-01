/**
 * The 10 global (farmId = NULL, isSystemDefault = true) species_ref rows.
 * Shared between drizzle/seed.ts (initial DB seed) and any future
 * "reset reference data" tooling — single source of truth for the numbers.
 */
export interface SpeciesSeedRow {
  name: string;
  hatchDays: number;
  candleDay: number;
  lockdownDay: number;
  pickupDay: number;
  forcedAirTempF: string;
  stillAirTempF: string;
  incHumidityPct: string;
  lockdownHumidityPct: string;
  notes: string;
}

export const GLOBAL_SPECIES_SEED: SpeciesSeedRow[] = [
  {
    name: "Chicken",
    hatchDays: 21,
    candleDay: 10,
    lockdownDay: 18,
    pickupDay: 22,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–55%",
    lockdownHumidityPct: "65–75%",
    notes:
      "Most forgiving species. Ideal egg age under 7 days. Heritage breeds tolerate storage better than commercial strains.",
  },
  {
    name: "Turkey",
    hatchDays: 28,
    candleDay: 10,
    lockdownDay: 25,
    pickupDay: 29,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–55%",
    lockdownHumidityPct: "65–75%",
    notes:
      "Raise humidity 2–3% above chicken at lockdown. Heritage breeds are good setters. Do not assist pip before day 29.",
  },
  {
    name: "Coturnix Quail",
    hatchDays: 17,
    candleDay: 7,
    lockdownDay: 14,
    pickupDay: 18,
    forcedAirTempF: "99.5–100°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–50%",
    lockdownHumidityPct: "65–70%",
    notes:
      "Fast hatch — tight temperature control critical. Small eggs dry out fast; monitor humidity closely.",
  },
  {
    name: "Guinea Fowl",
    hatchDays: 28,
    candleDay: 10,
    lockdownDay: 25,
    pickupDay: 29,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–55%",
    lockdownHumidityPct: "65–75%",
    notes:
      "Similar to turkey. Keets are fragile at hatch — keep incubator closed as long as possible after first pip.",
  },
  {
    name: "Duck",
    hatchDays: 28,
    candleDay: 10,
    lockdownDay: 25,
    pickupDay: 29,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "50–55%",
    lockdownHumidityPct: "70–75%",
    notes:
      "Higher humidity than chickens. Mist eggs with warm water from day 7. Air cell check critical at lockdown.",
  },
  {
    name: "Muscovy Duck",
    hatchDays: 35,
    candleDay: 10,
    lockdownDay: 31,
    pickupDay: 36,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "50–55%",
    lockdownHumidityPct: "70–75%",
    notes:
      "Longest domestic hatch. Mist eggs daily from day 7. Lockdown day 31. Hardy at hatch.",
  },
  {
    name: "Goose",
    hatchDays: 30,
    candleDay: 10,
    lockdownDay: 25,
    pickupDay: 31,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "50–60%",
    lockdownHumidityPct: "70–75%",
    notes:
      "Highest humidity of all. Mist/cool eggs daily from day 7. Goslings take 24–48 hrs to emerge after pip.",
  },
  {
    name: "Bobwhite Quail",
    hatchDays: 23,
    candleDay: 7,
    lockdownDay: 20,
    pickupDay: 24,
    forcedAirTempF: "99.5–100°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–50%",
    lockdownHumidityPct: "65–70%",
    notes:
      "Similar to Coturnix but slightly longer. Good air movement essential. Sensitive to temperature spikes.",
  },
  {
    name: "Pheasant",
    hatchDays: 24,
    candleDay: 10,
    lockdownDay: 21,
    pickupDay: 25,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–55%",
    lockdownHumidityPct: "65–75%",
    notes:
      "Very similar to chicken. Ring-necked most common. Eggs often darker — candle carefully.",
  },
  {
    name: "Peafowl",
    hatchDays: 28,
    candleDay: 10,
    lockdownDay: 25,
    pickupDay: 29,
    forcedAirTempF: "99.5°F",
    stillAirTempF: "101–102°F",
    incHumidityPct: "45–55%",
    lockdownHumidityPct: "65–75%",
    notes:
      "Treat like turkey. Large eggs — ensure enough turning room. Peachicks are delicate for first 2 weeks.",
  },
];

/** Default egg source labels seeded for every newly registered farm. */
export const DEFAULT_EGG_SOURCES = [
  "Own Flock",
  "Shipped",
  "Local Purchase",
  "Trade",
  "Other",
];

/** Default incubator settings seeded onto every newly created farm. */
export const FARM_DEFAULTS = {
  incTempDefault: "99.5",
  incHumidityDefault: 50,
  lockdownHumidityDefault: 70,
};
