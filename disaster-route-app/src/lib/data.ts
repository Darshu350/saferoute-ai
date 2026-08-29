import { EmergencyService, HistoricalEvent, WeatherInfo } from '@/types';

export const EMERGENCY_SERVICES: EmergencyService[] = [
  { name: 'KMC Hospital Mangalore',          type: 'hospital',     lat: 12.8733, lon: 74.8431, phone: '0824-2445858' },
  { name: 'Yenepoya Hospital Mangalore',      type: 'hospital',     lat: 12.8988, lon: 74.8389, phone: '0824-2204668' },
  { name: 'District Hospital Hassan',         type: 'hospital',     lat: 13.0053, lon: 76.0899, phone: '08172-268531' },
  { name: 'McGann Hospital Shivamogga',       type: 'hospital',     lat: 13.9322, lon: 75.5601, phone: '08182-221381' },
  { name: 'Chiranjeevi Hospital Chikmagalur', type: 'hospital',     lat: 13.3153, lon: 75.7754, phone: '08262-231000' },
  { name: 'District Hospital Madikeri',       type: 'hospital',     lat: 12.4241, lon: 75.7411, phone: '08272-228620' },
  { name: 'District Hospital Udupi',          type: 'hospital',     lat: 13.3409, lon: 74.7516, phone: '0820-2529902' },
  { name: 'Manipal Hospital Udupi',           type: 'hospital',     lat: 13.3520, lon: 74.7925, phone: '0820-2571201' },
  { name: 'NDRF Base Mangalore',              type: 'rescue',       lat: 12.9141, lon: 74.8560, phone: '1078' },
  { name: 'SDRF Mangalore',                   type: 'rescue',       lat: 12.8700, lon: 74.8800, phone: '1070' },
  { name: 'Fire Station Chikmagalur',         type: 'fire_station', lat: 13.3180, lon: 75.7700, phone: '101' },
  { name: 'Fire Station Shivamogga',          type: 'fire_station', lat: 13.9340, lon: 75.5620, phone: '101' },
  { name: 'Police Control Room Kodagu',       type: 'police',       lat: 12.4200, lon: 75.7400, phone: '100' },
  { name: 'Police Control Chikkamagaluru',    type: 'police',       lat: 13.3161, lon: 75.7720, phone: '100' },
];

export const HISTORICAL_EVENTS: HistoricalEvent[] = [
  { name: 'Kodagu Flood 2018',            lat: 12.4208, lon: 75.7382, type: 'flood',      year: 2018, desc: 'Worst flood in Karnataka history. 50,000+ evacuated. NH-275 blocked for weeks.' },
  { name: 'Kodagu Landslide 2018',        lat: 12.35,   lon: 75.65,   type: 'landslide',  year: 2018, desc: 'Multiple landslides in Madikeri. 17 deaths. Hundreds of homes destroyed.' },
  { name: 'Chikmagalur Forest Fire 2019', lat: 13.35,   lon: 75.50,   type: 'fire',       year: 2019, desc: 'Major forest fire near Kudremukh. 500 hectares destroyed.' },
  { name: 'Agumbe Landslide 2019',        lat: 13.50,   lon: 75.09,   type: 'landslide',  year: 2019, desc: 'SH-57 blocked for 3 days. Traffic diverted via Shivamogga.' },
  { name: 'Kolar Tremor 2020',            lat: 13.13,   lon: 78.13,   type: 'earthquake', year: 2020, desc: 'Minor tremor 3.2 magnitude from old mining tunnels. Road cracks reported.' },
  { name: 'Uttara Kannada Flood 2020',    lat: 14.50,   lon: 74.50,   type: 'flood',      year: 2020, desc: 'Kali river flooding blocked NH-66 near Karwar.' },
  { name: 'Sakleshpur Landslide 2021',    lat: 12.94,   lon: 75.78,   type: 'landslide',  year: 2021, desc: 'NH-75 blocked near Shiradi Ghat. 100+ vehicles stranded.' },
  { name: 'Mangalore Flood 2022',         lat: 12.90,   lon: 74.85,   type: 'flood',      year: 2022, desc: 'Netravati river flooding affected low-lying areas.' },
  { name: 'Bandipur Forest Fire 2019',    lat: 11.67,   lon: 76.63,   type: 'fire',       year: 2019, desc: 'Massive fire at Bandipur National Park. NH-766 closed.' },
  { name: 'Talacauvery Landslide 2020',   lat: 12.38,   lon: 75.49,   type: 'landslide',  year: 2020, desc: 'Reactivated slide near Talacauvery temple on Brahmagiri hills.' },
];

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getNearbyServices(
  srcLat: number, srcLon: number,
  dstLat: number, dstLon: number,
  maxKm = 120
): (EmergencyService & { distance_km: number })[] {
  return EMERGENCY_SERVICES
    .map(svc => ({
      ...svc,
      distance_km:
        Math.round(
          Math.min(
            haversine(srcLat, srcLon, svc.lat, svc.lon),
            haversine(dstLat, dstLon, svc.lat, svc.lon)
          ) * 10
        ) / 10,
    }))
    .filter(svc => svc.distance_km <= maxKm)
    .sort((a, b) => a.distance_km - b.distance_km)
    .slice(0, 8);
}

const MONTHLY_TEMP = [22, 24, 27, 30, 31, 27, 25, 25, 26, 27, 25, 22];
const MONTHLY_HUMIDITY = [72, 70, 65, 62, 72, 88, 92, 91, 88, 82, 76, 73];
const MONTHLY_RAINFALL = [10, 5, 15, 35, 120, 450, 620, 540, 360, 160, 50, 20];

export function getWeather(month: number): WeatherInfo {
  const m = Math.max(1, Math.min(12, month)) - 1;
  const isMonsoon = [5, 6, 7, 8, 9].includes(m);
  const isSummer = [2, 3, 4].includes(m);
  return {
    temperature: MONTHLY_TEMP[m],
    humidity: MONTHLY_HUMIDITY[m],
    rainfall: MONTHLY_RAINFALL[m],
    season: isMonsoon ? 'Monsoon ☔' : isSummer ? 'Summer 🌞' : 'Winter/Post ❄️',
  };
}
