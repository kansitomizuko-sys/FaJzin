import React from 'react';
import { ZONE_MAP } from '../../data/cityConfig';
import { SimulationResult, ZoneId } from '../../types/floodwatch';

interface ZoneComparisonChartProps {
  baseline: SimulationResult;
  improved?: SimulationResult;
  selectedZoneId: ZoneId;
  onSelectZone: (zoneId: ZoneId) => void;
  title: string;
  subtitle?: string;
}

export const ZoneComparisonChart: React.FC<ZoneComparisonChartProps> = ({
  baseline,
  improved,
  selectedZoneId,
  onSelectZone,
  title,
  subtitle,
}) => {
  const maxVal = Math.max(
    10000,
    ...baseline.orderedZones.map((z) => z.peakAccumulatedM3),
    ...(improved ? improved.orderedZones.map((z) => z.peakAccumulatedM3) : [0])
  );

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[#172B4D]">{title}</h3>
          {subtitle && <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[#2563EB]" />
            {improved ? 'Baseline Peak Accumulated' : 'Stored Portion'}
          </span>
          {!improved && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#DC2626]" />
              Surface Overflow
            </span>
          )}
          {improved && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#0D9488]" />
              Improved Peak Accumulated
            </span>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {baseline.orderedZones.map((baseZ) => {
          const cfg = ZONE_MAP[baseZ.zoneId];
          const impZ = improved?.zones[baseZ.zoneId];
          const isSelected = baseZ.zoneId === selectedZoneId;

          const baseTotalPct = (baseZ.peakAccumulatedM3 / maxVal) * 100;
          const baseStoredPct =
            (Math.min(baseZ.peakAccumulatedM3, baseZ.effectiveStorageCapacityM3) / maxVal) * 100;
          const baseOverflowPct = Math.max(0, baseTotalPct - baseStoredPct);

          const impTotalPct = impZ ? (impZ.peakAccumulatedM3 / maxVal) * 100 : 0;

          return (
            <button
              key={baseZ.zoneId}
              type="button"
              onClick={() => onSelectZone(baseZ.zoneId)}
              className={`w-full text-left p-2 rounded border transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#2563EB] bg-[#EAF0F7]/50'
                  : 'border-transparent hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-[#172B4D]">
                  {cfg.id} · {cfg.name}
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  {improved && impZ ? (
                    <>
                      {Math.round(baseZ.peakAccumulatedM3).toLocaleString()} &rarr;{' '}
                      <strong className="text-[#0D9488]">
                        {Math.round(impZ.peakAccumulatedM3).toLocaleString()} m³
                      </strong>
                    </>
                  ) : (
                    <>
                      {Math.round(baseZ.peakAccumulatedM3).toLocaleString()} m³
                      {baseZ.peakOverflowM3 > 0 && (
                        <span className="text-[#DC2626] ml-2">
                          ({Math.round(baseZ.peakOverflowM3).toLocaleString()} m³ overflow)
                        </span>
                      )}
                    </>
                  )}
                </span>
              </div>

              {improved && impZ ? (
                <div className="space-y-1">
                  <div className="h-2.5 bg-slate-100 rounded overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB]"
                      style={{ width: `${Math.min(100, baseTotalPct)}%` }}
                    />
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded overflow-hidden">
                    <div
                      className="h-full bg-[#0D9488]"
                      style={{ width: `${Math.min(100, impTotalPct)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="h-3 bg-slate-100 rounded overflow-hidden flex">
                  <div
                    className="h-full bg-[#2563EB]"
                    style={{ width: `${Math.min(100, baseStoredPct)}%` }}
                  />
                  {baseOverflowPct > 0 && (
                    <div
                      className="h-full bg-[#DC2626]"
                      style={{ width: `${Math.min(100 - baseStoredPct, baseOverflowPct)}%` }}
                    />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
