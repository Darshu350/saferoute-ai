export interface City {
  id: string;
  name: string;
  lat: number;
  lng: number;
  district: string;
  elevation: number;
}

export interface RiskScores {
  flood: number;
  landslide: number;
  fire: number;
  earthquake: number;
}

export interface RoadSegment {
  id: string;
  from: string;
  to: string;
  distance: number;
  roadType: 'highway' | 'state' | 'ghat' | 'coastal';
  baseRisk: RiskScores;
  waypoints: [number, number][];
  speedLimit: number;
}

export interface RouteSegment {
  road: RoadSegment;
  direction: 'forward' | 'reverse';
  adjustedRisk: RiskScores;
  compositeRisk: number;
}

export interface Route {
  id: string;
  label: string;
  type: 'safest' | 'fastest' | 'balanced';
  segments: RouteSegment[];
  totalDistance: number;
  estimatedTime: number;
  avgRisk: number;
  maxRisk: number;
  warningCount: number;
  color: string;
}

export interface RouteRequest {
  source: string;
  destination: string;
  month: number;
  hour: number;
  vehicleType: string;
  riskTolerance: number;
  disasterFilter: string[];
}

export interface DistrictRisk {
  district: string;
  flood: string;
  landslide: string;
  fire: string;
  earthquake: string;
  overall: string;
}

export interface EmergencyService {
  name: string;
  type: 'hospital' | 'rescue' | 'fire_station' | 'police';
  lat: number;
  lon: number;
  phone: string;
  distance_km?: number;
}

export interface HistoricalEvent {
  name: string;
  lat: number;
  lon: number;
  type: 'flood' | 'landslide' | 'fire' | 'earthquake';
  year: number;
  desc: string;
}

export interface WeatherInfo {
  temperature: number;
  humidity: number;
  rainfall: number;
  season: string;
}
