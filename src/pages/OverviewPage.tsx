import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ZONE_MAP } from '../data/cityConfig';
import {
  CommunityReport,
  FloodAlert,
  MapMode,
  PageId,
  RainfallScenario,
  SimulationResult,
  ZoneId,
} from '../types/floodwatch';
import { StatusText } from '../components/common/StatusText';
import { LuminaTownMap } from '../components/map/LuminaTownMap';

interface OverviewPageProps {
  scenario: RainfallScenario;
  baselineSimulation: SimulationResult;
  activeSimulation: SimulationResult;
  hasInterventions: boolean;
  alerts: FloodAlert[];
  reports: CommunityReport[];
  selectedZoneId: ZoneId;
  onSelectZone: (zoneId: ZoneId) => void;
  mapMode: MapMode;
  onMapModeChange: (mode: MapMode) => void;
  onNavigate: (page: PageId) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  scenario,
  baselineSimulation,
  activeSimulation,
  hasInterventions,
  alerts,
  reports,
  selectedZoneId,
  onSelectZone,
  mapMode,
  onMapModeChange,
  onNavigate,
}) => {
  const sim = activeSimulation;
  const highStressZones = sim.orderedZones.filter(
    (z) => z.stressLevel === 'High' || z.stressLevel === 'Critical'
  );
  const moderateZones = sim.orderedZones.filter((z) => z.stressLevel === 'Moderate');
  const recentReports = [...reports]
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt))
    .slice(0, 3);
  const topAlerts = alerts.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Selected Scenario Banner & Key Findings Summary */}
      <section className="bg-[#EAF0F7]/70 border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="text-xs font-medium text-slate-600">
              Active Synthetic Scenario · {hasInterventions ? 'With Studio Interventions Applied' : 'Baseline Infrastructure'}
            </div>
            <h2 className="text-xl font-semibold text-[#172B4D] mt-1">
              {scenario.name}
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed mt-1.5">
              {scenario.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analysis')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Full Flood Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Short explanation of the most important findings */}
        <div className="mt-4 pt-4 border-t border-slate-200/80 text-sm text-[#172B4D]">
          <span className="font-semibold">Key Model Findings: </span>
          {sim.cityTotals.zonesInOverflowCount > 0 ? (
            <span>
              {sim.cityTotals.zonesInOverflowCount} of 6 zones experience surface overflow, led by{' '}
              <strong>
                {sim.primaryBottleneck.zoneId} ({sim.primaryBottleneck.zoneName})
              </strong>{' '}
              with a peak Drainage Stress Index of{' '}
              <span className="font-mono tabular-nums font-semibold">
                {sim.primaryBottleneck.peakDsi.toFixed(2)}
              </span>
              . City-wide simultaneous water accumulation peaks at{' '}
              <span className="font-mono tabular-nums font-semibold">
                {Math.round(sim.cityTotals.peakSimultaneousAccumulatedM3).toLocaleString()} m³
              </span>
              , requiring up to{' '}
              <span className="font-mono tabular-nums font-semibold">
                {sim.cityTotals.maxRecoveryTimeHours} hours
              </span>{' '}
              post-peak for full drainage recovery.
            </span>
          ) : (
            <span>
              All six zones remain within temporary storage capacity (zero surface overflow).{' '}
              {moderateZones.length > 0
                ? `${moderateZones.map((z) => ZONE_MAP[z.zoneId].shortName).join(', ')} reach moderate storage utilisation.`
                : 'Drainage stress remains low across Lumina Town.'}
            </span>
          )}
          {hasInterventions && (
            <span className="block mt-1.5 text-xs text-[#0D9488] font-medium">
              Active Intervention Comparison: Peak simultaneous overflow changed from{' '}
              {Math.round(baselineSimulation.cityTotals.peakSimultaneousOverflowM3).toLocaleString()} m³ (baseline) to{' '}
              {Math.round(sim.cityTotals.peakSimultaneousOverflowM3).toLocaleString()} m³.
            </span>
          )}
        </div>
      </section>

      {/* Purposeful Situation Metrics (Strictly Tied to Overview Questions) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">
            Peak Simultaneous Accumulation
          </div>
          <div className="text-2xl font-semibold text-[#172B4D] font-mono tabular-nums mt-1">
            {Math.round(sim.cityTotals.peakSimultaneousAccumulatedM3).toLocaleString()}
            <span className="text-xs font-normal text-slate-500 ml-1">m³</span>
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Total 24h runoff: {Math.round(sim.cityTotals.totalRunoffM3).toLocaleString()} m³
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">
            Zones Under High / Critical Stress
          </div>
          <div
            className={`text-2xl font-semibold font-mono tabular-nums mt-1 ${
              highStressZones.length > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
            }`}
          >
            {highStressZones.length} / 6
          </div>
          <div className="text-xs text-slate-600 mt-1 truncate">
            {highStressZones.length > 0
              ? highStressZones.map((z) => `${z.zoneId} (${ZONE_MAP[z.zoneId].shortName})`).join(', ')
              : 'No high-stress zones in active run'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">
            Primary Drainage Bottleneck
          </div>
          <div className="text-lg font-semibold text-[#172B4D] mt-1 truncate">
            {sim.primaryBottleneck.zoneId} · {sim.primaryBottleneck.zoneName}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            DSI <span className="font-mono tabular-nums">{sim.primaryBottleneck.peakDsi.toFixed(2)}</span> · Full discharge{' '}
            <span className="font-mono tabular-nums">{sim.primaryBottleneck.hoursAtFullDischarge}h</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">
            Active Simulated Alerts
          </div>
          <div className="text-2xl font-semibold text-[#172B4D] font-mono tabular-nums mt-1">
            {alerts.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {alerts.filter((a) => a.severity === 'Critical' || a.severity === 'High').length} High/Critical ·{' '}
            Max recovery {sim.cityTotals.maxRecoveryTimeHours}h
          </div>
        </div>
      </section>

      {/* Compact City Map */}
      <section>
        <LuminaTownMap
          mode={mapMode}
          onModeChange={onMapModeChange}
          simulation={sim}
          selectedZoneId={selectedZoneId}
          onSelectZone={onSelectZone}
          reports={reports}
          showReports={true}
          compact={true}
          showZonePanel={true}
        />
      </section>

      {/* High Stress Zones + Active Alerts + Recent Community Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Zone Stress Summary */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#172B4D]">
              Zone Drainage Stress Overview
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('analysis')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Inspect All &rarr;
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="text-left py-2 font-medium">Zone</th>
                  <th className="text-right py-2 font-medium">Overflow</th>
                  <th className="text-right py-2 font-medium">DSI</th>
                  <th className="text-right py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sim.orderedZones.map((z) => (
                  <tr
                    key={z.zoneId}
                    onClick={() => onSelectZone(z.zoneId)}
                    className={`cursor-pointer transition-colors ${
                      z.zoneId === selectedZoneId ? 'bg-[#EAF0F7]/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 font-medium text-[#172B4D]">
                      {z.zoneId} · {ZONE_MAP[z.zoneId].shortName}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-700">
                      {Math.round(z.peakOverflowM3).toLocaleString()} m³
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-700">
                      {z.peakDsi.toFixed(2)}
                    </td>
                    <td className="py-2 text-right">
                      <StatusText severity={z.stressLevel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Important Active Simulated Alerts */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#172B4D]">
              Important Active Alerts (Simulated)
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Alert Centre &rarr;
            </button>
          </div>

          {topAlerts.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No threshold alerts triggered under current model settings.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topAlerts.map((alert) => (
                <li key={alert.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#172B4D]">
                      {alert.zoneId} · {alert.zoneName}
                    </span>
                    <StatusText severity={alert.severity} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{alert.reason}</p>
                  <div className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                    {alert.timeGeneratedLabel} · {alert.measurementValue}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Community Reports */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-[#172B4D]">
              Recent Local Reports
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              Manage &rarr;
            </button>
          </div>
          <ul className="divide-y divide-slate-100">
            {recentReports.map((rep) => (
              <li key={rep.id} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#172B4D]">
                    {rep.referenceNumber}
                  </span>
                  <span className="text-slate-500">{rep.status}</span>
                </div>
                <div className="text-xs font-medium text-slate-700 mt-0.5">
                  {rep.zoneId} · {rep.locationLabel}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {rep.category}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
            Stored locally in browser only; not sent to authorities.
          </p>
        </div>
      </section>
    </div>
  );
};
