import { City, RoadSegment, DistrictRisk } from '@/types';

export const cities: City[] = [
  { id: 'chikkamagaluru', name: 'Chikkamagaluru', lat: 13.3161, lng: 75.7720, district: 'Chikkamagaluru', elevation: 1090 },
  { id: 'mangaluru', name: 'Mangaluru', lat: 12.9141, lng: 74.8560, district: 'Dakshina Kannada', elevation: 22 },
  { id: 'hassan', name: 'Hassan', lat: 13.0068, lng: 76.0996, district: 'Hassan', elevation: 980 },
  { id: 'shivamogga', name: 'Shivamogga', lat: 13.9299, lng: 75.5681, district: 'Shivamogga', elevation: 640 },
  { id: 'udupi', name: 'Udupi', lat: 13.3409, lng: 74.7421, district: 'Udupi', elevation: 5 },
  { id: 'madikeri', name: 'Madikeri', lat: 12.4244, lng: 75.7382, district: 'Kodagu', elevation: 1150 },
  { id: 'sakleshpur', name: 'Sakleshpur', lat: 12.9406, lng: 75.7868, district: 'Hassan', elevation: 940 },
  { id: 'dharmasthala', name: 'Dharmasthala', lat: 12.9623, lng: 75.3725, district: 'Dakshina Kannada', elevation: 210 },
  { id: 'agumbe', name: 'Agumbe', lat: 13.5023, lng: 75.0962, district: 'Shivamogga', elevation: 643 },
  { id: 'sirsi', name: 'Sirsi', lat: 14.6194, lng: 74.8354, district: 'Uttara Kannada', elevation: 583 },
];

export const roads: RoadSegment[] = [
  {
    id: 'r1', from: 'mangaluru', to: 'sakleshpur', distance: 110, roadType: 'ghat', speedLimit: 40,
    baseRisk: { flood: 6, landslide: 8, fire: 2, earthquake: 2 },
    waypoints: [[12.914,74.856],[12.92,74.92],[12.90,75.05],[12.88,75.18],[12.86,75.30],[12.88,75.45],[12.90,75.58],[12.94,75.70],[12.941,75.787]],
  },
  {
    id: 'r2', from: 'sakleshpur', to: 'hassan', distance: 40, roadType: 'highway', speedLimit: 70,
    baseRisk: { flood: 3, landslide: 3, fire: 3, earthquake: 2 },
    waypoints: [[12.941,75.787],[12.96,75.86],[12.98,75.95],[13.007,76.100]],
  },
  {
    id: 'r3', from: 'hassan', to: 'chikkamagaluru', distance: 50, roadType: 'highway', speedLimit: 70,
    baseRisk: { flood: 3, landslide: 2, fire: 3, earthquake: 2 },
    waypoints: [[13.007,76.100],[13.05,76.02],[13.12,75.94],[13.20,75.87],[13.316,75.772]],
  },
  {
    id: 'r4', from: 'chikkamagaluru', to: 'sakleshpur', distance: 45, roadType: 'state', speedLimit: 50,
    baseRisk: { flood: 4, landslide: 5, fire: 3, earthquake: 2 },
    waypoints: [[13.316,75.772],[13.22,75.77],[13.12,75.78],[12.941,75.787]],
  },
  {
    id: 'r5', from: 'chikkamagaluru', to: 'shivamogga', distance: 90, roadType: 'highway', speedLimit: 65,
    baseRisk: { flood: 4, landslide: 3, fire: 4, earthquake: 3 },
    waypoints: [[13.316,75.772],[13.40,75.74],[13.50,75.70],[13.62,75.66],[13.74,75.62],[13.85,75.60],[13.930,75.568]],
  },
  {
    id: 'r6', from: 'chikkamagaluru', to: 'agumbe', distance: 80, roadType: 'ghat', speedLimit: 35,
    baseRisk: { flood: 7, landslide: 7, fire: 3, earthquake: 2 },
    waypoints: [[13.316,75.772],[13.35,75.68],[13.38,75.55],[13.40,75.42],[13.42,75.30],[13.45,75.20],[13.502,75.096]],
  },
  {
    id: 'r7', from: 'dharmasthala', to: 'mangaluru', distance: 75, roadType: 'state', speedLimit: 55,
    baseRisk: { flood: 5, landslide: 4, fire: 2, earthquake: 2 },
    waypoints: [[12.962,75.373],[12.96,75.28],[12.94,75.18],[12.93,75.05],[12.92,74.95],[12.914,74.856]],
  },
  {
    id: 'r8', from: 'sakleshpur', to: 'dharmasthala', distance: 50, roadType: 'state', speedLimit: 45,
    baseRisk: { flood: 5, landslide: 6, fire: 2, earthquake: 2 },
    waypoints: [[12.941,75.787],[12.95,75.70],[12.96,75.60],[12.96,75.50],[12.962,75.373]],
  },
  {
    id: 'r9', from: 'sakleshpur', to: 'madikeri', distance: 80, roadType: 'ghat', speedLimit: 40,
    baseRisk: { flood: 6, landslide: 7, fire: 3, earthquake: 2 },
    waypoints: [[12.941,75.787],[12.88,75.78],[12.80,75.76],[12.70,75.75],[12.60,75.74],[12.50,75.74],[12.424,75.738]],
  },
  {
    id: 'r10', from: 'madikeri', to: 'mangaluru', distance: 130, roadType: 'state', speedLimit: 50,
    baseRisk: { flood: 5, landslide: 5, fire: 2, earthquake: 2 },
    waypoints: [[12.424,75.738],[12.45,75.62],[12.48,75.50],[12.52,75.38],[12.58,75.26],[12.66,75.14],[12.76,75.02],[12.84,74.92],[12.914,74.856]],
  },
  {
    id: 'r11', from: 'mangaluru', to: 'udupi', distance: 60, roadType: 'coastal', speedLimit: 70,
    baseRisk: { flood: 7, landslide: 2, fire: 1, earthquake: 2 },
    waypoints: [[12.914,74.856],[12.98,74.82],[13.06,74.80],[13.14,74.78],[13.22,74.76],[13.341,74.742]],
  },
  {
    id: 'r12', from: 'udupi', to: 'agumbe', distance: 60, roadType: 'ghat', speedLimit: 30,
    baseRisk: { flood: 8, landslide: 9, fire: 2, earthquake: 2 },
    waypoints: [[13.341,74.742],[13.36,74.80],[13.38,74.85],[13.40,74.90],[13.42,74.95],[13.45,75.00],[13.502,75.096]],
  },
  {
    id: 'r13', from: 'agumbe', to: 'shivamogga', distance: 90, roadType: 'state', speedLimit: 50,
    baseRisk: { flood: 5, landslide: 4, fire: 5, earthquake: 3 },
    waypoints: [[13.502,75.096],[13.55,75.15],[13.60,75.22],[13.66,75.30],[13.72,75.38],[13.80,75.45],[13.86,75.50],[13.930,75.568]],
  },
  {
    id: 'r14', from: 'agumbe', to: 'sirsi', distance: 100, roadType: 'state', speedLimit: 45,
    baseRisk: { flood: 6, landslide: 5, fire: 6, earthquake: 2 },
    waypoints: [[13.502,75.096],[13.58,75.05],[13.68,75.00],[13.80,74.96],[13.92,74.92],[14.10,74.88],[14.30,74.85],[14.50,74.84],[14.619,74.835]],
  },
  {
    id: 'r15', from: 'shivamogga', to: 'sirsi', distance: 110, roadType: 'highway', speedLimit: 60,
    baseRisk: { flood: 4, landslide: 3, fire: 5, earthquake: 3 },
    waypoints: [[13.930,75.568],[14.00,75.50],[14.10,75.40],[14.20,75.30],[14.30,75.15],[14.42,75.02],[14.52,74.92],[14.619,74.835]],
  },
  {
    id: 'r16', from: 'udupi', to: 'sirsi', distance: 150, roadType: 'coastal', speedLimit: 55,
    baseRisk: { flood: 7, landslide: 4, fire: 3, earthquake: 2 },
    waypoints: [[13.341,74.742],[13.50,74.72],[13.65,74.70],[13.82,74.68],[14.00,74.70],[14.18,74.72],[14.35,74.76],[14.50,74.80],[14.619,74.835]],
  },
  {
    id: 'r17', from: 'chikkamagaluru', to: 'dharmasthala', distance: 70, roadType: 'ghat', speedLimit: 35,
    baseRisk: { flood: 7, landslide: 8, fire: 2, earthquake: 2 },
    waypoints: [[13.316,75.772],[13.28,75.70],[13.22,75.62],[13.16,75.54],[13.10,75.48],[13.04,75.42],[12.962,75.373]],
  },
  {
    id: 'r18', from: 'chikkamagaluru', to: 'mangaluru', distance: 150, roadType: 'ghat', speedLimit: 40,
    baseRisk: { flood: 6, landslide: 7, fire: 2, earthquake: 2 },
    waypoints: [[13.316,75.772],[13.28,75.68],[13.22,75.58],[13.16,75.48],[13.10,75.36],[13.04,75.24],[12.98,75.12],[12.94,75.00],[12.914,74.856]],
  },
];

export const districtRisks: DistrictRisk[] = [
  { district: 'Dakshina Kannada', flood: 'High', landslide: 'High', fire: 'Low', earthquake: 'Low', overall: 'High' },
  { district: 'Udupi', flood: 'High', landslide: 'Medium', fire: 'Low', earthquake: 'Low', overall: 'Medium' },
  { district: 'Chikkamagaluru', flood: 'Medium', landslide: 'High', fire: 'Medium', earthquake: 'Medium', overall: 'High' },
  { district: 'Shivamogga', flood: 'Medium', landslide: 'Medium', fire: 'High', earthquake: 'Medium', overall: 'Medium' },
  { district: 'Hassan', flood: 'Low', landslide: 'Medium', fire: 'Medium', earthquake: 'Low', overall: 'Low' },
  { district: 'Kodagu', flood: 'High', landslide: 'High', fire: 'Medium', earthquake: 'Low', overall: 'High' },
  { district: 'Uttara Kannada', flood: 'Medium', landslide: 'Medium', fire: 'High', earthquake: 'Low', overall: 'Medium' },
];

export function getCityById(id: string): City | undefined {
  return cities.find(c => c.id === id);
}
