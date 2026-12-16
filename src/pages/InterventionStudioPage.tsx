import React, { useMemo, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { PROVISIONAL_MODEL_PARAMETERS } from '../config/provisionalParameters';
import { LUMINA_ZONES, ZONE_MAP } from '../data/cityConfig';
import { calculateInterventionCost, optimizeBudgetPlan } from '../engine/floodModel';
import {
  InterventionPlan,
  RainfallScenario,
  SimulationResult,
  ZoneId,
} from '../types/floodwatch';
import { ZoneComparisonChart } from '../components/charts/ZoneComparisonChart';

interface InterventionStudioPageProps {
  scenario: RainfallScenario;
  baselineSimulation: SimulationResult;
  improvedSimulation: SimulationResult;
  interventions: InterventionPlan;
  onUpdateZoneIntervention: (
    zoneId: ZoneId,
    drainageIncreasePct: number,
    retentionIncreasePct: number
  ) => void;
  onApplyInterventionPlan: (plan: InterventionPlan) => void;
  onResetInterventions: () => void;
  selectedZoneId: ZoneId;
  onSelectZone: (zoneId: ZoneId) => void;
}

export const InterventionStudioPage: React.FC<InterventionStudioPageProps> = ({
  scenario,
  baselineSimulation,
  improvedSimulation,
  interventions,
  onUpdateZoneIntervention,
  onApplyInterventionPlan,
  onResetInterventions,
  selectedZoneId,
  onSelectZone,
}) => {
  const bounds = PROVISIONAL_MODEL_PARAMETERS.interventionBounds;
  const budgetCfg = PROVISIONAL_MODEL_PARAMETERS.budgetConfig;

  const [budgetUnits, setBudgetUnits] = useState<number>(budgetCfg.defaultBudget);

  const selectedZone = ZONE_MAP[selectedZoneId];
  const currentIntv = interventions[selectedZoneId];
  const baseZ = baselineSimulation.zones[selectedZoneId];
  const impZ = improvedSimulation.zones[selectedZoneId];

  const activeCost = calculateInterventionCost(interventions);

  // Downstream zones directly fed by selectedZoneId
  const downstreamTargets = selectedZone.downstreamLinks.filter(
    (l): l is typeof l & { target: ZoneId } => l.target !== 'OUTFALL'
  );

  // Deterministic budget optimization
  const optimizationResult = useMemo(
    () => optimizeBudgetPlan(scenario, budgetUnits),
    [scenario, budgetUnits]
  );

  // Maintenance priority list sorted by rank (1 = highest priority)
  const maintenanceRanked = useMemo(
    () => [...baselineSimulation.orderedZones].sort((a, b) => a.maintenanceRank - b.maintenanceRank),
    [baselineSimulation]
  );

  const deltaAcc = impZ.peakAccumulatedM3 - baseZ.peakAccumulatedM3;
  const deltaOverflow = impZ.peakOverflowM3 - baseZ.peakOverflowM3;
  const deltaRecovery = impZ.recoveryTimeHours - baseZ.recoveryTimeHours;

  const cityDeltaOverflow =
    improvedSimulation.cityTotals.peakSimultaneousOverflowM3 -
    baselineSimulation.cityTotals.peakSimultaneousOverflowM3;
  const cityDeltaAcc =
    improvedSimulation.cityTotals.peakSimultaneousAccumulatedM3 -
    baselineSimulation.cityTotals.peakSimultaneousAccumulatedM3;

  return (
    <div className="space-y-6">
      {/* Studio Controls + Selected Zone Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Intervention Controls */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#172B4D]">
                Infrastructure Intervention Controls
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Adjust drainage discharge and retention storage capacity within supplied limits. Baseline outputs remain unchanged.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetInterventions}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#172B4D] bg-white border border-slate-300 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          </div>

          {/* Zone Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Select Target Zone
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {LUMINA_ZONES.map((z) => {
                const isSelected = z.id === selectedZoneId;
                const zIntv = interventions[z.id];
                const hasEdit = zIntv.drainageIncreasePct > 0 || zIntv.retentionIncreasePct > 0;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => onSelectZone(z.id)}
                    className={`px-2.5 py-2 rounded text-xs font-medium border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#172B4D] text-white border-[#172B4D]'
                        : hasEdit
                        ? 'bg-[#EAF0F7] text-[#2563EB] border-[#2563EB]/40'
                        : 'bg-white text-[#172B4D] border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="truncate">{z.id} · {z.shortName}</div>
                    {hasEdit && (
                      <div className={`text-[10px] font-mono ${isSelected ? 'text-slate-200' : 'text-[#2563EB]'}`}>
                        +{zIntv.drainageIncreasePct}% Q / +{zIntv.retentionIncreasePct}% S
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Intervention 1: Drainage Improvement */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="drainage-slider" className="font-semibold text-[#172B4D]">
                1. Drainage Capacity Improvement (Q_max)
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#0D9488]">
                +{currentIntv.drainageIncreasePct}%
              </span>
            </div>
            <input
              id="drainage-slider"
              type="range"
              min={bounds.minPct}
              max={bounds.maxDrainageIncreasePct}
              step={bounds.stepPct}
              value={currentIntv.drainageIncreasePct}
              onChange={(e) =>
                onUpdateZoneIntervention(
                  selectedZoneId,
                  Number(e.target.value),
                  currentIntv.retentionIncreasePct
                )
              }
              className="w-full accent-[#0D9488] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
              <span>Baseline: {selectedZone.dischargeCapacityM3h.toLocaleString()} m³/h</span>
              <span>
                Test: {Math.round(impZ.effectiveDischargeCapacityM3h).toLocaleString()} m³/h
              </span>
            </div>
          </div>

          {/* Intervention 2: Retention Improvement */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="retention-slider" className="font-semibold text-[#172B4D]">
                2. Retention Storage Improvement (S_max)
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#2563EB]">
                +{currentIntv.retentionIncreasePct}%
              </span>
            </div>
            <input
              id="retention-slider"
              type="range"
              min={bounds.minPct}
              max={bounds.maxRetentionIncreasePct}
              step={bounds.stepPct}
              value={currentIntv.retentionIncreasePct}
              onChange={(e) =>
                onUpdateZoneIntervention(
                  selectedZoneId,
                  currentIntv.drainageIncreasePct,
                  Number(e.target.value)
                )
              }
              className="w-full accent-[#2563EB] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
              <span>Baseline: {selectedZone.storageCapacityM3.toLocaleString()} m³</span>
              <span>
                Test: {Math.round(impZ.effectiveStorageCapacityM3).toLocaleString()} m³
              </span>
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#EAF0F7]/60 text-xs text-slate-700 flex items-center justify-between">
            <span>Estimated Plan Cost (Provisional Units)</span>
            <span className="font-mono tabular-nums font-semibold text-[#172B4D]">
              ${activeCost.toFixed(1)}M
            </span>
          </div>
        </div>

        {/* Right: Baseline vs Improved Comparison */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-[#172B4D]">
                  Baseline vs Improved Comparison — {selectedZone.id} ({selectedZone.name})
                </h3>
                <p className="text-xs text-slate-600">
                  Scenario: {scenario.name} · Baseline stays immutable
                </p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-600">
                City-wide peak overflow change:{' '}
                <strong
                  className={
                    cityDeltaOverflow < 0
                      ? 'text-[#16A34A]'
                      : cityDeltaOverflow > 0
                      ? 'text-[#DC2626]'
                      : 'text-[#172B4D]'
                  }
                >
                  {cityDeltaOverflow > 0 ? '+' : ''}
                  {Math.round(cityDeltaOverflow).toLocaleString()} m³
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-md border border-slate-200">
                <div className="text-xs text-slate-500">Peak Accumulated Water</div>
                <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                  <span className="text-sm text-slate-500 line-through">
                    {Math.round(baseZ.peakAccumulatedM3).toLocaleString()}
                  </span>
                  <span className="text-lg font-semibold text-[#172B4D]">
                    {Math.round(impZ.peakAccumulatedM3).toLocaleString()} m³
                  </span>
                </div>
                <div
                  className={`text-xs font-mono tabular-nums mt-1 ${
                    deltaAcc < 0 ? 'text-[#16A34A]' : deltaAcc > 0 ? 'text-[#DC2626]' : 'text-slate-500'
                  }`}
                >
                  {deltaAcc > 0 ? '+' : ''}
                  {Math.round(deltaAcc).toLocaleString()} m³ (
                  {baseZ.peakAccumulatedM3 > 0
                    ? `${((deltaAcc / baseZ.peakAccumulatedM3) * 100).toFixed(1)}%`
                    : '0%'}
                  )
                </div>
              </div>

              <div className="p-3.5 rounded-md border border-slate-200">
                <div className="text-xs text-slate-500">Peak Surface Overflow</div>
                <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                  <span className="text-sm text-slate-500 line-through">
                    {Math.round(baseZ.peakOverflowM3).toLocaleString()}
                  </span>
                  <span className="text-lg font-semibold text-[#172B4D]">
                    {Math.round(impZ.peakOverflowM3).toLocaleString()} m³
                  </span>
                </div>
                <div
                  className={`text-xs font-mono tabular-nums mt-1 ${
                    deltaOverflow < 0
                      ? 'text-[#16A34A]'
                      : deltaOverflow > 0
                      ? 'text-[#DC2626]'
                      : 'text-slate-500'
                  }`}
                >
                  {deltaOverflow > 0 ? '+' : ''}
                  {Math.round(deltaOverflow).toLocaleString()} m³
                </div>
              </div>

              <div className="p-3.5 rounded-md border border-slate-200">
                <div className="text-xs text-slate-500">Post-Peak Recovery Time</div>
                <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
                  <span className="text-sm text-slate-500 line-through">
                    {baseZ.recoveryTimeHours}h
                  </span>
                  <span className="text-lg font-semibold text-[#172B4D]">
                    {impZ.recoveryTimeHours} h
                  </span>
                </div>
                <div
                  className={`text-xs font-mono tabular-nums mt-1 ${
                    deltaRecovery < 0
                      ? 'text-[#16A34A]'
                      : deltaRecovery > 0
                      ? 'text-[#DC2626]'
                      : 'text-slate-500'
                  }`}
                >
                  {deltaRecovery > 0 ? '+' : ''}
                  {deltaRecovery} hours change
                </div>
              </div>
            </div>

            {/* Downstream Effects Inspection */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="text-xs font-semibold text-[#172B4D] mb-2">
                Downstream Effects from {selectedZone.id} ({selectedZone.shortName})
              </div>
              {downstreamTargets.length === 0 ? (
                <p className="text-xs text-slate-600">
                  {selectedZone.name} discharges directly to the Lumina Terminal Outfall; downstream municipal zones are unaffected.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {downstreamTargets.map((link) => {
                    const dsBase = baselineSimulation.zones[link.target];
                    const dsImp = improvedSimulation.zones[link.target];
                    const dsOverflowDelta = dsImp.peakOverflowM3 - dsBase.peakOverflowM3;
                    const dsInflowDelta = dsImp.totalUpstreamInflowM3 - dsBase.totalUpstreamInflowM3;

                    return (
                      <div key={link.target} className="p-3 rounded bg-[#EAF0F7]/50 text-xs">
                        <div className="font-semibold text-[#172B4D]">
                          &rarr; {link.target} · {ZONE_MAP[link.target].name}
                        </div>
                        <div className="mt-1 flex justify-between text-slate-600">
                          <span>24h Upstream Inflow Change:</span>
                          <span className="font-mono tabular-nums">
                            {dsInflowDelta > 0 ? '+' : ''}
                            {Math.round(dsInflowDelta).toLocaleString()} m³
                          </span>
                        </div>
                        <div className="mt-0.5 flex justify-between text-slate-600">
                          <span>Downstream Peak Overflow:</span>
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              dsOverflowDelta > 5
                                ? 'text-[#DC2626]'
                                : dsOverflowDelta < -5
                                ? 'text-[#16A34A]'
                                : 'text-[#172B4D]'
                            }`}
                          >
                            {Math.round(dsBase.peakOverflowM3).toLocaleString()} &rarr;{' '}
                            {Math.round(dsImp.peakOverflowM3).toLocaleString()} m³
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="mt-2 text-[11px] text-slate-500">
                City-wide peak accumulation change: {cityDeltaAcc > 0 ? '+' : ''}
                {Math.round(cityDeltaAcc).toLocaleString()} m³. Increasing upstream drainage without downstream capacity or retention can transfer peak volume downstream.
              </div>
            </div>
          </div>

          <ZoneComparisonChart
            baseline={baselineSimulation}
            improved={improvedSimulation}
            selectedZoneId={selectedZoneId}
            onSelectZone={onSelectZone}
            title="City-Wide Baseline vs Improved Peak Water Accumulation"
            subtitle="Compare all six zones simultaneously as interventions are adjusted"
          />
        </div>
      </section>

      {/* Budget Optimisation + Maintenance Priority */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Budget Optimiser */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#172B4D]">
                Deterministic Budget Optimisation (Provisional Cost Model)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {optimizationResult.objectiveDescription}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onApplyInterventionPlan(optimizationResult.plan)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0D9488] rounded-md hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply Optimal Plan</span>
            </button>
          </div>

          <div className="p-3.5 rounded-md bg-[#EAF0F7]/60 border border-slate-200/80">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="budget-slider" className="font-semibold text-[#172B4D]">
                Hypothetical Infrastructure Budget
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#2563EB]">
                ${budgetUnits.toFixed(0)}M (Used: ${optimizationResult.totalCostUnits.toFixed(1)}M)
              </span>
            </div>
            <input
              id="budget-slider"
              type="range"
              min={budgetCfg.minBudget}
              max={budgetCfg.maxBudget}
              step={budgetCfg.stepBudget}
              value={budgetUnits}
              onChange={(e) => setBudgetUnits(Number(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>Provisional unit rates: +10% Drainage = ${budgetCfg.drainageCostPer10Pct}M · +10% Retention = ${budgetCfg.retentionCostPer10Pct}M</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded border border-slate-200">
              <div className="text-slate-500">City Peak Overflow</div>
              <div className="font-mono tabular-nums font-semibold text-[#172B4D] mt-0.5">
                {Math.round(optimizationResult.baselinePeakOverflowM3).toLocaleString()} &rarr;{' '}
                {Math.round(optimizationResult.improvedPeakOverflowM3).toLocaleString()} m³
              </div>
            </div>
            <div className="p-3 rounded border border-slate-200">
              <div className="text-slate-500">Modelled Overflow Reduction</div>
              <div className="font-mono tabular-nums font-semibold text-[#16A34A] mt-0.5">
                {Math.round(optimizationResult.overflowReductionM3).toLocaleString()} m³ (
                {optimizationResult.overflowReductionPct.toFixed(1)}%)
              </div>
            </div>
            <div className="p-3 rounded border border-slate-200">
              <div className="text-slate-500">Max Zone Recovery Time</div>
              <div className="font-mono tabular-nums font-semibold text-[#172B4D] mt-0.5">
                {optimizationResult.baselineMaxRecoveryHours}h &rarr;{' '}
                {optimizationResult.improvedMaxRecoveryHours}h
              </div>
            </div>
          </div>

          {optimizationResult.allocations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="text-left py-2 font-medium">Zone</th>
                    <th className="text-right py-2 font-medium">Drainage Upgrade</th>
                    <th className="text-right py-2 font-medium">Retention Upgrade</th>
                    <th className="text-right py-2 font-medium">Provisional Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {optimizationResult.allocations.map((a) => (
                    <tr key={a.zoneId}>
                      <td className="py-2 font-medium text-[#172B4D]">
                        {a.zoneId} · {a.zoneName}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums text-[#0D9488]">
                        +{a.drainageIncreasePct}%
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums text-[#2563EB]">
                        +{a.retentionIncreasePct}%
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums text-slate-700">
                        ${a.costUnits.toFixed(1)}M
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No overflow occurs under this scenario requiring budget allocation.
            </p>
          )}
        </div>

        {/* Maintenance Priority */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <h3 className="text-sm font-semibold text-[#172B4D]">
            Zone Maintenance Priority Ranking
          </h3>
          <p className="text-xs text-slate-600 mt-0.5 mb-3">
            Combines modelled overflow duration, peak Drainage Stress Index, and provisional maintenance susceptibility.
          </p>

          <ul className="divide-y divide-slate-100">
            {maintenanceRanked.map((z) => {
              const cfg = ZONE_MAP[z.zoneId];
              return (
                <li key={z.zoneId} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#172B4D]">
                      #{z.maintenanceRank} · {cfg.id} {cfg.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      Index {(z.maintenancePriorityScore * 100).toFixed(0)} / 100
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{cfg.maintenanceNote}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};
