import React from 'react';
import { PROVISIONAL_MODEL_PARAMETERS } from '../config/provisionalParameters';
import { LUMINA_ZONES, ZONE_MAP } from '../data/cityConfig';

export const ModelInfoPage: React.FC = () => {
  const params = PROVISIONAL_MODEL_PARAMETERS;

  return (
    <div className="max-w-5xl space-y-6">
      {/* Objective & Demonstration Scope */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#172B4D]">
          01. Project Objective &amp; Scope
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          <strong>FLOODWATCH</strong> is an Urban Flood Analysis and Drainage Decision-Support Platform demonstrating how urban stormwater accumulation, drainage capacity stress, infrastructure interventions, threshold alerts, and community reports can be analysed together in a structured interface.
        </p>
        <p className="text-sm text-slate-700 leading-relaxed">
          This application is an analytical and educational decision-support prototype, <strong>not</strong> a certified operational flood forecasting system. All modelled outputs are deterministic consequences of the configured equations and input datasets.
        </p>
      </section>

      {/* Lumina Town & Synthetic Data Explanation */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#172B4D]">
          02. Lumina Town &amp; Synthetic / Provisional Demonstration Data
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Lumina Town is a fictional, landlocked urban basin divided into six interconnected drainage zones spanning an elevation drop from 142 m in the northern uplands (Northgate Ridge) to 88 m at the southern retention wetlands (Southmeadow Outfall).
        </p>
        <div className="p-3.5 rounded-md bg-[#EAF0F7] text-xs text-[#172B4D] leading-relaxed">
          <strong>Provisional Parameter Notice ({params.configurationLabel}):</strong> Because no field-calibrated municipal dataset was supplied externally, all zone capacities, runoff coefficients, alert thresholds, and unit intervention costs are isolated in <code className="font-mono">src/config/provisionalParameters.ts</code> and <code className="font-mono">src/data/cityConfig.ts</code> as clearly labelled provisional demonstration inputs. They do not represent real-world gauge observations.
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="text-left py-2 pr-2 font-medium">Zone</th>
                <th className="text-right py-2 px-2 font-medium">Elev. (m)</th>
                <th className="text-right py-2 px-2 font-medium">Area (km²)</th>
                <th className="text-right py-2 px-2 font-medium">Runoff C</th>
                <th className="text-right py-2 px-2 font-medium">Storage Cap. S_max</th>
                <th className="text-right py-2 px-2 font-medium">Discharge Cap. Q_max</th>
                <th className="text-left py-2 pl-3 font-medium">Downstream Routing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LUMINA_ZONES.map((z) => (
                <tr key={z.id}>
                  <td className="py-2.5 pr-2 font-medium text-[#172B4D]">
                    {z.id} · {z.name}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">{z.elevationM}</td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">{z.areaKm2.toFixed(1)}</td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">{z.runoffCoefficient.toFixed(2)}</td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                    {z.storageCapacityM3.toLocaleString()} m³
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                    {z.dischargeCapacityM3h.toLocaleString()} m³/h
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600">
                    {z.downstreamLinks
                      .map((l) =>
                        l.target === 'OUTFALL'
                          ? `Terminal Outfall (${(l.fraction * 100).toFixed(0)}%)`
                          : `${l.target} ${ZONE_MAP[l.target].shortName} (${(l.fraction * 100).toFixed(0)}%)`
                      )
                      .join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Equations, Variable Definitions & Conservation */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#172B4D]">
          03. Equations, Variable Definitions &amp; Water-Balance Calculations
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          The simulation runs deterministically on an hourly timestep (<code className="font-mono">t = 0..23</code> for the 24-hour rainfall scenario, extended to <code className="font-mono">t = 24..71</code> with zero rainfall to track post-storm drainage recovery). Storage capacity (<code className="font-mono">S_max</code> in m³) and discharge capacity (<code className="font-mono">Q_max</code> in m³/h) are treated as distinct physical quantities.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded border border-slate-200 bg-[#EAF0F7]/40 space-y-2 font-mono">
            <div className="font-sans font-semibold text-[#172B4D] text-xs">Hourly Zone Water Balance</div>
            <div>1. V_runoff,i(t) = R_i(t) × A_i × 1,000 × C_i  [m³]</div>
            <div>2. V_in,i(t)     = Σ (f_u→i × V_discharged,u(t))  [m³]</div>
            <div>3. W_avail,i(t)  = S_i(t-1) + O_i(t-1) + V_runoff,i(t) + V_in,i(t)</div>
            <div>4. V_disch,i(t)  = min(W_avail,i(t), Q_max,i)  [m³/h]</div>
            <div>5. W_rem,i(t)    = W_avail,i(t) − V_disch,i(t)  [m³]</div>
            <div>6. S_i(t)        = min(W_rem,i(t), S_max,i)  [m³]</div>
            <div>7. O_i(t)        = max(0, W_rem,i(t) − S_max,i)  [m³]</div>
          </div>

          <div className="p-4 rounded border border-slate-200 bg-[#EAF0F7]/40 space-y-2 text-slate-700">
            <div className="font-semibold text-[#172B4D]">Physical Distinctions &amp; Mass Conservation</div>
            <ul className="list-disc pl-4 space-y-1.5 leading-relaxed">
              <li>
                <strong>No Water Loss on Overflow:</strong> When remaining water exceeds <code className="font-mono">S_max,i</code>, the excess becomes surface overflow <code className="font-mono">O_i(t)</code> and remains in <code className="font-mono">W_avail,i(t+1)</code> until discharged downstream.
              </li>
              <li>
                <strong>Drainage Stress Index (DSI):</strong>{' '}
                <code className="font-mono">
                  {params.dsiWeights.dischargeLoadWeight}·(W_avail / Q_max) + {params.dsiWeights.storageLoadWeight}·(W_rem / S_max)
                </code>. Values &ge; 1.0 indicate demand exceeding nominal capacity.
              </li>
              <li>
                <strong>Recovery Time:</strong> Hours elapsed after peak accumulation until <code className="font-mono">O_i = 0</code> and <code className="font-mono">S_i &le; {(params.recoveryClearanceFraction * 100).toFixed(0)}%</code> of <code className="font-mono">S_max,i</code>.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Intervention, Alert Threshold & Limitations */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#172B4D]">
            04. Intervention &amp; Alert Methodology
          </h2>
          <ul className="text-xs text-slate-700 space-y-2 leading-relaxed list-disc pl-4">
            <li>
              <strong>Interventions:</strong> Drainage improvements scale <code className="font-mono">Q_max,i</code> by up to +{params.interventionBounds.maxDrainageIncreasePct}%, while retention improvements scale <code className="font-mono">S_max,i</code> by up to +{params.interventionBounds.maxRetentionIncreasePct}%. Baseline simulation objects remain untouched for exact comparison.
            </li>
            <li>
              <strong>Budget Optimisation:</strong> Evaluates incremental 10% and 20% drainage/retention steps across all 6 zones within a hypothetical budget using provisional unit rates (${params.budgetConfig.drainageCostPer10Pct}M per +10% drainage; ${params.budgetConfig.retentionCostPer10Pct}M per +10% retention) to minimise city-wide overflow volume-hours.
            </li>
            <li>
              <strong>Alert Thresholds:</strong> Low (&ge;{params.alertThresholds.lowStorageUtilPct}% storage), Moderate (&ge;{params.alertThresholds.moderateStorageUtilPct}% storage or DSI &ge;{params.alertThresholds.moderateDsi}), High (overflow &gt;0 or DSI &ge;{params.alertThresholds.highDsi}), Critical (overflow &ge;{params.alertThresholds.criticalOverflowM3.toLocaleString()} m³, DSI &ge;{params.alertThresholds.criticalDsi}, or &ge;{params.alertThresholds.criticalOverflowHours}h overflow).
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#172B4D]">
            05. Model Limitations &amp; Real-World Adaptation
          </h2>
          <ul className="text-xs text-slate-700 space-y-2 leading-relaxed list-disc pl-4">
            <li>
              <strong>Lumped Zone Representation:</strong> Each zone is modelled as a lumped storage-discharge node; sub-street hydraulic backwater, pipe pressurisation, and 2D overland terrain velocity are not resolved.
            </li>
            <li>
              <strong>Hourly Resolution:</strong> Sub-hourly cloudburst peaks (&lt;1 hour) are averaged into hourly rainfall depths.
            </li>
            <li>
              <strong>Real-World Implementation Pathway:</strong> Adapting FLOODWATCH to a real municipality requires replacing provisional inputs with surveyed catchment boundaries, verified imperviousness GIS layers, calibrated storm sewer hydraulic capacities, and validated historical rainfall-gauge calibration.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
