import React from 'react';
import { LUMINA_ZONES, ZONE_MAP } from '../../data/cityConfig';
import {
  AlertSeverity,
  CommunityReport,
  MapMode,
  SimulationResult,
  ZoneId,
} from '../../types/floodwatch';
import terrainRoadsUrl from '../../assets/lumina-terrain-roads.svg';
import buildingsParksUrl from '../../assets/lumina-buildings-parks.svg';

interface LuminaTownMapProps {
  mode: MapMode;
  onModeChange: (mode: MapMode) => void;
  simulation: SimulationResult;
  selectedZoneId: ZoneId;
  onSelectZone: (zoneId: ZoneId) => void;
  reports?: CommunityReport[];
  showReports?: boolean;
  onSelectReport?: (report: CommunityReport) => void;
  compact?: boolean;
  showZonePanel?: boolean;
}

const STRESS_COLORS: Record<AlertSeverity, { stroke: string; badge: string; text: string }> = {
  Low: { stroke: '#16A34A', badge: '#DCFCE7', text: '#166534' },
  Moderate: { stroke: '#D97706', badge: '#FEF3C7', text: '#92400E' },
  High: { stroke: '#DC2626', badge: '#FEE2E2', text: '#991B1B' },
  Critical: { stroke: '#B91C1C', badge: '#FECACA', text: '#7F1D1D' },
};

const DRAINAGE_PATHS: Array<{
  from: ZoneId;
  to: ZoneId | 'OUTFALL';
  d: string;
  arrowX: number;
  arrowY: number;
  angleDeg: number;
}> = [
  { from: 'Z1', to: 'Z2', d: 'M 445,165 Q 350,195 280,268', arrowX: 360, arrowY: 205, angleDeg: 145 },
  { from: 'Z1', to: 'Z3', d: 'M 545,165 Q 635,200 685,265', arrowX: 625, arrowY: 208, angleDeg: 45 },
  { from: 'Z2', to: 'Z4', d: 'M 320,340 Q 400,388 455,445', arrowX: 392, arrowY: 392, angleDeg: 38 },
  { from: 'Z2', to: 'Z5', d: 'M 248,362 Q 235,415 232,462', arrowX: 238, arrowY: 414, angleDeg: 98 },
  { from: 'Z3', to: 'Z4', d: 'M 665,345 Q 600,398 538,448', arrowX: 602, arrowY: 398, angleDeg: 142 },
  { from: 'Z4', to: 'Z5', d: 'M 435,482 Q 352,492 278,496', arrowX: 356, arrowY: 490, angleDeg: 175 },
  { from: 'Z4', to: 'Z6', d: 'M 542,490 Q 605,512 665,526', arrowX: 605, arrowY: 510, angleDeg: 16 },
  { from: 'Z5', to: 'Z6', d: 'M 290,528 Q 465,556 640,540', arrowX: 465, arrowY: 547, angleDeg: -2 },
  { from: 'Z6', to: 'OUTFALL', d: 'M 745,555 L 788,632', arrowX: 772, arrowY: 604, angleDeg: 61 },
];

export const LuminaTownMap: React.FC<LuminaTownMapProps> = ({
  mode,
  onModeChange,
  simulation,
  selectedZoneId,
  onSelectZone,
  reports = [],
  showReports = false,
  onSelectReport,
  compact = false,
  showZonePanel = true,
}) => {
  const selectedSummary = simulation.zones[selectedZoneId];
  const selectedConfig = ZONE_MAP[selectedZoneId];
  const isDrainage = mode === 'drainage';
  const isWaterImpact = mode === 'water-impact';

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Map Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-[#EAF0F7]/60">
        <div>
          <h3 className="text-sm font-semibold text-[#172B4D]">
            Lumina Town Spatial Map
          </h3>
          <p className="text-xs text-slate-600">
            Landlocked 6-zone drainage basin · Click any zone to inspect diagnostics
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-md"
          role="tablist"
          aria-label="Map view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'city'}
            onClick={() => onModeChange('city')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'city'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#172B4D] hover:bg-slate-100'
            }`}
          >
            City View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'drainage'}
            onClick={() => onModeChange('drainage')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'drainage'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#172B4D] hover:bg-slate-100'
            }`}
          >
            Drainage View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'water-impact'}
            onClick={() => onModeChange('water-impact')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'water-impact'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#172B4D] hover:bg-slate-100'
            }`}
          >
            Water Impact View
          </button>
        </div>
      </div>

      {/* Main Map Canvas + Compact Zone Info Panel */}
      <div className={`grid grid-cols-1 ${showZonePanel ? 'lg:grid-cols-12' : ''}`}>
        <div className={`${showZonePanel ? 'lg:col-span-8' : ''} relative bg-[#F4F7FA]`}>
          <div className={`relative w-full ${compact ? 'max-h-[400px]' : ''} aspect-[1000/660] overflow-hidden`}>
            {/* Layer 1: Bundled Terrain, Water Bodies & Roads Asset */}
            <img
              src={terrainRoadsUrl}
              alt="Lumina Town roads, terrain, and water bodies"
              className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-opacity duration-200 ${
                isDrainage ? 'opacity-70' : 'opacity-100'
              }`}
            />

            {/* Layer 2: Bundled Buildings & Parks Asset (reduced opacity in Drainage View) */}
            <img
              src={buildingsParksUrl}
              alt="Lumina Town buildings and green spaces"
              className={`absolute inset-0 w-full h-full object-contain select-none pointer-events-none transition-opacity duration-200 ${
                isDrainage ? 'opacity-20' : isWaterImpact ? 'opacity-70' : 'opacity-100'
              }`}
            />

            {/* Layer 3: Interactive Vector Overlay */}
            <svg
              viewBox="0 0 1000 660"
              className="absolute inset-0 w-full h-full"
              role="img"
              aria-label="Interactive Lumina Town flood and drainage overlay"
            >
              {/* Zone Boundaries & Clickable Polygons */}
              {LUMINA_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZoneId;
                const summary = simulation.zones[zone.id];
                const stressColor = STRESS_COLORS[summary.stressLevel];

                return (
                  <g
                    key={zone.id}
                    onClick={() => onSelectZone(zone.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${zone.name} (${zone.id})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectZone(zone.id);
                      }
                    }}
                  >
                    <polygon
                      points={zone.geometry.polygonPoints}
                      fill={
                        isSelected
                          ? isDrainage
                            ? 'rgba(13, 148, 136, 0.08)'
                            : 'rgba(37, 99, 235, 0.07)'
                          : 'transparent'
                      }
                      stroke={
                        isSelected
                          ? isDrainage
                            ? '#0D9488'
                            : '#2563EB'
                          : isDrainage
                          ? '#94A3B8'
                          : '#64748B'
                      }
                      strokeWidth={isSelected ? 3 : 1.5}
                      strokeDasharray={isSelected ? undefined : '5 3'}
                    />
                    {/* Invisible wider hit area for smooth clicking */}
                    <polygon points={zone.geometry.polygonPoints} fill="transparent" />

                    {/* Water Impact Overlay (Only shown in Water Impact View when model indicates accumulation) */}
                    {isWaterImpact && summary.peakAccumulatedM3 > 500 && (() => {
                      // Intensity normalized strictly from simulated overflow and storage utilisation
                      const overflowRatio = Math.min(1, summary.peakOverflowM3 / 35000);
                      const storageRatio = Math.min(1, summary.peakStorageUtilisationPct / 100);
                      const intensity =
                        summary.peakOverflowM3 > 0
                          ? 0.42 + overflowRatio * 0.43
                          : 0.14 + storageRatio * 0.22;
                      const scale =
                        summary.peakOverflowM3 > 0
                          ? 0.92 + overflowRatio * 0.26
                          : 0.65 + storageRatio * 0.22;
                      const fillHex =
                        summary.peakOverflowM3 >= 15000
                          ? '#1D4ED8'
                          : summary.peakOverflowM3 > 0
                          ? '#2563EB'
                          : '#60A5FA';

                      return zone.geometry.impactAreas.map((area, idx) => (
                        <g
                          key={`${zone.id}-impact-${idx}`}
                          transform={`rotate(${area.rotation ?? 0} ${area.cx} ${area.cy})`}
                          className="pointer-events-none"
                        >
                          <ellipse
                            cx={area.cx}
                            cy={area.cy}
                            rx={area.rx * scale}
                            ry={area.ry * scale}
                            fill={fillHex}
                            fillOpacity={intensity}
                            stroke={summary.peakOverflowM3 > 0 ? '#1E40AF' : '#3B82F6'}
                            strokeWidth={summary.peakOverflowM3 > 0 ? 1.6 : 0.9}
                            strokeOpacity={0.65}
                          />
                        </g>
                      ));
                    })()}

                    {/* City View Landmarks (quiet labels) */}
                    {mode === 'city' && (
                      <text
                        x={zone.geometry.labelPos.x}
                        y={zone.geometry.labelPos.y + 30}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#475569"
                        className="pointer-events-none select-none"
                      >
                        {zone.landmarks[0]}
                      </text>
                    )}

                    {/* Zone Label & Compact Status Tag */}
                    <g className="pointer-events-none select-none">
                      <rect
                        x={zone.geometry.labelPos.x - 66}
                        y={zone.geometry.labelPos.y - 16}
                        width="132"
                        height="26"
                        rx="4"
                        fill={isSelected ? '#172B4D' : 'rgba(255,255,255,0.92)'}
                        stroke={isSelected ? '#172B4D' : stressColor.stroke}
                        strokeWidth="1.2"
                      />
                      <text
                        x={zone.geometry.labelPos.x}
                        y={zone.geometry.labelPos.y + 1}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="600"
                        fill={isSelected ? '#FFFFFF' : '#172B4D'}
                      >
                        {zone.id} · {zone.shortName}
                      </text>
                    </g>

                    {/* Water Impact numeric callout when in Water Impact View */}
                    {isWaterImpact && (
                      <g className="pointer-events-none select-none">
                        <rect
                          x={zone.geometry.labelPos.x - 54}
                          y={zone.geometry.labelPos.y + 14}
                          width="108"
                          height="19"
                          rx="3"
                          fill="rgba(255,255,255,0.94)"
                          stroke="#CBD5E1"
                          strokeWidth="0.8"
                        />
                        <text
                          x={zone.geometry.labelPos.x}
                          y={zone.geometry.labelPos.y + 27}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill={summary.peakOverflowM3 > 0 ? '#DC2626' : '#172B4D'}
                        >
                          {summary.peakOverflowM3 > 0
                            ? `Overflow ${Math.round(summary.peakOverflowM3 / 1000)}k m³`
                            : `Stored ${summary.peakStorageUtilisationPct.toFixed(0)}%`}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Drainage Network Routes & Flow Arrows (Drainage View) */}
              {isDrainage && (
                <g className="pointer-events-none">
                  {DRAINAGE_PATHS.map((link) => {
                    const sourceSummary = simulation.zones[link.from];
                    const isBottleneck =
                      sourceSummary.hoursAtFullDischarge >= 3 || sourceSummary.peakOverflowM3 > 0;
                    const strokeColor = isBottleneck ? '#DC2626' : '#0D9488';
                    const isRelatedToSelected =
                      link.from === selectedZoneId || link.to === selectedZoneId;

                    return (
                      <g key={`${link.from}-${link.to}`} opacity={isRelatedToSelected ? 1 : 0.78}>
                        <path
                          d={link.d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={isRelatedToSelected ? 4 : 2.8}
                          strokeDasharray={isBottleneck ? undefined : '7 4'}
                        />
                        {/* Flow Direction Arrowhead */}
                        <g transform={`translate(${link.arrowX}, ${link.arrowY}) rotate(${link.angleDeg})`}>
                          <polygon points="-7,-5 8,0 -7,5" fill={strokeColor} />
                        </g>
                      </g>
                    );
                  })}

                  {/* Bottleneck Marker on Primary Bottleneck Zone */}
                  {(() => {
                    const bnZone = ZONE_MAP[simulation.primaryBottleneck.zoneId];
                    return (
                      <g transform={`translate(${bnZone.geometry.labelPos.x}, ${bnZone.geometry.labelPos.y + 24})`}>
                        <rect x="-56" y="-8" width="112" height="18" rx="3" fill="#DC2626" />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="600"
                          fill="#FFFFFF"
                        >
                          Primary Bottleneck
                        </text>
                      </g>
                    );
                  })()}
                </g>
              )}

              {/* Community Report Pins (when enabled) */}
              {showReports &&
                reports.map((report) => {
                  const pinColor =
                    report.status === 'Resolved'
                      ? '#16A34A'
                      : report.status === 'Inspection Required'
                      ? '#DC2626'
                      : '#D97706';

                  return (
                    <g
                      key={report.id}
                      transform={`translate(${report.mapCoords.x}, ${report.mapCoords.y})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectZone(report.zoneId);
                        onSelectReport?.(report);
                      }}
                      className="cursor-pointer"
                    >
                      <circle cx="0" cy="0" r="8" fill="#FFFFFF" stroke={pinColor} strokeWidth="2.5" />
                      <circle cx="0" cy="0" r="3.5" fill={pinColor} />
                      <title>{`${report.referenceNumber}: ${report.category} (${report.status})`}</title>
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* Map Mode Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 bg-white border-t border-slate-200 text-xs text-slate-600">
            {mode === 'city' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-medium text-[#172B4D]">City View Legend:</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#CBD5E1] border border-[#94A3B8]" />
                  Buildings
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#D1FAE5] border border-[#A7F3D0]" />
                  Parks &amp; Wetlands
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#BFDBFE] border border-[#60A5FA]" />
                  Ponds &amp; Retention Lake
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-500" />
                  Zone Boundary
                </span>
              </div>
            )}

            {mode === 'drainage' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-medium text-[#172B4D]">Drainage Network Legend:</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-[#0D9488]" />
                  Normal Conveyance Flow
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-[#DC2626]" />
                  Saturated / Bottleneck Link
                </span>
                <span className="text-slate-500">
                  Arrows indicate downstream stormwater routing toward Southmeadow Outfall
                </span>
              </div>
            )}

            {mode === 'water-impact' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-medium text-[#172B4D]">Simulated Accumulation Intensity:</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#60A5FA]/35 border border-[#3B82F6]" />
                  Detention Storage Active (No Overflow)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#2563EB]/60 border border-[#1E40AF]" />
                  Moderate Surface Overflow (&lt;15k m³)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#1D4ED8]/85 border border-[#1E3A8A]" />
                  Severe Surface Overflow (&ge;15k m³)
                </span>
              </div>
            )}

            {showReports && (
              <span className="text-slate-500">
                Dots indicate locally stored demonstration reports ({reports.length})
              </span>
            )}
          </div>
        </div>

        {/* Compact Synchronised Zone Information Panel */}
        {showZonePanel && (
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 p-4 flex flex-col justify-between bg-white">
            <div>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Selected Zone · {selectedConfig.id} · Elev. {selectedConfig.elevationM} m
                  </div>
                  <h4 className="text-base font-semibold text-[#172B4D] mt-0.5">
                    {selectedConfig.name}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">{selectedConfig.landUse}</p>
                </div>
                <span
                  className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                    selectedSummary.stressLevel === 'Critical' || selectedSummary.stressLevel === 'High'
                      ? 'text-[#DC2626]'
                      : selectedSummary.stressLevel === 'Moderate'
                      ? 'text-[#D97706]'
                      : 'text-[#16A34A]'
                  }`}
                >
                  {selectedSummary.stressLevel} Stress
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mt-3">
                {selectedConfig.description}
              </p>

              <dl className="mt-4 space-y-2.5 text-xs border-t border-slate-100 pt-3">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Total 24h Rainfall</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#172B4D]">
                    {selectedSummary.totalRainfallMm.toFixed(0)} mm
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Peak Accumulated Water</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#172B4D]">
                    {Math.round(selectedSummary.peakAccumulatedM3).toLocaleString()} m³
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Peak Overflow Volume</dt>
                  <dd
                    className={`font-mono tabular-nums font-semibold ${
                      selectedSummary.peakOverflowM3 > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                    }`}
                  >
                    {Math.round(selectedSummary.peakOverflowM3).toLocaleString()} m³
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Storage Utilisation</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#172B4D]">
                    {selectedSummary.peakStorageUtilisationPct.toFixed(0)}% of{' '}
                    {Math.round(selectedSummary.effectiveStorageCapacityM3).toLocaleString()} m³
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Drainage Stress Index</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#172B4D]">
                    {selectedSummary.peakDsi.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Post-Peak Recovery</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#172B4D]">
                    {selectedSummary.recoveryTimeHours} h
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-xs font-medium text-[#172B4D] mb-1">
                Downstream Routing
              </div>
              <ul className="space-y-1 text-xs text-slate-600">
                {selectedConfig.downstreamLinks.map((link) => (
                  <li key={link.target} className="flex items-center justify-between gap-2">
                    <span className="truncate">
                      &rarr;{' '}
                      {link.target === 'OUTFALL'
                        ? 'Terminal Outfall'
                        : `${link.target} (${ZONE_MAP[link.target].shortName})`}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 shrink-0">
                      {(link.fraction * 100).toFixed(0)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
