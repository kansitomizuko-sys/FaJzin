import React, { useMemo, useState } from 'react';
import { LUMINA_ZONES } from '../data/cityConfig';
import { PROVISIONAL_MODEL_PARAMETERS } from '../config/provisionalParameters';
import {
  AlertSeverity,
  FloodAlert,
  MapMode,
  RainfallScenario,
  SimulationResult,
  ZoneId,
} from '../types/floodwatch';
import { StatusText } from '../components/common/StatusText';
import { LuminaTownMap } from '../components/map/LuminaTownMap';

interface AlertCentrePageProps {
  scenario: RainfallScenario;
  simulation: SimulationResult;
  alerts: FloodAlert[];
  selectedZoneId: ZoneId;
  onSelectZone: (zoneId: ZoneId) => void;
  mapMode: MapMode;
  onMapModeChange: (mode: MapMode) => void;
}

const SEVERITIES: Array<'ALL' | AlertSeverity> = [
  'ALL',
  'Critical',
  'High',
  'Moderate',
  'Low',
];

export const AlertCentrePage: React.FC<AlertCentrePageProps> = ({
  scenario,
  simulation,
  alerts,
  selectedZoneId,
  onSelectZone,
  mapMode,
  onMapModeChange,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | AlertSeverity>('ALL');
  const [filterZone, setFilterZone] = useState<'ALL' | ZoneId>('ALL');

  const th = PROVISIONAL_MODEL_PARAMETERS.alertThresholds;

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (filterSeverity !== 'ALL' && a.severity !== filterSeverity) return false;
      if (filterZone !== 'ALL' && a.zoneId !== filterZone) return false;
      return true;
    });
  }, [alerts, filterSeverity, filterZone]);

  return (
    <div className="space-y-6">
      {/* Simulated Alert Notice & Threshold Summary */}
      <section className="bg-[#EAF0F7] border border-slate-200 rounded-lg p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#172B4D]">
            Simulated Model Alert Centre — {scenario.name}
          </h2>
          <span className="text-xs font-medium text-slate-600">
            Simulated Demonstration Warnings Only · Not Real Emergency Alerts
          </span>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          Alerts below are generated deterministically only when modelled zone outputs cross configured provisional thresholds: Low (&ge;{th.lowStorageUtilPct}% storage), Moderate (&ge;{th.moderateStorageUtilPct}% storage or DSI &ge;{th.moderateDsi.toFixed(1)}), High (any surface overflow or DSI &ge;{th.highDsi.toFixed(1)}), Critical (overflow &ge;{th.criticalOverflowM3.toLocaleString()} m³, DSI &ge;{th.criticalDsi.toFixed(1)}, or &ge;{th.criticalOverflowHours}h overflow).
        </p>
      </section>

      {/* Filters & Alert List */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter alerts by severity">
            {SEVERITIES.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setFilterSeverity(sev)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                  filterSeverity === sev
                    ? 'bg-[#172B4D] text-white border-[#172B4D]'
                    : 'bg-white text-[#172B4D] border-slate-200 hover:bg-slate-50'
                }`}
              >
                {sev === 'ALL' ? `All Severities (${alerts.length})` : sev}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="alert-zone-filter" className="text-xs text-slate-600">
              Zone:
            </label>
            <select
              id="alert-zone-filter"
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value as 'ALL' | ZoneId)}
              className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-[#172B4D]"
            >
              <option value="ALL">All Six Zones</option>
              {LUMINA_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.id} · {z.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded">
            No simulated alerts match the selected filters for the current scenario and intervention settings.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => onSelectZone(alert.zoneId)}
                className={`py-4 first:pt-1 last:pb-1 cursor-pointer transition-colors px-2 -mx-2 rounded ${
                  alert.zoneId === selectedZoneId ? 'bg-[#EAF0F7]/50' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusText severity={alert.severity} />
                    <span className="text-sm font-semibold text-[#172B4D]">
                      {alert.zoneId} · {alert.zoneName} — {alert.title}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    Simulated Alert · {alert.timeGeneratedLabel}
                  </div>
                </div>

                <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                  <strong>Threshold Condition:</strong> {alert.reason}
                </p>

                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="text-slate-600">
                    <span className="font-medium text-[#172B4D]">{alert.measurementLabel}:</span>{' '}
                    <span className="font-mono tabular-nums">{alert.measurementValue}</span>
                  </div>
                  <div className="text-slate-600">
                    <span className="font-medium text-[#172B4D]">Recommended Action:</span>{' '}
                    {alert.recommendedAction}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Affected Areas Map */}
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
