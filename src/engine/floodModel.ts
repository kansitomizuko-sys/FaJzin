import { PROVISIONAL_MODEL_PARAMETERS } from '../config/provisionalParameters';
import { LUMINA_ZONES, TOPOLOGICAL_ZONE_ORDER, ZONE_MAP } from '../data/cityConfig';
import {
  AlertSeverity,
  BottleneckSummary,
  BudgetOptimizationAllocation,
  BudgetOptimizationResult,
  FloodAlert,
  HourlyZoneState,
  InterventionPlan,
  RainfallScenario,
  SimulationResult,
  ZoneId,
  ZoneSimulationSummary,
} from '../types/floodwatch';

export function createZeroInterventionPlan(): InterventionPlan {
  return {
    Z1: { drainageIncreasePct: 0, retentionIncreasePct: 0 },
    Z2: { drainageIncreasePct: 0, retentionIncreasePct: 0 },
    Z3: { drainageIncreasePct: 0, retentionIncreasePct: 0 },
    Z4: { drainageIncreasePct: 0, retentionIncreasePct: 0 },
    Z5: { drainageIncreasePct: 0, retentionIncreasePct: 0 },
    Z6: { drainageIncreasePct: 0, retentionIncreasePct: 0 },
  };
}

export function cloneInterventionPlan(plan: InterventionPlan): InterventionPlan {
  return {
    Z1: { ...plan.Z1 },
    Z2: { ...plan.Z2 },
    Z3: { ...plan.Z3 },
    Z4: { ...plan.Z4 },
    Z5: { ...plan.Z5 },
    Z6: { ...plan.Z6 },
  };
}

export function hasActiveInterventions(plan: InterventionPlan): boolean {
  return TOPOLOGICAL_ZONE_ORDER.some(
    (id) => plan[id].drainageIncreasePct > 0 || plan[id].retentionIncreasePct > 0
  );
}

function classifyStressLevel(
  peakStorageUtilPct: number,
  peakOverflowM3: number,
  peakDsi: number,
  overflowHours: number
): AlertSeverity {
  const th = PROVISIONAL_MODEL_PARAMETERS.alertThresholds;
  if (
    peakOverflowM3 >= th.criticalOverflowM3 ||
    peakDsi >= th.criticalDsi ||
    overflowHours >= th.criticalOverflowHours
  ) {
    return 'Critical';
  }
  if (peakOverflowM3 > 0 || peakDsi >= th.highDsi) {
    return 'High';
  }
  if (peakStorageUtilPct >= th.moderateStorageUtilPct || peakDsi >= th.moderateDsi) {
    return 'Moderate';
  }
  return 'Low';
}

/**
 * Deterministic hourly water-balance simulation across the 6-zone DAG.
 *
 * Units:
 * - Rainfall depth R_i(t): mm
 * - Area A_i: km^2 (1 mm over 1 km^2 = 1,000 m^3)
 * - Volumes (runoff, inflow, stored, overflow): m^3
 * - Discharge capacity Q_max,i and hourly discharge rate: m^3/h
 *
 * Conservation of mass:
 * At each hour t:
 *   W_avail = S(t-1) + O(t-1) + V_runoff(t) + V_in(t)
 *   V_discharged(t) = min(W_avail, Q_max)
 *   W_rem = W_avail - V_discharged(t)
 *   S(t) = min(W_rem, S_max)
 *   O(t) = max(0, W_rem - S_max)
 *
 * Water never disappears when overflow occurs; O(t) carries forward into W_avail(t+1)
 * until drained downstream through Q_max.
 */
export function runFloodSimulation(
  scenario: RainfallScenario,
  interventions: InterventionPlan = createZeroInterventionPlan()
): SimulationResult {
  const horizon = PROVISIONAL_MODEL_PARAMETERS.simulationHorizonHours;
  const { dischargeLoadWeight, storageLoadWeight } = PROVISIONAL_MODEL_PARAMETERS.dsiWeights;
  const clearanceFraction = PROVISIONAL_MODEL_PARAMETERS.recoveryClearanceFraction;
  const maintWeights = PROVISIONAL_MODEL_PARAMETERS.maintenanceWeights;

  // Store hourly arrays and running state per zone
  const hourlyByZone: Record<ZoneId, HourlyZoneState[]> = {
    Z1: [],
    Z2: [],
    Z3: [],
    Z4: [],
    Z5: [],
    Z6: [],
  };

  const prevStored: Record<ZoneId, number> = { Z1: 0, Z2: 0, Z3: 0, Z4: 0, Z5: 0, Z6: 0 };
  const prevOverflow: Record<ZoneId, number> = { Z1: 0, Z2: 0, Z3: 0, Z4: 0, Z5: 0, Z6: 0 };

  const effectiveStorage: Record<ZoneId, number> = {} as Record<ZoneId, number>;
  const effectiveDischarge: Record<ZoneId, number> = {} as Record<ZoneId, number>;

  for (const zId of TOPOLOGICAL_ZONE_ORDER) {
    const z = ZONE_MAP[zId];
    const intv = interventions[zId];
    effectiveStorage[zId] = z.storageCapacityM3 * (1 + intv.retentionIncreasePct / 100);
    effectiveDischarge[zId] = z.dischargeCapacityM3h * (1 + intv.drainageIncreasePct / 100);
  }

  let totalOutfallDischargedM3 = 0;

  for (let hour = 0; hour < horizon; hour++) {
    const inflowAtHour: Record<ZoneId, number> = { Z1: 0, Z2: 0, Z3: 0, Z4: 0, Z5: 0, Z6: 0 };

    // Process in upstream-to-downstream topological order
    for (const zId of TOPOLOGICAL_ZONE_ORDER) {
      const z = ZONE_MAP[zId];
      const sMax = effectiveStorage[zId];
      const qMax = effectiveDischarge[zId];

      const rainfallMm =
        hour < PROVISIONAL_MODEL_PARAMETERS.rainfallWindowHours
          ? scenario.hourlyRainfallMm[zId][hour] ?? 0
          : 0;

      // 1 mm of rain on 1 km^2 = 1,000 m^3
      const runoffVolumeM3 = rainfallMm * z.areaKm2 * 1000 * z.runoffCoefficient;
      const upstreamInflowM3 = inflowAtHour[zId];
      const availableWaterM3 = prevStored[zId] + prevOverflow[zId] + runoffVolumeM3 + upstreamInflowM3;

      const dischargeRateM3h = Math.min(availableWaterM3, qMax);
      const remainingWaterM3 = Math.max(0, availableWaterM3 - dischargeRateM3h);
      const storedWaterM3 = Math.min(remainingWaterM3, sMax);
      const overflowVolumeM3 = Math.max(0, remainingWaterM3 - sMax);
      const totalAccumulatedM3 = storedWaterM3 + overflowVolumeM3;

      const storageUtilisationPct = sMax > 0 ? (storedWaterM3 / sMax) * 100 : 0;
      const dischargeUtilisationPct = qMax > 0 ? (dischargeRateM3h / qMax) * 100 : 0;
      const dsi =
        dischargeLoadWeight * (availableWaterM3 / qMax) +
        storageLoadWeight * (remainingWaterM3 / sMax);

      hourlyByZone[zId].push({
        hour,
        rainfallMm,
        runoffVolumeM3,
        upstreamInflowM3,
        availableWaterM3,
        dischargeRateM3h,
        remainingWaterM3,
        storedWaterM3,
        overflowVolumeM3,
        totalAccumulatedM3,
        storageUtilisationPct,
        dischargeUtilisationPct,
        dsi,
      });

      prevStored[zId] = storedWaterM3;
      prevOverflow[zId] = overflowVolumeM3;

      // Route discharged volume downstream according to configured split fractions
      for (const link of z.downstreamLinks) {
        const routedVolume = dischargeRateM3h * link.fraction;
        if (link.target === 'OUTFALL') {
          totalOutfallDischargedM3 += routedVolume;
        } else {
          inflowAtHour[link.target] += routedVolume;
        }
      }
    }
  }

  // Summarize metrics across the 24h rainfall window + recovery time over the 72h horizon
  const zoneSummaries: Record<ZoneId, ZoneSimulationSummary> = {} as Record<
    ZoneId,
    ZoneSimulationSummary
  >;

  for (const zId of TOPOLOGICAL_ZONE_ORDER) {
    const z = ZONE_MAP[zId];
    const states = hourlyByZone[zId];
    const sMax = effectiveStorage[zId];
    const qMax = effectiveDischarge[zId];

    let totalRainfallMm = 0;
    let totalRunoffM3 = 0;
    let totalUpstreamInflowM3 = 0;
    let totalDischargedM3 = 0;
    let peakAccumulatedM3 = 0;
    let peakAccumulatedHour = 0;
    let peakStoredM3 = 0;
    let peakOverflowM3 = 0;
    let peakOverflowHour: number | null = null;
    let cumulativeOverflowHours = 0;
    let peakStorageUtilisationPct = 0;
    let peakDischargeUtilisationPct = 0;
    let hoursAtFullDischarge = 0;
    let peakDsi = 0;
    let peakDsiHour = 0;

    for (const s of states) {
      if (s.hour < PROVISIONAL_MODEL_PARAMETERS.rainfallWindowHours) {
        totalRainfallMm += s.rainfallMm;
        totalRunoffM3 += s.runoffVolumeM3;
        totalUpstreamInflowM3 += s.upstreamInflowM3;
      }
      totalDischargedM3 += s.dischargeRateM3h;

      if (s.totalAccumulatedM3 > peakAccumulatedM3) {
        peakAccumulatedM3 = s.totalAccumulatedM3;
        peakAccumulatedHour = s.hour;
      }
      if (s.storedWaterM3 > peakStoredM3) {
        peakStoredM3 = s.storedWaterM3;
      }
      if (s.overflowVolumeM3 > peakOverflowM3) {
        peakOverflowM3 = s.overflowVolumeM3;
        peakOverflowHour = s.hour;
      }
      if (s.overflowVolumeM3 > 1) {
        cumulativeOverflowHours += 1;
      }
      if (s.storageUtilisationPct > peakStorageUtilisationPct) {
        peakStorageUtilisationPct = s.storageUtilisationPct;
      }
      if (s.dischargeUtilisationPct > peakDischargeUtilisationPct) {
        peakDischargeUtilisationPct = s.dischargeUtilisationPct;
      }
      if (s.dischargeRateM3h >= qMax * 0.999) {
        hoursAtFullDischarge += 1;
      }
      if (s.dsi > peakDsi) {
        peakDsi = s.dsi;
        peakDsiHour = s.hour;
      }
    }

    // Recovery time: hours elapsed after peak accumulation until O=0 and S <= 5% of S_max
    let recoveryTimeHours = 0;
    let recoveredWithinHorizon = true;
    const clearanceThresholdM3 = sMax * clearanceFraction;

    if (peakAccumulatedM3 > clearanceThresholdM3) {
      let clearedHour: number | null = null;
      for (let h = peakAccumulatedHour + 1; h < horizon; h++) {
        const st = states[h];
        if (st.overflowVolumeM3 <= 1 && st.storedWaterM3 <= clearanceThresholdM3) {
          clearedHour = h;
          break;
        }
      }
      if (clearedHour !== null) {
        recoveryTimeHours = clearedHour - peakAccumulatedHour;
      } else {
        recoveredWithinHorizon = false;
        recoveryTimeHours = horizon - peakAccumulatedHour;
      }
    }

    const stressLevel = classifyStressLevel(
      peakStorageUtilisationPct,
      peakOverflowM3,
      peakDsi,
      cumulativeOverflowHours
    );

    const maintenancePriorityScore =
      maintWeights.overflowDurationWeight * Math.min(1, cumulativeOverflowHours / 8) +
      maintWeights.dsiWeight * Math.min(1, peakDsi / 2.5) +
      maintWeights.susceptibilityWeight * z.maintenanceSusceptibility;

    zoneSummaries[zId] = {
      zoneId: zId,
      effectiveStorageCapacityM3: sMax,
      effectiveDischargeCapacityM3h: qMax,
      totalRainfallMm,
      totalRunoffM3,
      totalUpstreamInflowM3,
      totalDischargedM3,
      peakAccumulatedM3,
      peakAccumulatedHour,
      peakStoredM3,
      peakOverflowM3,
      peakOverflowHour,
      cumulativeOverflowHours,
      peakStorageUtilisationPct,
      peakDischargeUtilisationPct,
      hoursAtFullDischarge,
      peakDsi,
      peakDsiHour,
      recoveryTimeHours,
      recoveredWithinHorizon,
      stressLevel,
      maintenancePriorityScore,
      maintenanceRank: 1,
      hourly: states,
    };
  }

  // Assign maintenance ranks (1 = highest maintenance priority)
  const orderedZones = TOPOLOGICAL_ZONE_ORDER.map((id) => zoneSummaries[id]);
  const rankedForMaint = [...orderedZones].sort(
    (a, b) => b.maintenancePriorityScore - a.maintenancePriorityScore
  );
  rankedForMaint.forEach((z, idx) => {
    zoneSummaries[z.zoneId].maintenanceRank = idx + 1;
  });

  // Compute city-wide simultaneous totals across the 24h + recovery horizon
  let peakSimultaneousAccumulatedM3 = 0;
  let peakSimultaneousOverflowM3 = 0;
  for (let h = 0; h < horizon; h++) {
    let accSum = 0;
    let ovSum = 0;
    for (const zId of TOPOLOGICAL_ZONE_ORDER) {
      accSum += hourlyByZone[zId][h].totalAccumulatedM3;
      ovSum += hourlyByZone[zId][h].overflowVolumeM3;
    }
    if (accSum > peakSimultaneousAccumulatedM3) peakSimultaneousAccumulatedM3 = accSum;
    if (ovSum > peakSimultaneousOverflowM3) peakSimultaneousOverflowM3 = ovSum;
  }

  const totalRunoffM3 = orderedZones.reduce((sum, z) => sum + z.totalRunoffM3, 0);
  const zonesInOverflowCount = orderedZones.filter((z) => z.peakOverflowM3 > 1).length;
  const zonesUnderHighStressCount = orderedZones.filter(
    (z) => z.stressLevel === 'High' || z.stressLevel === 'Critical'
  ).length;
  const maxRecoveryTimeHours = Math.max(...orderedZones.map((z) => z.recoveryTimeHours));

  // Primary bottleneck: zone with highest composite stress (peak DSI * (1 + 0.1 * hoursAtFullDischarge))
  const bottleneckZone = [...orderedZones].sort((a, b) => {
    const scoreA = a.peakDsi + 0.15 * a.hoursAtFullDischarge + (a.peakOverflowM3 > 0 ? 0.5 : 0);
    const scoreB = b.peakDsi + 0.15 * b.hoursAtFullDischarge + (b.peakOverflowM3 > 0 ? 0.5 : 0);
    return scoreB - scoreA;
  })[0];

  const bottleneckCfg = ZONE_MAP[bottleneckZone.zoneId];
  const primaryBottleneck: BottleneckSummary = {
    zoneId: bottleneckZone.zoneId,
    zoneName: bottleneckCfg.name,
    reason:
      bottleneckZone.peakOverflowM3 > 0
        ? `Discharge capacity (${Math.round(bottleneckZone.effectiveDischargeCapacityM3h).toLocaleString()} m³/h) saturated for ${bottleneckZone.hoursAtFullDischarge}h, resulting in ${Math.round(bottleneckZone.peakOverflowM3).toLocaleString()} m³ peak surface overflow.`
        : `Peak Drainage Stress Index reached ${bottleneckZone.peakDsi.toFixed(2)} with ${bottleneckZone.peakStorageUtilisationPct.toFixed(0)}% detention storage utilisation.`,
    peakDsi: bottleneckZone.peakDsi,
    hoursAtFullDischarge: bottleneckZone.hoursAtFullDischarge,
    peakOverflowM3: bottleneckZone.peakOverflowM3,
  };

  return {
    scenarioId: scenario.id,
    zones: zoneSummaries,
    orderedZones,
    cityTotals: {
      totalRunoffM3,
      peakSimultaneousAccumulatedM3,
      peakSimultaneousOverflowM3,
      zonesInOverflowCount,
      zonesUnderHighStressCount,
      maxRecoveryTimeHours,
      totalOutfallDischargedM3,
    },
    primaryBottleneck,
  };
}

/**
 * Deterministic threshold-based alert generator.
 * Only generates alerts when supplied model outputs cross configured thresholds.
 */
export function generateSimulatedAlerts(sim: SimulationResult): FloodAlert[] {
  const th = PROVISIONAL_MODEL_PARAMETERS.alertThresholds;
  const alerts: FloodAlert[] = [];

  for (const summary of sim.orderedZones) {
    const cfg = ZONE_MAP[summary.zoneId];
    const states24 = summary.hourly.slice(0, PROVISIONAL_MODEL_PARAMETERS.rainfallWindowHours);

    // Determine exact earliest hour threshold is met
    const firstCriticalState = states24.find(
      (s) =>
        s.overflowVolumeM3 >= th.criticalOverflowM3 ||
        s.dsi >= th.criticalDsi ||
        summary.cumulativeOverflowHours >= th.criticalOverflowHours
    );
    const firstHighState = states24.find(
      (s) => s.overflowVolumeM3 > 1 || s.dsi >= th.highDsi
    );
    const firstModerateState = states24.find(
      (s) => s.storageUtilisationPct >= th.moderateStorageUtilPct || s.dsi >= th.moderateDsi
    );
    const firstLowState = states24.find(
      (s) => s.storageUtilisationPct >= th.lowStorageUtilPct
    );

    if (summary.stressLevel === 'Critical' && firstCriticalState) {
      alerts.push({
        id: `alert-${sim.scenarioId}-${summary.zoneId}-critical`,
        zoneId: summary.zoneId,
        zoneName: cfg.name,
        severity: 'Critical',
        title: `Critical Surface Overflow & Conveyance Overload`,
        reason:
          summary.peakOverflowM3 >= th.criticalOverflowM3
            ? `Modelled overflow (${Math.round(summary.peakOverflowM3).toLocaleString()} m³) exceeded critical threshold (${th.criticalOverflowM3.toLocaleString()} m³).`
            : `Drainage Stress Index (${summary.peakDsi.toFixed(2)}) or overflow duration (${summary.cumulativeOverflowHours}h) breached critical limit.`,
        measurementLabel: 'Peak Overflow / Peak DSI',
        measurementValue: `${Math.round(summary.peakOverflowM3).toLocaleString()} m³ · DSI ${summary.peakDsi.toFixed(2)}`,
        generatedHour: summary.peakOverflowHour ?? firstCriticalState.hour,
        timeGeneratedLabel: `Simulated Hour ${String(summary.peakOverflowHour ?? firstCriticalState.hour).padStart(2, '0')}:00`,
        recommendedAction: `Prioritise drainage clearance at ${cfg.landmarks[0]} and evaluate upstream retention or relief discharge in Intervention Studio.`,
        isSimulated: true,
      });
    } else if (summary.stressLevel === 'High' && firstHighState) {
      alerts.push({
        id: `alert-${sim.scenarioId}-${summary.zoneId}-high`,
        zoneId: summary.zoneId,
        zoneName: cfg.name,
        severity: 'High',
        title: `High Drainage Stress & Storage Exceedance`,
        reason:
          summary.peakOverflowM3 > 1
            ? `Temporary storage capacity (${Math.round(summary.effectiveStorageCapacityM3).toLocaleString()} m³) reached 100% with modelled surface overflow.`
            : `Peak Drainage Stress Index (${summary.peakDsi.toFixed(2)}) exceeded high threshold (${th.highDsi.toFixed(1)}).`,
        measurementLabel: 'Peak Overflow / Storage Util.',
        measurementValue: `${Math.round(summary.peakOverflowM3).toLocaleString()} m³ · ${summary.peakStorageUtilisationPct.toFixed(0)}%`,
        generatedHour: firstHighState.hour,
        timeGeneratedLabel: `Simulated Hour ${String(firstHighState.hour).padStart(2, '0')}:00`,
        recommendedAction: `Inspect trunk inlets (${cfg.maintenanceNote}) and monitor downstream routing.`,
        isSimulated: true,
      });
    } else if (summary.stressLevel === 'Moderate' && firstModerateState) {
      alerts.push({
        id: `alert-${sim.scenarioId}-${summary.zoneId}-moderate`,
        zoneId: summary.zoneId,
        zoneName: cfg.name,
        severity: 'Moderate',
        title: `Elevated Storage Utilisation Advisory`,
        reason: `Detention storage utilisation reached ${summary.peakStorageUtilisationPct.toFixed(0)}% (threshold ${th.moderateStorageUtilPct}%) without surface overflow.`,
        measurementLabel: 'Storage Util. / Peak DSI',
        measurementValue: `${summary.peakStorageUtilisationPct.toFixed(0)}% · DSI ${summary.peakDsi.toFixed(2)}`,
        generatedHour: firstModerateState.hour,
        timeGeneratedLabel: `Simulated Hour ${String(firstModerateState.hour).padStart(2, '0')}:00`,
        recommendedAction: `Verify grate and weir clearance in ${cfg.shortName}; remaining buffer ${Math.max(0, Math.round(summary.effectiveStorageCapacityM3 - summary.peakStoredM3)).toLocaleString()} m³.`,
        isSimulated: true,
      });
    } else if (firstLowState) {
      alerts.push({
        id: `alert-${sim.scenarioId}-${summary.zoneId}-low`,
        zoneId: summary.zoneId,
        zoneName: cfg.name,
        severity: 'Low',
        title: `Routine Stormwater Storage Notice`,
        reason: `Storage utilisation crossed ${th.lowStorageUtilPct}% advisory threshold (${summary.peakStorageUtilisationPct.toFixed(0)}% peak); full conveyance maintained.`,
        measurementLabel: 'Storage Util. / Peak DSI',
        measurementValue: `${summary.peakStorageUtilisationPct.toFixed(0)}% · DSI ${summary.peakDsi.toFixed(2)}`,
        generatedHour: firstLowState.hour,
        timeGeneratedLabel: `Simulated Hour ${String(firstLowState.hour).padStart(2, '0')}:00`,
        recommendedAction: `Normal stormwater operation; standard post-event inspection recommended.`,
        isSimulated: true,
      });
    }
  }

  const severityOrder: Record<AlertSeverity, number> = {
    Critical: 0,
    High: 1,
    Moderate: 2,
    Low: 3,
  };

  return alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}

export function calculateInterventionCost(plan: InterventionPlan): number {
  const { drainageCostPer10Pct, retentionCostPer10Pct } =
    PROVISIONAL_MODEL_PARAMETERS.budgetConfig;
  let total = 0;
  for (const zId of TOPOLOGICAL_ZONE_ORDER) {
    total += (plan[zId].drainageIncreasePct / 10) * drainageCostPer10Pct;
    total += (plan[zId].retentionIncreasePct / 10) * retentionCostPer10Pct;
  }
  return Math.round(total * 100) / 100;
}

/**
 * Deterministic Greedy + Pairwise Refinement Budget Optimiser.
 * Evaluates valid intervention steps across all 6 zones within the supplied
 * hypothetical budget, minimising city-wide cumulative overflow volume first
 * and peak simultaneous overflow / recovery time second.
 */
export function optimizeBudgetPlan(
  scenario: RainfallScenario,
  budgetUnits: number
): BudgetOptimizationResult {
  const baseline = runFloodSimulation(scenario, createZeroInterventionPlan());
  const { drainageCostPer10Pct, retentionCostPer10Pct, maxDrainageIncreasePct, maxRetentionIncreasePct } =
    PROVISIONAL_MODEL_PARAMETERS.budgetConfig
      ? {
          drainageCostPer10Pct: PROVISIONAL_MODEL_PARAMETERS.budgetConfig.drainageCostPer10Pct,
          retentionCostPer10Pct: PROVISIONAL_MODEL_PARAMETERS.budgetConfig.retentionCostPer10Pct,
          maxDrainageIncreasePct:
            PROVISIONAL_MODEL_PARAMETERS.interventionBounds.maxDrainageIncreasePct,
          maxRetentionIncreasePct:
            PROVISIONAL_MODEL_PARAMETERS.interventionBounds.maxRetentionIncreasePct,
        }
      : {
          drainageCostPer10Pct: 1.2,
          retentionCostPer10Pct: 0.9,
          maxDrainageIncreasePct: 60,
          maxRetentionIncreasePct: 60,
        };

  const stepPct = PROVISIONAL_MODEL_PARAMETERS.interventionBounds.stepPct; // 10%
  const plan = createZeroInterventionPlan();

  const objectiveScore = (sim: SimulationResult): number => {
    const totalOverflowHoursVolume = sim.orderedZones.reduce(
      (sum, z) => sum + z.hourly.reduce((hs, h) => hs + h.overflowVolumeM3, 0),
      0
    );
    return (
      totalOverflowHoursVolume +
      sim.cityTotals.peakSimultaneousOverflowM3 * 2 +
      sim.cityTotals.maxRecoveryTimeHours * 500
    );
  };

  let currentSim = baseline;
  let currentScore = objectiveScore(currentSim);
  let remainingBudget = budgetUnits;

  // Deterministic iterative marginal-benefit-per-cost hill-climbing (with 20% and 10% steps)
  while (remainingBudget >= Math.min(drainageCostPer10Pct, retentionCostPer10Pct) - 1e-6) {
    let bestEfficiency = 0;
    let bestMove: { zoneId: ZoneId; type: 'drainage' | 'retention'; deltaPct: number; cost: number } | null =
      null;

    for (const zId of TOPOLOGICAL_ZONE_ORDER) {
      for (const deltaPct of [20, 10]) {
        // Test drainage step
        if (plan[zId].drainageIncreasePct + deltaPct <= maxDrainageIncreasePct) {
          const cost = (deltaPct / stepPct) * drainageCostPer10Pct;
          if (cost <= remainingBudget + 1e-6) {
            const candidate = cloneInterventionPlan(plan);
            candidate[zId].drainageIncreasePct += deltaPct;
            const candSim = runFloodSimulation(scenario, candidate);
            const improvement = currentScore - objectiveScore(candSim);
            const efficiency = improvement / cost;
            if (improvement > 1 && efficiency > bestEfficiency) {
              bestEfficiency = efficiency;
              bestMove = { zoneId: zId, type: 'drainage', deltaPct, cost };
            }
          }
        }

        // Test retention step
        if (plan[zId].retentionIncreasePct + deltaPct <= maxRetentionIncreasePct) {
          const cost = (deltaPct / stepPct) * retentionCostPer10Pct;
          if (cost <= remainingBudget + 1e-6) {
            const candidate = cloneInterventionPlan(plan);
            candidate[zId].retentionIncreasePct += deltaPct;
            const candSim = runFloodSimulation(scenario, candidate);
            const improvement = currentScore - objectiveScore(candSim);
            const efficiency = improvement / cost;
            if (improvement > 1 && efficiency > bestEfficiency) {
              bestEfficiency = efficiency;
              bestMove = { zoneId: zId, type: 'retention', deltaPct, cost };
            }
          }
        }
      }
    }

    if (!bestMove) break;

    if (bestMove.type === 'drainage') {
      plan[bestMove.zoneId].drainageIncreasePct += bestMove.deltaPct;
    } else {
      plan[bestMove.zoneId].retentionIncreasePct += bestMove.deltaPct;
    }
    remainingBudget = Math.max(0, Math.round((remainingBudget - bestMove.cost) * 100) / 100);
    currentSim = runFloodSimulation(scenario, plan);
    currentScore = objectiveScore(currentSim);
  }

  const allocations: BudgetOptimizationAllocation[] = LUMINA_ZONES.filter(
    (z) => plan[z.id].drainageIncreasePct > 0 || plan[z.id].retentionIncreasePct > 0
  ).map((z) => ({
    zoneId: z.id,
    zoneName: z.name,
    drainageIncreasePct: plan[z.id].drainageIncreasePct,
    retentionIncreasePct: plan[z.id].retentionIncreasePct,
    costUnits:
      Math.round(
        ((plan[z.id].drainageIncreasePct / 10) * drainageCostPer10Pct +
          (plan[z.id].retentionIncreasePct / 10) * retentionCostPer10Pct) *
          100
      ) / 100,
  }));

  const baselinePeakOv = baseline.cityTotals.peakSimultaneousOverflowM3;
  const improvedPeakOv = currentSim.cityTotals.peakSimultaneousOverflowM3;
  const overflowReductionM3 = Math.max(0, baselinePeakOv - improvedPeakOv);
  const overflowReductionPct =
    baselinePeakOv > 0 ? (overflowReductionM3 / baselinePeakOv) * 100 : 0;

  return {
    budgetUnits,
    totalCostUnits: calculateInterventionCost(plan),
    allocations,
    plan,
    baselinePeakOverflowM3: baselinePeakOv,
    improvedPeakOverflowM3: improvedPeakOv,
    overflowReductionM3,
    overflowReductionPct,
    baselinePeakAccumulatedM3: baseline.cityTotals.peakSimultaneousAccumulatedM3,
    improvedPeakAccumulatedM3: currentSim.cityTotals.peakSimultaneousAccumulatedM3,
    baselineMaxRecoveryHours: baseline.cityTotals.maxRecoveryTimeHours,
    improvedMaxRecoveryHours: currentSim.cityTotals.maxRecoveryTimeHours,
    objectiveDescription:
      'Minimises cumulative city-wide overflow volume-hours, peak simultaneous surface overflow, and maximum zone recovery duration within the selected provisional budget.',
  };
}
