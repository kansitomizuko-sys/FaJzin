export type PageId =
  | 'overview'
  | 'analysis'
  | 'interventions'
  | 'reports'
  | 'alerts'
  | 'model';

export type MapMode = 'city' | 'drainage' | 'water-impact';

export type ScenarioId =
  | 'localised-heavy'
  | 'widespread-moderate'
  | 'upstream-downstream-overload';

export type ZoneId = 'Z1' | 'Z2' | 'Z3' | 'Z4' | 'Z5' | 'Z6';

export type AlertSeverity = 'Low' | 'Moderate' | 'High' | 'Critical';

export type ReportCategory =
  | 'Waterlogging'
  | 'Suspected blocked drainage'
  | 'Overflowing drain'
  | 'Road or public-area water accumulation'
  | 'Other drainage-related issue';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Inspection Required'
  | 'Resolved';

export interface DownstreamLink {
  target: ZoneId | 'OUTFALL';
  fraction: number; // 0..1, sum of fractions per zone must equal 1.0
  channelName: string;
  nominalCapacityM3h: number;
  bottleneckNote: string;
}

export interface ZoneGeometry {
  polygonPoints: string; // SVG polygon points in 1000x660 coordinate space
  labelPos: { x: number; y: number };
  impactAreas: Array<{
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    rotation?: number;
  }>;
  reportAnchors: Array<{
    id: string;
    label: string;
    x: number;
    y: number;
  }>;
}

export interface ZoneConfig {
  id: ZoneId;
  name: string;
  shortName: string;
  landUse: string;
  description: string;
  elevationM: number;
  areaKm2: number;
  runoffCoefficient: number; // C_i (dimensionless, 0..1)
  storageCapacityM3: number; // S_max,i (m^3)
  dischargeCapacityM3h: number; // Q_max,i (m^3/h)
  maintenanceSusceptibility: number; // 0..1 provisional maintenance need index
  maintenanceNote: string;
  landmarks: string[];
  downstreamLinks: DownstreamLink[];
  geometry: ZoneGeometry;
}

export interface RainfallScenario {
  id: ScenarioId;
  name: string;
  shortLabel: string;
  summary: string;
  hydrologicalFocus: string;
  isSynthetic: true;
  hourlyRainfallMm: Record<ZoneId, number[]>; // length 24 for hours 0..23
}

export interface ZoneIntervention {
  drainageIncreasePct: number; // 0..60
  retentionIncreasePct: number; // 0..60
}

export type InterventionPlan = Record<ZoneId, ZoneIntervention>;

export interface HourlyZoneState {
  hour: number; // 0..71 (0..23 rainfall period, 24..71 zero-rain recovery horizon)
  rainfallMm: number;
  runoffVolumeM3: number;
  upstreamInflowM3: number;
  availableWaterM3: number;
  dischargeRateM3h: number;
  remainingWaterM3: number;
  storedWaterM3: number;
  overflowVolumeM3: number;
  totalAccumulatedM3: number;
  storageUtilisationPct: number;
  dischargeUtilisationPct: number;
  dsi: number;
}

export interface ZoneSimulationSummary {
  zoneId: ZoneId;
  effectiveStorageCapacityM3: number;
  effectiveDischargeCapacityM3h: number;
  totalRainfallMm: number;
  totalRunoffM3: number;
  totalUpstreamInflowM3: number;
  totalDischargedM3: number;
  peakAccumulatedM3: number;
  peakAccumulatedHour: number;
  peakStoredM3: number;
  peakOverflowM3: number;
  peakOverflowHour: number | null;
  cumulativeOverflowHours: number;
  peakStorageUtilisationPct: number;
  peakDischargeUtilisationPct: number;
  hoursAtFullDischarge: number;
  peakDsi: number;
  peakDsiHour: number;
  recoveryTimeHours: number; // hours post-peak until O=0 and S <= clearance fraction
  recoveredWithinHorizon: boolean;
  stressLevel: AlertSeverity;
  maintenancePriorityScore: number;
  maintenanceRank: number;
  hourly: HourlyZoneState[];
}

export interface BottleneckSummary {
  zoneId: ZoneId;
  zoneName: string;
  reason: string;
  peakDsi: number;
  hoursAtFullDischarge: number;
  peakOverflowM3: number;
}

export interface SimulationResult {
  scenarioId: ScenarioId;
  zones: Record<ZoneId, ZoneSimulationSummary>;
  orderedZones: ZoneSimulationSummary[];
  cityTotals: {
    totalRunoffM3: number;
    peakSimultaneousAccumulatedM3: number;
    peakSimultaneousOverflowM3: number;
    zonesInOverflowCount: number;
    zonesUnderHighStressCount: number;
    maxRecoveryTimeHours: number;
    totalOutfallDischargedM3: number;
  };
  primaryBottleneck: BottleneckSummary;
}

export interface FloodAlert {
  id: string;
  zoneId: ZoneId;
  zoneName: string;
  severity: AlertSeverity;
  title: string;
  reason: string;
  measurementLabel: string;
  measurementValue: string;
  generatedHour: number;
  timeGeneratedLabel: string;
  recommendedAction: string;
  isSimulated: true;
}

export interface BudgetOptimizationAllocation {
  zoneId: ZoneId;
  zoneName: string;
  drainageIncreasePct: number;
  retentionIncreasePct: number;
  costUnits: number;
}

export interface BudgetOptimizationResult {
  budgetUnits: number;
  totalCostUnits: number;
  allocations: BudgetOptimizationAllocation[];
  plan: InterventionPlan;
  baselinePeakOverflowM3: number;
  improvedPeakOverflowM3: number;
  overflowReductionM3: number;
  overflowReductionPct: number;
  baselinePeakAccumulatedM3: number;
  improvedPeakAccumulatedM3: number;
  baselineMaxRecoveryHours: number;
  improvedMaxRecoveryHours: number;
  objectiveDescription: string;
}

export interface CommunityReport {
  id: string;
  referenceNumber: string;
  zoneId: ZoneId;
  locationLabel: string;
  mapCoords: { x: number; y: number };
  category: ReportCategory;
  description: string;
  reportedAt: string; // ISO string or YYYY-MM-DDTHH:mm
  severity?: 'Low' | 'Moderate' | 'High';
  status: ReportStatus;
  isDemonstrationSample: boolean;
}
