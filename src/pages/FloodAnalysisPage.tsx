import React from 'react';
import { LUMINA_ZONES, ZONE_MAP } from '../data/cityConfig';
import { RAINFALL_SCENARIOS } from '../data/scenarios';
import {
  MapMode,
  RainfallScenario,
  ScenarioId,
  SimulationResult,
  ZoneId,
} from '../types/floodwatch';
import { StatusText } from '../components/common/StatusText';
import { HourlyHydrographChart } from '../components/charts/HourlyHydrographChart';
import { ZoneComparisonChart } from '../components/charts/ZoneComparisonChart';
import { LuminaTownMap } from '../components/map/LuminaTownMap';

interface FloodAnalysisPageProps {
  scenario: RainfallScenario;
  onSelectScenario: (id: ScenarioId) => void;
  simulation: SimulationResult;
  selectedZoneId: ZoneId;
  onSelectZone: (id: ZoneId) => void;
  mapMode: MapMode;
  onMapModeChange: (mode: MapMode) => void;
}

export const FloodAnalysisPage: React.FC<FloodAnalysisPageProps> = ({
  scenario,
  onSelectScenario,
  simulation,
  selectedZoneId,
  onSelectZone,
  mapMode,
  onMapModeChange,
}) => {
  const zoneConfig = ZONE_MAP[selectedZoneId];
  const zoneSummary = simulation.zones[selectedZoneId];

  // Upstream zones feeding selectedZoneId
  const upstreamConnections = LUMINA_ZONES.flatMap((z) =>
    z.downstreamLinks
      .filter((l) => l.target === selectedZoneId)
      .map((l) => ({
        fromZone: z,
        link: l,
        fromSummary: simulation.zones[z.id],
      }))
  );

  return (
    <div className="space-y-6">
      {/* Prepared Rainfall Scenario Selector */}
      <section className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#172B4D]">
              Prepared 24-Hour Synthetic Rainfall Scenarios
            </h2>
            <p className="text-xs text-slate-600">
              Select a scenario to investigate zone-level runoff, storage utilisation, overflow, and inter-zone routing.
            </p>
          </div>
          <span className="text-xs text-slate-500">
            3 prepared scenarios · 24h rainfall + 48h recovery window
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {RAINFALL_SCENARIOS.map((sc) => {
            const isActive = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#2563EB] bg-[#EAF0F7]/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-sm font-semibold text-[#172B4D]">
                  {sc.name}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {sc.summary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Synchronised Zone Selector Strip */}
      <section className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-semibold text-[#172B4D]">
            Inspect Zone Physical Quantities &amp; Diagnostics
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {LUMINA_ZONES.map((z) => {
              const active = z.id === selectedZoneId;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onSelectZone(z.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#172B4D] text-white border-[#172B4D]'
                      : 'bg-white text-[#172B4D] border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {z.id} · {z.shortName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Distinct Physical Quantities Grid (Requirement: never confuse these 6 quantities) */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 pt-2">
          <div className="p-3 rounded-md bg-[#EAF0F7]/50 border border-slate-200/80">
            <div className="text-[11px] font-medium text-slate-500">1. Rainfall Depth (24h)</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[#172B4D] mt-0.5">
              {zoneSummary.totalRainfallMm.toFixed(0)} mm
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Peak {Math.max(...scenario.hourlyRainfallMm[selectedZoneId])} mm/h
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#EAF0F7]/50 border border-slate-200/80">
            <div className="text-[11px] font-medium text-slate-500">2. Runoff Volume (24h)</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[#172B4D] mt-0.5">
              {Math.round(zoneSummary.totalRunoffM3).toLocaleString()} m³
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Area {zoneConfig.areaKm2} km² · C={zoneConfig.runoffCoefficient}
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#EAF0F7]/50 border border-slate-200/80">
            <div className="text-[11px] font-medium text-slate-500">3. Storage Capacity</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[#172B4D] mt-0.5">
              {Math.round(zoneSummary.effectiveStorageCapacityM3).toLocaleString()} m³
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Max detention limit
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#EAF0F7]/50 border border-slate-200/80">
            <div className="text-[11px] font-medium text-slate-500">4. Peak Stored Water</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[#2563EB] mt-0.5">
              {Math.round(zoneSummary.peakStoredM3).toLocaleString()} m³
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {zoneSummary.peakStorageUtilisationPct.toFixed(0)}% capacity used
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#EAF0F7]/50 border border-slate-200/80">
            <div className="text-[11px] font-medium text-slate-500">5. Discharge Capacity</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[#0D9488] mt-0.5">
              {Math.round(zoneSummary.effectiveDischargeCapacityM3h).toLocaleString()} m³/h
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Full rate for {zoneSummary.hoursAtFullDischarge}h
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#EAF0F7]/50 border border-slate-200/80">
            <div className="text-[11px] font-medium text-slate-500">6. Peak Overflow Volume</div>
            <div
              className={`text-lg font-semibold font-mono tabular-nums mt-0.5 ${
                zoneSummary.peakOverflowM3 > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
              }`}
            >
              {Math.round(zoneSummary.peakOverflowM3).toLocaleString()} m³
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {zoneSummary.cumulativeOverflowHours > 0
                ? `${zoneSummary.cumulativeOverflowHours}h waterlogging`
                : 'No surface overflow'}
            </div>
          </div>
        </div>
      </section>

      {/* 24-Hour Hydrograph Chart & Zone Comparison */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7">
          <HourlyHydrographChart
            hourlyData={zoneSummary.hourly}
            storageCapacityM3={zoneSummary.effectiveStorageCapacityM3}
            dischargeCapacityM3h={zoneSummary.effectiveDischargeCapacityM3h}
            zoneName={`${zoneConfig.id} · ${zoneConfig.name}`}
          />
        </div>

        <div className="xl:col-span-5">
          <ZoneComparisonChart
            baseline={simulation}
            selectedZoneId={selectedZoneId}
            onSelectZone={onSelectZone}
            title="Zone-Wise Peak Water Accumulation"
            subtitle="Separates detained stored volume (blue) from surface overflow (red)"
          />
        </div>
      </section>

      {/* Upstream / Downstream Routing & Recovery Diagnostics */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#172B4D]">
              Upstream &amp; Downstream Network Impact — {zoneConfig.name}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Shows how water moves into and out of {zoneConfig.id} across Lumina Town&apos;s connected channels.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#172B4D]">
              Upstream Inflows Received (24h total:{' '}
              <span className="font-mono tabular-nums">
                {Math.round(zoneSummary.totalUpstreamInflowM3).toLocaleString()} m³
              </span>
              )
            </div>
            {upstreamConnections.length === 0 ? (
              <p className="text-xs text-slate-500">
                Headwater upland zone — receives no upstream urban drainage inflow.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {upstreamConnections.map(({ fromZone, link, fromSummary }) => (
                  <li key={fromZone.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-[#172B4D]">
                        {fromZone.id} ({fromZone.shortName}) &rarr; {zoneConfig.id}
                      </div>
                      <div className="text-[11px] text-slate-500">{link.channelName}</div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-[#172B4D] font-semibold">
                        {(link.fraction * 100).toFixed(0)}% split
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Peak {Math.round(fromSummary.effectiveDischargeCapacityM3h * link.fraction).toLocaleString()} m³/h cap
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="text-xs font-semibold text-[#172B4D]">
              Downstream Outflows &amp; Recovery
            </div>
            <ul className="divide-y divide-slate-100 text-xs">
              {zoneConfig.downstreamLinks.map((link) => (
                <li key={link.target} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-[#172B4D]">
                      {zoneConfig.id} &rarr;{' '}
                      {link.target === 'OUTFALL'
                        ? 'Municipal Outfall'
                        : `${link.target} (${ZONE_MAP[link.target].shortName})`}
                    </div>
                    <div className="text-[11px] text-slate-500">{link.channelName}</div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-slate-600">
                    {(link.fraction * 100).toFixed(0)}% routed
                  </div>
                </li>
              ))}
            </ul>
            <div className="p-3 bg-[#EAF0F7]/60 rounded text-xs flex items-center justify-between">
              <span className="font-medium text-[#172B4D]">Post-Peak Recovery Time</span>
              <span className="font-mono tabular-nums font-semibold text-[#172B4D]">
                {zoneSummary.recoveryTimeHours} hours{' '}
                {!zoneSummary.recoveredWithinHorizon && '(exceeds 72h horizon)'}
              </span>
            </div>
          </div>
        </div>

        {/* Complete 6-Zone Analytical Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-[#172B4D] mb-3">
            Complete Six-Zone Hydrological Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="text-left py-2 pr-2 font-medium">Zone</th>
                  <th className="text-right py-2 px-2 font-medium">Rain (mm)</th>
                  <th className="text-right py-2 px-2 font-medium">Runoff (m³)</th>
                  <th className="text-right py-2 px-2 font-medium">Storage Util.</th>
                  <th className="text-right py-2 px-2 font-medium">Peak Overflow</th>
                  <th className="text-right py-2 px-2 font-medium">Peak DSI</th>
                  <th className="text-right py-2 px-2 font-medium">Recovery</th>
                  <th className="text-right py-2 pl-2 font-medium">Stress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {simulation.orderedZones.map((z) => {
                  const cfg = ZONE_MAP[z.zoneId];
                  const isSelected = z.zoneId === selectedZoneId;
                  return (
                    <tr
                      key={z.zoneId}
                      onClick={() => onSelectZone(z.zoneId)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#EAF0F7]/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 pr-2 font-medium text-[#172B4D] whitespace-nowrap">
                        {cfg.id} · {cfg.shortName}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {z.totalRainfallMm.toFixed(0)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {Math.round(z.totalRunoffM3).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {z.peakStorageUtilisationPct.toFixed(0)}%
                      </td>
                      <td
                        className={`py-2.5 px-2 text-right font-mono tabular-nums font-semibold ${
                          z.peakOverflowM3 > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                        }`}
                      >
                        {Math.round(z.peakOverflowM3).toLocaleString()} m³
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {z.peakDsi.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {z.recoveryTimeHours}h
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <StatusText severity={z.stressLevel} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Synchronised Map on Analysis Page */}
      <section>
        <LuminaTownMap
          mode={mapMode}
          onModeChange={onMapModeChange}
          simulation={simulation}
          selectedZoneId={selectedZoneId}
          onSelectZone={onSelectZone}
        />
      </section>
    </div>
  );
};
