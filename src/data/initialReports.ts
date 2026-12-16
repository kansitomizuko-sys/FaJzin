import { CommunityReport } from '../types/floodwatch';

export const INITIAL_DEMO_REPORTS: CommunityReport[] = [
  {
    id: 'demo-rep-1',
    referenceNumber: 'FW-DEMO-0001',
    zoneId: 'Z4',
    locationLabel: 'Central Station Underpass',
    mapCoords: { x: 495, y: 465 },
    category: 'Waterlogging',
    description:
      'Demonstration sample: Standing water observed across eastern pedestrian ramp following intense rainfall burst.',
    reportedAt: '2026-12-16T06:45',
    severity: 'High',
    status: 'Inspection Required',
    isDemonstrationSample: true,
  },
  {
    id: 'demo-rep-2',
    referenceNumber: 'FW-DEMO-0002',
    zoneId: 'Z3',
    locationLabel: 'Market Arcade & High St',
    mapCoords: { x: 690, y: 318 },
    category: 'Suspected blocked drainage',
    description:
      'Demonstration sample: Street-side storm grates partially obstructed by packaging debris causing kerbside pooling.',
    reportedAt: '2026-12-16T07:15',
    severity: 'Moderate',
    status: 'Under Review',
    isDemonstrationSample: true,
  },
  {
    id: 'demo-rep-3',
    referenceNumber: 'FW-DEMO-0003',
    zoneId: 'Z5',
    locationLabel: 'Millpond Canal Lock',
    mapCoords: { x: 230, y: 488 },
    category: 'Overflowing drain',
    description:
      'Demonstration sample: Culvert headwall surcharge noted near lower canal footbridge during peak runoff.',
    reportedAt: '2026-12-16T08:10',
    severity: 'Moderate',
    status: 'Submitted',
    isDemonstrationSample: true,
  },
  {
    id: 'demo-rep-4',
    referenceNumber: 'FW-DEMO-0004',
    zoneId: 'Z2',
    locationLabel: 'Willow Lane & 4th St',
    mapCoords: { x: 385, y: 280 },
    category: 'Road or public-area water accumulation',
    description:
      'Demonstration sample: Shallow carriageway ponding cleared after detention weir inspection.',
    reportedAt: '2026-12-15T18:30',
    severity: 'Low',
    status: 'Resolved',
    isDemonstrationSample: true,
  },
];
