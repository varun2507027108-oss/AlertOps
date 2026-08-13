import { TelemetryRegion } from './types';

export const TELEMETRY_REGIONS: TelemetryRegion[] = [
  {
    id: 'mumbai',
    name: 'Mumbai',
    country: 'India (IN)',
    lat: 19.076,
    lng: 72.8777,
    status: 'critical',
    issues: 1248,
    critical: 87,
    noiseSuppressed: 28,
    topService: 'payment-api',
    services: [
      { name: 'payment-api', percentage: 48 },
      { name: 'auth-service', percentage: 27 },
      { name: 'checkout-api', percentage: 16 },
      { name: 'order-service', percentage: 9 },
    ],
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore (SG)',
    lat: 1.3521,
    lng: 103.8198,
    status: 'normal',
    issues: 634,
    critical: 12,
    noiseSuppressed: 34,
    topService: 'auth-service',
    services: [
      { name: 'auth-service', percentage: 42 },
      { name: 'inventory-svc', percentage: 28 },
      { name: 'payment-api', percentage: 18 },
      { name: 'order-service', percentage: 12 },
    ],
  },
  {
    id: 'virginia',
    name: 'US East (N. Virginia)',
    country: 'United States (US)',
    lat: 38.0339,
    lng: -78.4783,
    status: 'elevated',
    issues: 842,
    critical: 41,
    noiseSuppressed: 22,
    topService: 'checkout-api',
    services: [
      { name: 'checkout-api', percentage: 38 },
      { name: 'payment-api', percentage: 31 },
      { name: 'auth-service', percentage: 19 },
      { name: 'inventory-svc', percentage: 12 },
    ],
  },
  {
    id: 'frankfurt',
    name: 'Frankfurt (EU Central)',
    country: 'Germany (DE)',
    lat: 50.1109,
    lng: 8.6821,
    status: 'elevated',
    issues: 593,
    critical: 24,
    noiseSuppressed: 26,
    topService: 'order-service',
    services: [
      { name: 'order-service', percentage: 42 },
      { name: 'payment-api', percentage: 29 },
      { name: 'user-service', percentage: 18 },
      { name: 'auth-service', percentage: 11 },
    ],
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan (JP)',
    lat: 35.6762,
    lng: 139.6503,
    status: 'normal',
    issues: 311,
    critical: 8,
    noiseSuppressed: 31,
    topService: 'notification-svc',
    services: [
      { name: 'notification-svc', percentage: 45 },
      { name: 'payment-api', percentage: 25 },
      { name: 'order-service', percentage: 18 },
      { name: 'auth-service', percentage: 12 },
    ],
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom (UK)',
    lat: 51.5074,
    lng: -0.1278,
    status: 'normal',
    issues: 401,
    critical: 14,
    noiseSuppressed: 29,
    topService: 'auth-service',
    services: [
      { name: 'auth-service', percentage: 40 },
      { name: 'payment-api', percentage: 30 },
      { name: 'user-service', percentage: 20 },
      { name: 'checkout-api', percentage: 10 },
    ],
  },
  {
    id: 'california',
    name: 'US West (California)',
    country: 'United States (US)',
    lat: 37.7749,
    lng: -122.4194,
    status: 'normal',
    issues: 286,
    critical: 5,
    noiseSuppressed: 36,
    topService: 'user-service',
    services: [
      { name: 'user-service', percentage: 44 },
      { name: 'auth-service', percentage: 26 },
      { name: 'payment-api', percentage: 18 },
      { name: 'checkout-api', percentage: 12 },
    ],
  },
  {
    id: 'sydney',
    name: 'Sydney',
    country: 'Australia (AU)',
    lat: -33.8688,
    lng: 151.2093,
    status: 'normal',
    issues: 184,
    critical: 3,
    noiseSuppressed: 38,
    topService: 'inventory-svc',
    services: [
      { name: 'inventory-svc', percentage: 50 },
      { name: 'order-service', percentage: 25 },
      { name: 'payment-api', percentage: 15 },
      { name: 'auth-service', percentage: 10 },
    ],
  },
  {
    id: 'saopaulo',
    name: 'São Paulo',
    country: 'Brazil (BR)',
    lat: -23.5505,
    lng: -46.6333,
    status: 'normal',
    issues: 126,
    critical: 2,
    noiseSuppressed: 41,
    topService: 'payment-api',
    services: [
      { name: 'payment-api', percentage: 45 },
      { name: 'user-service', percentage: 30 },
      { name: 'auth-service', percentage: 15 },
      { name: 'order-service', percentage: 10 },
    ],
  },
];

// Secondary telemetry nodes clustered around primary hubs (~50-60 points)
// Representing aggregated relay clusters for the 346 active nodes
export interface SecondaryNode {
  id: string;
  hubId: string;
  lat: number;
  lng: number;
  status: 'normal' | 'elevated' | 'critical';
  isSecondary: boolean;
}

export const SECONDARY_NODES: SecondaryNode[] = [
  // Mumbai Hub Cluster (8 nodes)
  { id: 'sec-mum-1', hubId: 'mumbai', lat: 21.2, lng: 73.5, status: 'critical', isSecondary: true },
  { id: 'sec-mum-2', hubId: 'mumbai', lat: 18.2, lng: 74.1, status: 'elevated', isSecondary: true },
  { id: 'sec-mum-3', hubId: 'mumbai', lat: 17.4, lng: 71.8, status: 'normal', isSecondary: true },
  { id: 'sec-mum-4', hubId: 'mumbai', lat: 20.5, lng: 70.9, status: 'critical', isSecondary: true },
  { id: 'sec-mum-5', hubId: 'mumbai', lat: 15.3, lng: 73.8, status: 'normal', isSecondary: true },
  { id: 'sec-mum-6', hubId: 'mumbai', lat: 22.8, lng: 75.2, status: 'elevated', isSecondary: true },
  { id: 'sec-mum-7', hubId: 'mumbai', lat: 19.8, lng: 76.5, status: 'normal', isSecondary: true },
  { id: 'sec-mum-8', hubId: 'mumbai', lat: 16.8, lng: 74.9, status: 'normal', isSecondary: true },

  // Singapore Hub Cluster (7 nodes)
  { id: 'sec-sg-1', hubId: 'singapore', lat: 3.1, lng: 101.7, status: 'normal', isSecondary: true },
  { id: 'sec-sg-2', hubId: 'singapore', lat: -6.2, lng: 106.8, status: 'elevated', isSecondary: true },
  { id: 'sec-sg-3', hubId: 'singapore', lat: 13.7, lng: 100.5, status: 'normal', isSecondary: true },
  { id: 'sec-sg-4', hubId: 'singapore', lat: 1.5, lng: 104.2, status: 'normal', isSecondary: true },
  { id: 'sec-sg-5', hubId: 'singapore', lat: 4.8, lng: 103.1, status: 'normal', isSecondary: true },
  { id: 'sec-sg-6', hubId: 'singapore', lat: -7.2, lng: 112.7, status: 'normal', isSecondary: true },
  { id: 'sec-sg-7', hubId: 'singapore', lat: 14.5, lng: 121.0, status: 'normal', isSecondary: true },

  // Frankfurt / EU Hub Cluster (7 nodes)
  { id: 'sec-fra-1', hubId: 'frankfurt', lat: 52.5, lng: 13.4, status: 'elevated', isSecondary: true },
  { id: 'sec-fra-2', hubId: 'frankfurt', lat: 48.1, lng: 11.5, status: 'normal', isSecondary: true },
  { id: 'sec-fra-3', hubId: 'frankfurt', lat: 52.3, lng: 4.8, status: 'normal', isSecondary: true },
  { id: 'sec-fra-4', hubId: 'frankfurt', lat: 47.3, lng: 8.5, status: 'elevated', isSecondary: true },
  { id: 'sec-fra-5', hubId: 'frankfurt', lat: 50.8, lng: 4.3, status: 'normal', isSecondary: true },
  { id: 'sec-fra-6', hubId: 'frankfurt', lat: 52.2, lng: 21.0, status: 'normal', isSecondary: true },
  { id: 'sec-fra-7', hubId: 'frankfurt', lat: 48.2, lng: 16.3, status: 'normal', isSecondary: true },

  // Virginia / US East Cluster (7 nodes)
  { id: 'sec-va-1', hubId: 'virginia', lat: 40.7, lng: -74.0, status: 'elevated', isSecondary: true },
  { id: 'sec-va-2', hubId: 'virginia', lat: 42.3, lng: -71.0, status: 'normal', isSecondary: true },
  { id: 'sec-va-3', hubId: 'virginia', lat: 33.7, lng: -84.3, status: 'elevated', isSecondary: true },
  { id: 'sec-va-4', hubId: 'virginia', lat: 25.7, lng: -80.1, status: 'normal', isSecondary: true },
  { id: 'sec-va-5', hubId: 'virginia', lat: 39.9, lng: -75.1, status: 'normal', isSecondary: true },
  { id: 'sec-va-6', hubId: 'virginia', lat: 35.2, lng: -80.8, status: 'normal', isSecondary: true },
  { id: 'sec-va-7', hubId: 'virginia', lat: 41.8, lng: -87.6, status: 'normal', isSecondary: true },

  // Tokyo / Japan Cluster (6 nodes)
  { id: 'sec-tyo-1', hubId: 'tokyo', lat: 34.6, lng: 135.5, status: 'normal', isSecondary: true },
  { id: 'sec-tyo-2', hubId: 'tokyo', lat: 35.1, lng: 136.9, status: 'normal', isSecondary: true },
  { id: 'sec-tyo-3', hubId: 'tokyo', lat: 37.5, lng: 126.9, status: 'normal', isSecondary: true },
  { id: 'sec-tyo-4', hubId: 'tokyo', lat: 33.5, lng: 130.4, status: 'normal', isSecondary: true },
  { id: 'sec-tyo-5', hubId: 'tokyo', lat: 43.0, lng: 141.3, status: 'normal', isSecondary: true },
  { id: 'sec-tyo-6', hubId: 'tokyo', lat: 25.0, lng: 121.5, status: 'normal', isSecondary: true },

  // London / UK Cluster (5 nodes)
  { id: 'sec-lon-1', hubId: 'london', lat: 53.4, lng: -2.2, status: 'normal', isSecondary: true },
  { id: 'sec-lon-2', hubId: 'london', lat: 55.9, lng: -3.1, status: 'normal', isSecondary: true },
  { id: 'sec-lon-3', hubId: 'london', lat: 53.3, lng: -6.2, status: 'normal', isSecondary: true },
  { id: 'sec-lon-4', hubId: 'london', lat: 48.8, lng: 2.3, status: 'normal', isSecondary: true },
  { id: 'sec-lon-5', hubId: 'london', lat: 52.4, lng: -1.8, status: 'normal', isSecondary: true },

  // California / US West Cluster (5 nodes)
  { id: 'sec-cal-1', hubId: 'california', lat: 34.0, lng: -118.2, status: 'normal', isSecondary: true },
  { id: 'sec-cal-2', hubId: 'california', lat: 47.6, lng: -122.3, status: 'normal', isSecondary: true },
  { id: 'sec-cal-3', hubId: 'california', lat: 36.1, lng: -115.1, status: 'normal', isSecondary: true },
  { id: 'sec-cal-4', hubId: 'california', lat: 33.4, lng: -112.0, status: 'normal', isSecondary: true },
  { id: 'sec-cal-5', hubId: 'california', lat: 45.5, lng: -122.6, status: 'normal', isSecondary: true },

  // Sydney Cluster (4 nodes)
  { id: 'sec-syd-1', hubId: 'sydney', lat: -37.8, lng: 144.9, status: 'normal', isSecondary: true },
  { id: 'sec-syd-2', hubId: 'sydney', lat: -27.4, lng: 153.0, status: 'normal', isSecondary: true },
  { id: 'sec-syd-3', hubId: 'sydney', lat: -31.9, lng: 115.8, status: 'normal', isSecondary: true },
  { id: 'sec-syd-4', hubId: 'sydney', lat: -36.8, lng: 174.7, status: 'normal', isSecondary: true },

  // São Paulo Cluster (4 nodes)
  { id: 'sec-sao-1', hubId: 'saopaulo', lat: -22.9, lng: -43.1, status: 'normal', isSecondary: true },
  { id: 'sec-sao-2', hubId: 'saopaulo', lat: -34.6, lng: -58.3, status: 'normal', isSecondary: true },
  { id: 'sec-sao-3', hubId: 'saopaulo', lat: -19.9, lng: -43.9, status: 'normal', isSecondary: true },
  { id: 'sec-sao-4', hubId: 'saopaulo', lat: -15.7, lng: -47.8, status: 'normal', isSecondary: true },
];

export interface LiveTelemetryItem {
  id: string;
  time: string;
  route: string;
  code: number;
  status: 'NORMAL' | 'ELEVATED' | 'CRITICAL' | 'MUTED' | 'DISPATCHED';
}

export const LIVE_TELEMETRY_STREAM: LiveTelemetryItem[] = [
  { id: 'lt-1', time: '18:37:42', route: 'MUM → SIN', code: 200, status: 'NORMAL' },
  { id: 'lt-2', time: '18:37:39', route: 'FRA → MUM', code: 503, status: 'CRITICAL' },
  { id: 'lt-3', time: '18:37:37', route: 'TOK → SIN', code: 429, status: 'ELEVATED' },
  { id: 'lt-4', time: '18:37:34', route: 'US-E → FRA', code: 502, status: 'CRITICAL' },
  { id: 'lt-5', time: '18:37:31', route: 'LON → FRA', code: 200, status: 'NORMAL' },
  { id: 'lt-6', time: '18:37:28', route: 'US-W → TOK', code: 200, status: 'NORMAL' },
  { id: 'lt-7', time: '18:37:25', route: 'SAO → US-E', code: 429, status: 'MUTED' },
];

export interface IncidentDistributionItem {
  region: string;
  count: number;
  maxCount: number;
}

export const INCIDENT_DISTRIBUTION: IncidentDistributionItem[] = [
  { region: 'Mumbai', count: 1248, maxCount: 1248 },
  { region: 'US East', count: 842, maxCount: 1248 },
  { region: 'Singapore', count: 634, maxCount: 1248 },
  { region: 'Frankfurt', count: 593, maxCount: 1248 },
  { region: 'Tokyo', count: 311, maxCount: 1248 },
];

export interface ErrorSignatureItem {
  code: number;
  label: string;
  percentage: number;
  color: string;
}

export const GLOBAL_ERROR_SIGNATURES: ErrorSignatureItem[] = [
  { code: 503, label: 'Database timeout', percentage: 42, color: '#EF4444' },
  { code: 429, label: 'Rate limit exceeded', percentage: 31, color: '#F97316' },
  { code: 502, label: 'Bad gateway', percentage: 18, color: '#F97316' },
  { code: 504, label: 'Gateway timeout', percentage: 9, color: '#84CC16' },
];

export interface TelemetryArc {
  id: string;
  fromId: string;
  toId: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  status: 'normal' | 'elevated' | 'critical';
}


export const TELEMETRY_ARCS: TelemetryArc[] = [
  {
    id: 'arc-in-sg',
    fromId: 'mumbai',
    toId: 'singapore',
    startLat: 19.076,
    startLng: 72.8777,
    endLat: 1.3521,
    endLng: 103.8198,
    status: 'critical',
  },
  {
    id: 'arc-us-eu',
    fromId: 'virginia',
    toId: 'frankfurt',
    startLat: 38.0339,
    startLng: -78.4783,
    endLat: 50.1109,
    endLng: 8.6821,
    status: 'elevated',
  },
  {
    id: 'arc-eu-in',
    fromId: 'frankfurt',
    toId: 'mumbai',
    startLat: 50.1109,
    startLng: 8.6821,
    endLat: 19.076,
    endLng: 72.8777,
    status: 'critical',
  },
  {
    id: 'arc-jp-sg',
    fromId: 'tokyo',
    toId: 'singapore',
    startLat: 35.6762,
    startLng: 139.6503,
    endLat: 1.3521,
    endLng: 103.8198,
    status: 'normal',
  },
  {
    id: 'arc-uk-us',
    fromId: 'london',
    toId: 'virginia',
    startLat: 51.5074,
    startLng: -0.1278,
    endLat: 38.0339,
    endLng: -78.4783,
    status: 'normal',
  },
  {
    id: 'arc-uswest-tokyo',
    fromId: 'california',
    toId: 'tokyo',
    startLat: 37.7749,
    startLng: -122.4194,
    endLat: 35.6762,
    endLng: 139.6503,
    status: 'normal',
  },
  {
    id: 'arc-saopaulo-virginia',
    fromId: 'saopaulo',
    toId: 'virginia',
    startLat: -23.5505,
    startLng: -46.6333,
    endLat: 38.0339,
    endLng: -78.4783,
    status: 'normal',
  },
];

