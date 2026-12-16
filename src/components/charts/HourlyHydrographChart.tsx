import React, { useState } from 'react';
import { HourlyZoneState } from '../../types/floodwatch';

interface HourlyHydrographChartProps {
  hourlyData: HourlyZoneState[];
  storageCapacityM3: number;
  dischargeCapacityM3h: number;
  zoneName: string;
}

export const HourlyHydrographChart: React.FC<HourlyHydrographChartProps> = ({
  hourlyData,
  storageCapacityM3,
  dischargeCapacityM3h,
  zoneName,
}) => {
  const hours24 = hourlyData.slice(0, 24);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const width = 760;
  const height = 300;
  const padLeft = 64;
  const padRight = 56;
  const padTop = 28;
  const padBottom = 40;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxRainfall = Math.max(20, ...hours24.map((h) => h.rainfallMm));
  const maxVolume = Math.max(
    storageCapacityM3 * 1.15,
    dischargeCapacityM3h * 1.15,
    ...hours24.map((h) => Math.max(h.runoffVolumeM3 + h.upstreamInflowM3, h.totalAccumulatedM3, h.dischargeRateM3h)),
    10000
  );

  const xForHour = (hr: number) => padLeft + ((hr + 0.5) / 24) * plotW;
  const yForVolume = (v: number) => padTop + plotH - (v / maxVolume) * plotH;
  const yForRain = (mm: number) => padTop + plotH - (mm / maxRainfall) * (plotH * 0.45);

  const buildPolyline = (accessor: (d: HourlyZoneState) => number) =>
    hours24.map((d) => `${xForHour(d.hour).toFixed(1)},${yForVolume(accessor(d)).toFixed(1)}`).join(' ');

  const hovered = hoveredHour !== null ? hours24[hoveredHour] : null;

  const volumeTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxVolume * f));

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#172B4D]">
            24-Hour Rainfall &amp; Water Balance Hydrograph — {zoneName}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Distinguishes rainfall depth (mm/h) from volumetric runoff, stored volume, discharge rate, and surface overflow (m³).
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mb-3">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 bg-[#93C5FD] border border-[#60A5FA] rounded-xs" />
          Rainfall Depth (mm/h)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#2563EB]" />
          Stored Water (m³)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#DC2626]" />
          Surface Overflow (m³)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#0D9488]" />
          Discharge Rate (m³/h)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-400" />
          Storage Cap. ({Math.round(storageCapacityM3).toLocaleString()} m³)
        </span>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[540px] h-auto select-none"
          onMouseLeave={() => setHoveredHour(null)}
        >
          {/* Horizontal gridlines & Left Volume Axis */}
          {volumeTicks.map((tick) => {
            const y = yForVolume(tick);
            return (
              <g key={tick}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#E2E8F0" strokeWidth="1" />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#64748B"
                  className="font-mono"
                >
                  {tick >= 1000 ? `${(tick / 1000).toFixed(0)}k` : tick}
                </text>
              </g>
            );
          })}

          {/* Right Axis Label for Rainfall */}
          {[0, Math.round(maxRainfall / 2), Math.round(maxRainfall)].map((r) => {
            const y = yForRain(r);
            return (
              <text
                key={r}
                x={width - padRight + 8}
                y={y + 4}
                textAnchor="start"
                fontSize="10"
                fill="#3B82F6"
                className="font-mono"
              >
                {r}mm
              </text>
            );
          })}

          {/* Storage Capacity Reference Line */}
          <line
            x1={padLeft}
            y1={yForVolume(storageCapacityM3)}
            x2={width - padRight}
            y2={yForVolume(storageCapacityM3)}
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* Rainfall Bars */}
          {hours24.map((d) => {
            const barW = Math.max(8, plotW / 24 - 5);
            const x = xForHour(d.hour) - barW / 2;
            const y = yForRain(d.rainfallMm);
            const h = padTop + plotH - y;
            return (
              <rect
                key={`rain-${d.hour}`}
                x={x}
                y={y}
                width={barW}
                height={Math.max(0, h)}
                fill="#93C5FD"
                fillOpacity="0.55"
                rx="1"
              />
            );
          })}

          {/* Discharge Rate Line */}
          <polyline
            fill="none"
            stroke="#0D9488"
            strokeWidth="2"
            points={buildPolyline((d) => d.dischargeRateM3h)}
          />

          {/* Stored Water Volume Line */}
          <polyline
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.4"
            points={buildPolyline((d) => d.storedWaterM3)}
          />

          {/* Overflow Volume Line */}
          <polyline
            fill="none"
            stroke="#DC2626"
            strokeWidth="2.4"
            points={buildPolyline((d) => d.overflowVolumeM3)}
          />

          {/* X-axis Hours */}
          {hours24.map((d) =>
            d.hour % 3 === 0 ? (
              <text
                key={`x-${d.hour}`}
                x={xForHour(d.hour)}
                y={height - 14}
                textAnchor="middle"
                fontSize="10"
                fill="#64748B"
                className="font-mono"
              >
                {String(d.hour).padStart(2, '0')}:00
              </text>
            ) : null
          )}

          {/* Axis Titles */}
          <text x={14} y={padTop + plotH / 2} transform={`rotate(-90 14 ${padTop + plotH / 2})`} textAnchor="middle" fontSize="10" fill="#475569">
            Volume (m³) / Rate (m³/h)
          </text>
          <text x={width - 12} y={padTop + plotH * 0.78} transform={`rotate(-90 ${width - 12} ${padTop + plotH * 0.78})`} textAnchor="middle" fontSize="10" fill="#3B82F6">
            Rain (mm/h)
          </text>

          {/* Interactive Hover Columns & Crosshair */}
          {hovered && (
            <g className="pointer-events-none">
              <line
                x1={xForHour(hovered.hour)}
                y1={padTop}
                x2={xForHour(hovered.hour)}
                y2={padTop + plotH}
                stroke="#172B4D"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle cx={xForHour(hovered.hour)} cy={yForVolume(hovered.storedWaterM3)} r="4" fill="#2563EB" />
              <circle cx={xForHour(hovered.hour)} cy={yForVolume(hovered.overflowVolumeM3)} r="4" fill="#DC2626" />
              <circle cx={xForHour(hovered.hour)} cy={yForVolume(hovered.dischargeRateM3h)} r="3.5" fill="#0D9488" />
            </g>
          )}

          {hours24.map((d) => {
            const colW = plotW / 24;
            return (
              <rect
                key={`hit-${d.hour}`}
                x={padLeft + d.hour * colW}
                y={padTop}
                width={colW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoveredHour(d.hour)}
              />
            );
          })}
        </svg>
      </div>

      {/* Live Hour Inspection Strip */}
      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
        {hovered ? (
          <>
            <div>
              <div className="text-slate-500">Hour</div>
              <div className="font-mono tabular-nums font-semibold text-[#172B4D]">
                {String(hovered.hour).padStart(2, '0')}:00
              </div>
            </div>
            <div>
              <div className="text-slate-500">Rainfall Depth</div>
              <div className="font-mono tabular-nums font-semibold text-[#2563EB]">
                {hovered.rainfallMm.toFixed(1)} mm/h
              </div>
            </div>
            <div>
              <div className="text-slate-500">Runoff Volume</div>
              <div className="font-mono tabular-nums font-semibold text-[#172B4D]">
                {Math.round(hovered.runoffVolumeM3).toLocaleString()} m³
              </div>
            </div>
            <div>
              <div className="text-slate-500">Stored Water</div>
              <div className="font-mono tabular-nums font-semibold text-[#2563EB]">
                {Math.round(hovered.storedWaterM3).toLocaleString()} m³
              </div>
            </div>
            <div>
              <div className="text-slate-500">Discharge Rate</div>
              <div className="font-mono tabular-nums font-semibold text-[#0D9488]">
                {Math.round(hovered.dischargeRateM3h).toLocaleString()} m³/h
              </div>
            </div>
            <div>
              <div className="text-slate-500">Overflow Volume</div>
              <div
                className={`font-mono tabular-nums font-semibold ${
                  hovered.overflowVolumeM3 > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                }`}
              >
                {Math.round(hovered.overflowVolumeM3).toLocaleString()} m³
              </div>
            </div>
          </>
        ) : (
          <div className="col-span-full text-slate-500">
            Hover over any hour on the chart to inspect exact rainfall depth, runoff volume, stored water, discharge rate, and overflow volume.
          </div>
        )}
      </div>
    </div>
  );
};
