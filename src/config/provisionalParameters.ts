/**
 * PROVISIONAL DEMONSTRATION PARAMETERS
 *
 * Notice: No external empirical calibration dataset or municipal sensor feed was
 * supplied for Lumina Town. All scientific weights, thresholds, intervention limits,
 * and unit cost factors below are isolated here as clearly labelled provisional
 * demonstration parameters so they can be replaced directly with verified city
 * engineering parameters without altering application logic or UI components.
 */

export const PROVISIONAL_MODEL_PARAMETERS = {
  isProvisional: true as const,
  configurationLabel: 'Provisional Demonstration Parameter Set (Lumina Town v1)',
  simulationHorizonHours: 72, // 24h rainfall window + 48h zero-rain recovery observation
  rainfallWindowHours: 24,
  recoveryClearanceFraction: 0.05, // Zone considered recovered when O(t)=0 and S(t) <= 5% of S_max

  // Drainage Stress Index (DSI) weights: DSI(t) = wQ * (W_avail / Q_max) + wS * (W_rem / S_max)
  dsiWeights: {
    dischargeLoadWeight: 0.5,
    storageLoadWeight: 0.5,
  },

  // Alert generation thresholds (applied deterministically to simulation outputs)
  alertThresholds: {
    lowStorageUtilPct: 50,
    moderateStorageUtilPct: 75,
    moderateDsi: 1.0,
    highDsi: 1.4,
    criticalOverflowM3: 15000,
    criticalDsi: 2.0,
    criticalOverflowHours: 4,
  },

  // Intervention studio bounds
  interventionBounds: {
    minPct: 0,
    maxDrainageIncreasePct: 60,
    maxRetentionIncreasePct: 60,
    stepPct: 10,
  },

  // Provisional hypothetical budget & cost parameters (in $ Million demonstration units)
  // Used strictly for deterministic budget-optimisation comparisons on Page 3.
  budgetConfig: {
    currencyLabel: 'Demonstration Budget Units ($M)',
    minBudget: 2,
    maxBudget: 24,
    defaultBudget: 12,
    stepBudget: 2,
    // Discrete step options evaluated by the deterministic optimiser
    candidateStepsPct: [0, 20, 40, 60] as const,
    // Cost per +10% increase in discharge or retention capacity
    drainageCostPer10Pct: 1.2,
    retentionCostPer10Pct: 0.9,
  },

  // Provisional maintenance priority formula weights
  maintenanceWeights: {
    overflowDurationWeight: 0.45,
    dsiWeight: 0.35,
    susceptibilityWeight: 0.2,
  },
} as const;
