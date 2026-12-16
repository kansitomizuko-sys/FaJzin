import { ZoneConfig, ZoneId } from '../types/floodwatch';

/**
 * LUMINA TOWN — CENTRAL CITY & ZONE CONFIGURATION
 *
 * Lumina Town is a fictional, landlocked urban city divided into six
 * interconnected drainage zones arranged along an elevation gradient from
 * Northgate Ridge (142 m) down to Southmeadow Outfall (88 m).
 *
 * All physical capacities and coefficients below are provisional demonstration
 * values intended for analytical simulation and decision-support exploration.
 */

export const TOPOLOGICAL_ZONE_ORDER: ZoneId[] = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'];

export const LUMINA_ZONES: ZoneConfig[] = [
  {
    id: 'Z1',
    name: 'Northgate Ridge',
    shortName: 'Northgate',
    landUse: 'Upland Residential & Civic Campus',
    description:
      'Elevated northern residential neighbourhoods and hillside civic campus. Steep terrain generates rapid runoff routed south into Westbrook Commons and Market Quarter.',
    elevationM: 142,
    areaKm2: 2.4,
    runoffCoefficient: 0.58,
    storageCapacityM3: 18000,
    dischargeCapacityM3h: 14000,
    maintenanceSusceptibility: 0.42,
    maintenanceNote: 'Hillside leaf litter and gravel ingress at upper culvert intakes.',
    landmarks: ['Northgate Civic College', 'Ridgeview Terrace Park', 'North Reservoir'],
    downstreamLinks: [
      {
        target: 'Z2',
        fraction: 0.35,
        channelName: 'Ridge–Westbrook Interceptor',
        nominalCapacityM3h: 5500,
        bottleneckNote: 'Moderate slope; conveys western upland runoff.',
      },
      {
        target: 'Z3',
        fraction: 0.65,
        channelName: 'Northgate–Market Trunk Drain',
        nominalCapacityM3h: 9500,
        bottleneckNote: 'Steep drop entering dense commercial culverts.',
      },
    ],
    geometry: {
      polygonPoints: '140,70 840,70 860,210 530,225 130,200',
      labelPos: { x: 485, y: 122 },
      impactAreas: [
        { cx: 580, cy: 175, rx: 95, ry: 30, rotation: -4 },
        { cx: 340, cy: 165, rx: 72, ry: 24, rotation: 5 },
      ],
      reportAnchors: [
        { id: 'Z1-A', label: 'Northgate Ave & Ridgeway', x: 520, y: 150 },
        { id: 'Z1-B', label: 'Civic College Underpass', x: 350, y: 145 },
        { id: 'Z1-C', label: 'Upper Terrace Culvert', x: 690, y: 162 },
      ],
    },
  },
  {
    id: 'Z2',
    name: 'Westbrook Commons',
    shortName: 'Westbrook',
    landUse: 'Low-Density Residential & Retention Parkland',
    description:
      'Western residential district anchored by Westbrook Pond and greenways. Natural detention buffers upstream inflow from Northgate before draining toward Central Basin and Millpond.',
    elevationM: 124,
    areaKm2: 2.8,
    runoffCoefficient: 0.45,
    storageCapacityM3: 34000,
    dischargeCapacityM3h: 18000,
    maintenanceSusceptibility: 0.35,
    maintenanceNote: 'Aquatic reed growth near Westbrook Pond weir outlet.',
    landmarks: ['Westbrook Pond', 'Commons Botanical Lawn', 'Westbrook Station'],
    downstreamLinks: [
      {
        target: 'Z4',
        fraction: 0.6,
        channelName: 'Westbrook–Central Culvert',
        nominalCapacityM3h: 11500,
        bottleneckNote: 'Joins Market Quarter trunk at Central Junction.',
      },
      {
        target: 'Z5',
        fraction: 0.4,
        channelName: 'Western Bypass Channel',
        nominalCapacityM3h: 8000,
        bottleneckNote: 'Secondary relief channel to Millpond District.',
      },
    ],
    geometry: {
      polygonPoints: '95,200 530,225 490,415 100,400',
      labelPos: { x: 270, y: 295 },
      impactAreas: [
        { cx: 295, cy: 335, rx: 85, ry: 44, rotation: -6 },
        { cx: 410, cy: 355, rx: 56, ry: 32, rotation: 8 },
      ],
      reportAnchors: [
        { id: 'Z2-A', label: 'Westbrook Pond Weir', x: 265, y: 320 },
        { id: 'Z2-B', label: 'Willow Lane & 4th St', x: 385, y: 280 },
        { id: 'Z2-C', label: 'Westbrook Station Plaza', x: 195, y: 355 },
      ],
    },
  },
  {
    id: 'Z3',
    name: 'Market Quarter',
    shortName: 'Market Qtr',
    landUse: 'Dense Commercial Core & Civic Plazas',
    description:
      'High-imperviousness retail and office quarter on the eastern plateau. Limited surface retention capacity causes rapid runoff surges into Central Basin.',
    elevationM: 121,
    areaKm2: 1.9,
    runoffCoefficient: 0.78,
    storageCapacityM3: 14000,
    dischargeCapacityM3h: 13500,
    maintenanceSusceptibility: 0.78,
    maintenanceNote: 'High commercial street debris and frequent grate obstruction near Market Arcade.',
    landmarks: ['Central Market Arcade', 'Clocktower Square', 'Eastern Library'],
    downstreamLinks: [
      {
        target: 'Z4',
        fraction: 1.0,
        channelName: 'Market–Central Box Culvert',
        nominalCapacityM3h: 13500,
        bottleneckNote: 'Single-corridor box culvert feeding Central Basin.',
      },
    ],
    geometry: {
      polygonPoints: '530,225 860,210 895,395 490,415',
      labelPos: { x: 705, y: 290 },
      impactAreas: [
        { cx: 685, cy: 325, rx: 105, ry: 42, rotation: 4 },
        { cx: 585, cy: 355, rx: 70, ry: 30, rotation: -5 },
      ],
      reportAnchors: [
        { id: 'Z3-A', label: 'Market Arcade & High St', x: 690, y: 318 },
        { id: 'Z3-B', label: 'Clocktower Square Drain', x: 775, y: 280 },
        { id: 'Z3-C', label: 'Eastgate Loading Bay', x: 605, y: 355 },
      ],
    },
  },
  {
    id: 'Z4',
    name: 'Central Basin',
    shortName: 'Central Basin',
    landUse: 'Low-Lying Transit Hub & Municipal Core',
    description:
      'Topographical bowl at the heart of Lumina Town receiving concentrated drainage from both Westbrook Commons and Market Quarter. Primary urban flood bottleneck.',
    elevationM: 104,
    areaKm2: 2.2,
    runoffCoefficient: 0.72,
    storageCapacityM3: 22000,
    dischargeCapacityM3h: 24000,
    maintenanceSusceptibility: 0.85,
    maintenanceNote: 'Confluence junction siltation and pump-screen fouling during peak storms.',
    landmarks: ['Lumina Central Station', 'City Hall Annex', 'Sunken Civic Courtyard'],
    downstreamLinks: [
      {
        target: 'Z5',
        fraction: 0.45,
        channelName: 'Central–Millpond Relief Drain',
        nominalCapacityM3h: 11200,
        bottleneckNote: 'Low hydraulic gradient across railway underpass.',
      },
      {
        target: 'Z6',
        fraction: 0.55,
        channelName: 'Central Trunk Outfall Canal',
        nominalCapacityM3h: 14000,
        bottleneckNote: 'Main trunk carrying confluence load south.',
      },
    ],
    geometry: {
      polygonPoints: '330,408 665,405 640,525 350,530',
      labelPos: { x: 495, y: 462 },
      impactAreas: [
        { cx: 495, cy: 468, rx: 118, ry: 38, rotation: 0 },
        { cx: 410, cy: 472, rx: 55, ry: 25, rotation: -6 },
      ],
      reportAnchors: [
        { id: 'Z4-A', label: 'Central Station Underpass', x: 495, y: 465 },
        { id: 'Z4-B', label: 'City Hall Annex Forecourt', x: 575, y: 448 },
        { id: 'Z4-C', label: 'Junction Rd & Basin Blvd', x: 415, y: 478 },
      ],
    },
  },
  {
    id: 'Z5',
    name: 'Millpond District',
    shortName: 'Millpond',
    landUse: 'Mixed Light-Industrial & Canalfront Housing',
    description:
      'Lower-western district surrounding the historic Millpond Canal. Receives bypass flow from Westbrook and relief flow from Central Basin before discharging south.',
    elevationM: 96,
    areaKm2: 2.6,
    runoffCoefficient: 0.62,
    storageCapacityM3: 26000,
    dischargeCapacityM3h: 22000,
    maintenanceSusceptibility: 0.64,
    maintenanceNote: 'Older brick masonry side-drains require periodic sediment clearing.',
    landmarks: ['Millpond Canal Lock', 'Foundry Commons', 'Millpond Park'],
    downstreamLinks: [
      {
        target: 'Z6',
        fraction: 1.0,
        channelName: 'Millpond–Southmeadow Feeder',
        nominalCapacityM3h: 22000,
        bottleneckNote: 'Open concrete channel leading to Southmeadow wetlands.',
      },
    ],
    geometry: {
      polygonPoints: '100,400 330,408 350,530 390,595 120,580',
      labelPos: { x: 230, y: 498 },
      impactAreas: [
        { cx: 245, cy: 495, rx: 82, ry: 42, rotation: 8 },
      ],
      reportAnchors: [
        { id: 'Z5-A', label: 'Millpond Canal Lock', x: 230, y: 488 },
        { id: 'Z5-B', label: 'Foundry Rd & Canal St', x: 290, y: 530 },
        { id: 'Z5-C', label: 'West Mill Industrial Gate', x: 175, y: 455 },
      ],
    },
  },
  {
    id: 'Z6',
    name: 'Southmeadow Outfall',
    shortName: 'Southmeadow',
    landUse: 'Retention Wetlands, Parkland & Municipal Outfall',
    description:
      'Southernmost low-lying parkland containing Southmeadow Retention Lake and the municipal stormwater outfall structure. Absorbs city-wide downstream discharge.',
    elevationM: 88,
    areaKm2: 3.1,
    runoffCoefficient: 0.38,
    storageCapacityM3: 52000,
    dischargeCapacityM3h: 34000,
    maintenanceSusceptibility: 0.3,
    maintenanceNote: 'Outfall trash-rack screening and wetland forebay dredging.',
    landmarks: ['Southmeadow Retention Lake', 'Wetland Boardwalk', 'Municipal Outfall Weir'],
    downstreamLinks: [
      {
        target: 'OUTFALL',
        fraction: 1.0,
        channelName: 'Lumina Terminal Outfall Channel',
        nominalCapacityM3h: 34000,
        bottleneckNote: 'Terminal discharge structure exiting Lumina Town basin.',
      },
    ],
    geometry: {
      polygonPoints: '350,530 640,525 665,405 895,395 875,605 390,595',
      labelPos: { x: 675, y: 540 },
      impactAreas: [
        { cx: 695, cy: 525, rx: 112, ry: 46, rotation: -3 },
        { cx: 525, cy: 562, rx: 75, ry: 26, rotation: 2 },
      ],
      reportAnchors: [
        { id: 'Z6-A', label: 'Southmeadow Retention Lake', x: 705, y: 520 },
        { id: 'Z6-B', label: 'Municipal Outfall Weir', x: 795, y: 568 },
        { id: 'Z6-C', label: 'Meadowview Trail Crossing', x: 560, y: 555 },
      ],
    },
  },
];

export const ZONE_MAP: Record<ZoneId, ZoneConfig> = LUMINA_ZONES.reduce(
  (acc, zone) => {
    acc[zone.id] = zone;
    return acc;
  },
  {} as Record<ZoneId, ZoneConfig>
);
