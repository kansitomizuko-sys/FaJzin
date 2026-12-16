import { RainfallScenario, ScenarioId } from '../types/floodwatch';

/**
 * THREE PREPARED 24-HOUR SYNTHETIC RAINFALL SCENARIOS (mm/h)
 *
 * Each scenario supplies 24 hourly rainfall depth values (hours 00..23)
 * for all six zones of Lumina Town.
 *
 * Notice: These are synthetic demonstration datasets created to illustrate
 * analytical flood behaviour and drainage decision-support workflows.
 */

export const RAINFALL_SCENARIOS: RainfallScenario[] = [
  {
    id: 'localised-heavy',
    name: 'Localised Heavy Rainfall',
    shortLabel: 'Localised Heavy',
    summary:
      'Intense convective storm cell concentrated over Market Quarter (Z3) and Central Basin (Z4) between hours 04 and 09, with light peripheral rainfall across surrounding zones.',
    hydrologicalFocus:
      'Demonstrates rapid flash accumulation in high-imperviousness commercial cores and local storage exceedance in Central Basin.',
    isSynthetic: true,
    hourlyRainfallMm: {
      Z1: [0, 0, 1, 2, 4, 6, 7, 5, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z2: [0, 0, 1, 3, 5, 8, 9, 6, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z3: [0, 1, 3, 8, 18, 32, 38, 29, 16, 8, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z4: [0, 1, 2, 7, 16, 28, 35, 26, 14, 7, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z5: [0, 0, 1, 3, 6, 10, 12, 9, 5, 3, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z6: [0, 0, 1, 2, 4, 6, 8, 6, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  },
  {
    id: 'widespread-moderate',
    name: 'Widespread Moderate Rainfall',
    shortLabel: 'Widespread Moderate',
    summary:
      'Sustained city-wide frontal storm delivering steady moderate rainfall (8–16 mm/h) across all six zones over a 14-hour window.',
    hydrologicalFocus:
      'Tests cumulative detention saturation, sustained drainage channel utilisation, and extended post-storm recovery across the whole network.',
    isSynthetic: true,
    hourlyRainfallMm: {
      Z1: [1, 3, 6, 9, 12, 14, 15, 14, 13, 11, 10, 8, 7, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0],
      Z2: [1, 3, 6, 9, 11, 14, 15, 14, 12, 11, 9, 8, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0],
      Z3: [1, 4, 7, 10, 13, 15, 16, 15, 13, 11, 9, 8, 6, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0],
      Z4: [1, 4, 7, 10, 13, 15, 16, 14, 13, 11, 9, 7, 6, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0],
      Z5: [1, 3, 6, 9, 12, 14, 15, 14, 12, 10, 9, 7, 6, 5, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0],
      Z6: [1, 3, 5, 8, 11, 13, 14, 13, 11, 10, 8, 7, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0],
    },
  },
  {
    id: 'upstream-downstream-overload',
    name: 'Upstream-to-Downstream Overload',
    shortLabel: 'Upstream-Downstream',
    summary:
      'Prolonged heavy rainfall in northern upland zones (Z1 & Z2) during hours 02–08, followed by secondary storm bands moving across central and southern zones (Z3–Z6) during hours 06–13.',
    hydrologicalFocus:
      'Demonstrates cascading inter-zone routing where upstream peak discharges arrive simultaneously at Central Basin (Z4) and Millpond (Z5), overloading downstream conveyance.',
    isSynthetic: true,
    hourlyRainfallMm: {
      Z1: [2, 8, 18, 28, 32, 30, 25, 19, 12, 7, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z2: [1, 6, 14, 22, 26, 25, 22, 16, 10, 6, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z3: [0, 2, 6, 12, 18, 22, 24, 20, 15, 10, 6, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z4: [0, 1, 3, 7, 12, 17, 22, 25, 23, 17, 11, 6, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z5: [0, 1, 2, 5, 9, 14, 18, 21, 20, 16, 11, 7, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      Z6: [0, 0, 2, 4, 7, 11, 14, 16, 17, 15, 12, 8, 5, 3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  },
];

export const SCENARIO_MAP: Record<ScenarioId, RainfallScenario> =
  RAINFALL_SCENARIOS.reduce(
    (acc, scenario) => {
      acc[scenario.id] = scenario;
      return acc;
    },
    {} as Record<ScenarioId, RainfallScenario>
  );
