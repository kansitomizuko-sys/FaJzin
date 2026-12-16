import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { LUMINA_ZONES, ZONE_MAP } from '../data/cityConfig';
import {
  CommunityReport,
  MapMode,
  ReportCategory,
  ReportStatus,
  SimulationResult,
  ZoneId,
} from '../types/floodwatch';
import { LuminaTownMap } from '../components/map/LuminaTownMap';

interface CommunityReportsPageProps {
  reports: CommunityReport[];
  onAddReport: (report: Omit<CommunityReport, 'id' | 'referenceNumber' | 'status' | 'isDemonstrationSample'>) => void;
  onUpdateReportStatus: (id: string, status: ReportStatus) => void;
  onResetReports: () => void;
  simulation: SimulationResult;
  selectedZoneId: ZoneId;
  onSelectZone: (zoneId: ZoneId) => void;
  mapMode: MapMode;
  onMapModeChange: (mode: MapMode) => void;
}

const CATEGORIES: ReportCategory[] = [
  'Waterlogging',
  'Suspected blocked drainage',
  'Overflowing drain',
  'Road or public-area water accumulation',
  'Other drainage-related issue',
];

const STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'Inspection Required',
  'Resolved',
];

export const CommunityReportsPage: React.FC<CommunityReportsPageProps> = ({
  reports,
  onAddReport,
  onUpdateReportStatus,
  onResetReports,
  simulation,
  selectedZoneId,
  onSelectZone,
  mapMode,
  onMapModeChange,
}) => {
  const [formZoneId, setFormZoneId] = useState<ZoneId>(selectedZoneId);
  const [anchorId, setAnchorId] = useState<string>(ZONE_MAP[selectedZoneId].geometry.reportAnchors[0].id);
  const [customLocation, setCustomLocation] = useState<string>('');
  const [category, setCategory] = useState<ReportCategory>('Waterlogging');
  const [description, setDescription] = useState<string>('');
  const [reportedAt, setReportedAt] = useState<string>('2026-12-16T09:00');
  const [severity, setSeverity] = useState<'' | 'Low' | 'Moderate' | 'High'>('');
  const [lastSubmittedRef, setLastSubmittedRef] = useState<string | null>(null);

  const [filterZone, setFilterZone] = useState<'ALL' | ZoneId>('ALL');
  const [filterCategory, setFilterCategory] = useState<'ALL' | ReportCategory>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | ReportStatus>('ALL');

  const zoneAnchors = ZONE_MAP[formZoneId].geometry.reportAnchors;

  const handleZoneChange = (newZoneId: ZoneId) => {
    setFormZoneId(newZoneId);
    setAnchorId(ZONE_MAP[newZoneId].geometry.reportAnchors[0].id);
    onSelectZone(newZoneId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const anchor =
      zoneAnchors.find((a) => a.id === anchorId) ?? zoneAnchors[0];
    const locationLabel = customLocation.trim()
      ? `${customLocation.trim()} (${anchor.label})`
      : anchor.label;

    onAddReport({
      zoneId: formZoneId,
      locationLabel,
      mapCoords: { x: anchor.x, y: anchor.y },
      category,
      description: description.trim(),
      reportedAt,
      severity: severity === '' ? undefined : severity,
    });

    setDescription('');
    setCustomLocation('');
    setLastSubmittedRef(`Report added locally for ${formZoneId} · ${locationLabel}`);
  };

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filterZone !== 'ALL' && r.zoneId !== filterZone) return false;
      if (filterCategory !== 'ALL' && r.category !== filterCategory) return false;
      if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
      return true;
    });
  }, [reports, filterZone, filterCategory, filterStatus]);

  return (
    <div className="space-y-6">
      {/* Explicit Offline Storage Notice */}
      <section className="bg-[#EAF0F7] border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#172B4D] leading-relaxed max-w-3xl">
          <strong>Offline Demonstration Storage:</strong> Community waterlogging reports submitted here are stored locally in your browser (<code className="font-mono">localStorage</code>) to demonstrate civic reporting workflows. Reports are <strong>not</strong> transmitted to municipal authorities or emergency services.
        </div>
        <button
          type="button"
          onClick={onResetReports}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#172B4D] bg-white border border-slate-300 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Reports</span>
        </button>
      </section>

      {/* Form + Map */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-4"
        >
          <div>
            <h2 className="text-sm font-semibold text-[#172B4D]">
              Submit Local Waterlogging Report
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Log a simulated resident observation to place it on the Lumina Town map.
            </p>
          </div>

          <div>
            <label htmlFor="report-zone" className="block text-xs font-medium text-[#172B4D] mb-1">
              Affected Zone
            </label>
            <select
              id="report-zone"
              value={formZoneId}
              onChange={(e) => handleZoneChange(e.target.value as ZoneId)}
              className="w-full text-xs border border-slate-300 rounded-md px-3 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {LUMINA_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.id} · {z.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-anchor" className="block text-xs font-medium text-[#172B4D] mb-1">
              Map Location / Intersection
            </label>
            <select
              id="report-anchor"
              value={anchorId}
              onChange={(e) => setAnchorId(e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-md px-3 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {zoneAnchors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-custom-loc" className="block text-xs font-medium text-[#172B4D] mb-1">
              Specific Street or Landmark Detail (Optional)
            </label>
            <input
              id="report-custom-loc"
              type="text"
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
              placeholder="e.g., Outside east entrance"
              className="w-full text-xs border border-slate-300 rounded-md px-3 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label htmlFor="report-category" className="block text-xs font-medium text-[#172B4D] mb-1">
              Report Category
            </label>
            <select
              id="report-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ReportCategory)}
              className="w-full text-xs border border-slate-300 rounded-md px-3 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="report-datetime" className="block text-xs font-medium text-[#172B4D] mb-1">
                Date &amp; Time
              </label>
              <input
                id="report-datetime"
                type="datetime-local"
                value={reportedAt}
                onChange={(e) => setReportedAt(e.target.value)}
                required
                className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label htmlFor="report-severity" className="block text-xs font-medium text-[#172B4D] mb-1">
                Severity (Optional)
              </label>
              <select
                id="report-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as '' | 'Low' | 'Moderate' | 'High')}
                className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="">Not specified</option>
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="report-desc" className="block text-xs font-medium text-[#172B4D] mb-1">
              Short Description
            </label>
            <textarea
              id="report-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe observed waterlogging, blocked grate, or drain overflow..."
              className="w-full text-xs border border-slate-300 rounded-md px-3 py-2 bg-white text-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 px-4 text-xs font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors cursor-pointer"
          >
            Save Local Report
          </button>

          {lastSubmittedRef && (
            <div className="p-2.5 rounded bg-[#EAF0F7] text-xs text-[#172B4D]">
              {lastSubmittedRef}
            </div>
          )}
        </form>

        {/* Map with Report Pins */}
        <div className="lg:col-span-8">
          <LuminaTownMap
            mode={mapMode}
            onModeChange={onMapModeChange}
            simulation={simulation}
            selectedZoneId={selectedZoneId}
            onSelectZone={onSelectZone}
            reports={filteredReports}
            showReports={true}
            showZonePanel={false}
          />
        </div>
      </section>

      {/* Local Reports Register + Admin Status Triage */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#172B4D]">
              Local Community Reports Register ({filteredReports.length} shown)
            </h3>
            <p className="text-xs text-slate-600">
              Demonstration administrator controls allow updating local triage status.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter reports by zone"
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value as 'ALL' | ZoneId)}
              className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-[#172B4D]"
            >
              <option value="ALL">All Zones</option>
              {LUMINA_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.id} · {z.shortName}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter reports by category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as 'ALL' | ReportCategory)}
              className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-[#172B4D]"
            >
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter reports by status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'ALL' | ReportStatus)}
              className="text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white text-[#172B4D]"
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded">
            No local reports match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="text-left py-2 pr-3 font-medium">Reference</th>
                  <th className="text-left py-2 px-3 font-medium">Zone &amp; Location</th>
                  <th className="text-left py-2 px-3 font-medium">Category</th>
                  <th className="text-left py-2 px-3 font-medium">Description</th>
                  <th className="text-left py-2 px-3 font-medium">Reported</th>
                  <th className="text-left py-2 px-3 font-medium">Severity</th>
                  <th className="text-left py-2 pl-3 font-medium">Demo Admin Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-3 font-mono font-semibold text-[#172B4D] whitespace-nowrap">
                      {rep.referenceNumber}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => onSelectZone(rep.zoneId)}
                        className="text-left font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        {rep.zoneId} · {rep.locationLabel}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                      {rep.category}
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs">
                      {rep.description}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {rep.reportedAt.replace('T', ' ')}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          rep.severity === 'High'
                            ? 'text-[#DC2626]'
                            : rep.severity === 'Moderate'
                            ? 'text-[#D97706]'
                            : rep.severity === 'Low'
                            ? 'text-[#16A34A]'
                            : 'text-slate-400'
                        }`}
                      >
                        {rep.severity ?? '—'}
                      </span>
                    </td>
                    <td className="py-3 pl-3">
                      <select
                        aria-label={`Update status for ${rep.referenceNumber}`}
                        value={rep.status}
                        onChange={(e) =>
                          onUpdateReportStatus(rep.id, e.target.value as ReportStatus)
                        }
                        className="text-xs border border-slate-300 rounded px-2 py-1 bg-white text-[#172B4D] cursor-pointer"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
