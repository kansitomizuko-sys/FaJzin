import { useEffect, useMemo, useState } from 'react';
import { INITIAL_DEMO_REPORTS } from './data/initialReports';
import { SCENARIO_MAP } from './data/scenarios';
import {
  cloneInterventionPlan,
  createZeroInterventionPlan,
  generateSimulatedAlerts,
  hasActiveInterventions,
  runFloodSimulation,
} from './engine/floodModel';
import {
  CommunityReport,
  InterventionPlan,
  MapMode,
  PageId,
  ReportStatus,
  ScenarioId,
  ZoneId,
} from './types/floodwatch';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { FloodAnalysisPage } from './pages/FloodAnalysisPage';
import { InterventionStudioPage } from './pages/InterventionStudioPage';
import { CommunityReportsPage } from './pages/CommunityReportsPage';
import { AlertCentrePage } from './pages/AlertCentrePage';
import { ModelInfoPage } from './pages/ModelInfoPage';

const STORAGE_KEYS = {
  reports: 'floodwatch_local_reports_v1',
  prefs: 'floodwatch_preferences_v1',
};

function loadStoredReports(): CommunityReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reports);
    if (!raw) return INITIAL_DEMO_REPORTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DEMO_REPORTS;
  } catch {
    return INITIAL_DEMO_REPORTS;
  }
}

function loadStoredPreferences(): {
  scenarioId: ScenarioId;
  selectedZoneId: ZoneId;
  mapMode: MapMode;
  interventions: InterventionPlan;
} {
  const defaults = {
    scenarioId: 'localised-heavy' as ScenarioId,
    selectedZoneId: 'Z4' as ZoneId,
    mapMode: 'city' as MapMode,
    interventions: createZeroInterventionPlan(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.prefs);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      scenarioId:
        parsed.scenarioId && SCENARIO_MAP[parsed.scenarioId as ScenarioId]
          ? (parsed.scenarioId as ScenarioId)
          : defaults.scenarioId,
      selectedZoneId: parsed.selectedZoneId ?? defaults.selectedZoneId,
      mapMode: parsed.mapMode ?? defaults.mapMode,
      interventions: parsed.interventions ?? defaults.interventions,
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const initialPrefs = useMemo(() => loadStoredPreferences(), []);

  const [activePage, setActivePage] = useState<PageId>('overview');
  const [selectedScenarioId, setSelectedScenarioId] = useState<ScenarioId>(
    initialPrefs.scenarioId
  );
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>(initialPrefs.selectedZoneId);
  const [mapMode, setMapMode] = useState<MapMode>(initialPrefs.mapMode);
  const [interventions, setInterventions] = useState<InterventionPlan>(
    initialPrefs.interventions
  );
  const [reports, setReports] = useState<CommunityReport[]>(() => loadStoredReports());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persist reports & simulation preferences locally in browser (offline-capable)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.prefs,
        JSON.stringify({
          scenarioId: selectedScenarioId,
          selectedZoneId,
          mapMode,
          interventions,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [selectedScenarioId, selectedZoneId, mapMode, interventions]);

  const activeScenario = SCENARIO_MAP[selectedScenarioId];
  const interventionsActive = hasActiveInterventions(interventions);

  // Separate immutable baseline vs active (intervention) simulations
  const baselineSimulation = useMemo(
    () => runFloodSimulation(activeScenario, createZeroInterventionPlan()),
    [activeScenario]
  );

  const activeSimulation = useMemo(
    () =>
      interventionsActive
        ? runFloodSimulation(activeScenario, interventions)
        : baselineSimulation,
    [activeScenario, interventions, interventionsActive, baselineSimulation]
  );

  const alerts = useMemo(
    () => generateSimulatedAlerts(activeSimulation),
    [activeSimulation]
  );

  const handleUpdateZoneIntervention = (
    zoneId: ZoneId,
    drainageIncreasePct: number,
    retentionIncreasePct: number
  ) => {
    setInterventions((prev) => {
      const next = cloneInterventionPlan(prev);
      next[zoneId] = { drainageIncreasePct, retentionIncreasePct };
      return next;
    });
  };

  const handleApplyInterventionPlan = (plan: InterventionPlan) => {
    setInterventions(cloneInterventionPlan(plan));
  };

  const handleResetInterventions = () => {
    setInterventions(createZeroInterventionPlan());
  };

  const handleResetAll = () => {
    setSelectedScenarioId('localised-heavy');
    setSelectedZoneId('Z4');
    setMapMode('city');
    setInterventions(createZeroInterventionPlan());
  };

  const handleAddReport = (
    newReport: Omit<CommunityReport, 'id' | 'referenceNumber' | 'status' | 'isDemonstrationSample'>
  ) => {
    const nextNum = reports.length + 1;
    const ref = `FW-LOC-${String(nextNum).padStart(4, '0')}`;
    const created: CommunityReport = {
      ...newReport,
      id: `loc-${Date.now()}`,
      referenceNumber: ref,
      status: 'Submitted',
      isDemonstrationSample: false,
    };
    setReports((prev) => [created, ...prev]);
  };

  const handleUpdateReportStatus = (id: string, status: ReportStatus) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const handleResetReports = () => {
    setReports(INITIAL_DEMO_REPORTS);
  };

  return (
    <div className="min-h-screen flex bg-white text-[#172B4D]">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        alertCount={alerts.length}
        reportCount={reports.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activePage={activePage}
          selectedScenarioId={selectedScenarioId}
          onSelectScenario={setSelectedScenarioId}
          hasInterventions={interventionsActive}
          onResetAll={handleResetAll}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activePage === 'overview' && (
            <OverviewPage
              scenario={activeScenario}
              baselineSimulation={baselineSimulation}
              activeSimulation={activeSimulation}
              hasInterventions={interventionsActive}
              alerts={alerts}
              reports={reports}
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
              mapMode={mapMode}
              onMapModeChange={setMapMode}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'analysis' && (
            <FloodAnalysisPage
              scenario={activeScenario}
              onSelectScenario={setSelectedScenarioId}
              simulation={activeSimulation}
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
              mapMode={mapMode}
              onMapModeChange={setMapMode}
            />
          )}

          {activePage === 'interventions' && (
            <InterventionStudioPage
              scenario={activeScenario}
              baselineSimulation={baselineSimulation}
              improvedSimulation={activeSimulation}
              interventions={interventions}
              onUpdateZoneIntervention={handleUpdateZoneIntervention}
              onApplyInterventionPlan={handleApplyInterventionPlan}
              onResetInterventions={handleResetInterventions}
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
            />
          )}

          {activePage === 'reports' && (
            <CommunityReportsPage
              reports={reports}
              onAddReport={handleAddReport}
              onUpdateReportStatus={handleUpdateReportStatus}
              onResetReports={handleResetReports}
              simulation={activeSimulation}
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
              mapMode={mapMode}
              onMapModeChange={setMapMode}
            />
          )}

          {activePage === 'alerts' && (
            <AlertCentrePage
              scenario={activeScenario}
              simulation={activeSimulation}
              alerts={alerts}
              selectedZoneId={selectedZoneId}
              onSelectZone={setSelectedZoneId}
              mapMode={mapMode}
              onMapModeChange={setMapMode}
            />
          )}

          {activePage === 'model' && <ModelInfoPage />}
        </main>
      </div>
    </div>
  );
}
