import { RiskScores, RoadSegment, RouteSegment } from '@/types';

/** Seasonal multipliers - monsoon months dramatically increase flood/landslide risk */
const SEASONAL_MULTIPLIERS: Record<number, Partial<RiskScores>> = {
  1: { flood: 0.3, landslide: 0.3, fire: 1.2, earthquake: 1.0 },
  2: { flood: 0.3, landslide: 0.3, fire: 1.4, earthquake: 1.0 },
  3: { flood: 0.4, landslide: 0.4, fire: 1.5, earthquake: 1.0 },
  4: { flood: 0.5, landslide: 0.5, fire: 1.3, earthquake: 1.0 },
  5: { flood: 0.7, landslide: 0.6, fire: 1.0, earthquake: 1.0 },
  6: { flood: 1.3, landslide: 1.2, fire: 0.4, earthquake: 1.0 },
  7: { flood: 1.6, landslide: 1.5, fire: 0.2, earthquake: 1.0 },
  8: { flood: 1.5, landslide: 1.4, fire: 0.3, earthquake: 1.0 },
  9: { flood: 1.4, landslide: 1.3, fire: 0.5, earthquake: 1.0 },
  10: { flood: 1.1, landslide: 1.0, fire: 0.7, earthquake: 1.0 },
  11: { flood: 0.7, landslide: 0.6, fire: 0.9, earthquake: 1.0 },
  12: { flood: 0.4, landslide: 0.4, fire: 1.1, earthquake: 1.0 },
};

/** Vehicle weight affects road stress and risk */
const VEHICLE_MULTIPLIERS: Record<string, number> = {
  car: 1.0,
  truck: 1.3,
  bus: 1.2,
  'two-wheeler': 1.1,
  emergency: 0.8,
};

/** Night driving adds risk */
function getTimeMultiplier(hour: number): number {
  if (hour >= 6 && hour < 18) return 1.0;
  if (hour >= 18 && hour < 22) return 1.15;
  return 1.3;
}

/** Ghat roads get extra risk multiplier */
function getRoadTypeMultiplier(roadType: string): Partial<RiskScores> {
  switch (roadType) {
    case 'ghat': return { flood: 1.3, landslide: 1.5, fire: 0.8, earthquake: 1.2 };
    case 'coastal': return { flood: 1.4, landslide: 0.5, fire: 0.6, earthquake: 0.8 };
    case 'highway': return { flood: 0.8, landslide: 0.7, fire: 1.0, earthquake: 1.0 };
    default: return { flood: 1.0, landslide: 1.0, fire: 1.0, earthquake: 1.0 };
  }
}

export function calculateSegmentRisk(
  road: RoadSegment,
  month: number,
  hour: number,
  vehicleType: string,
  disasterFilter: string[]
): { adjustedRisk: RiskScores; compositeRisk: number } {
  const season = SEASONAL_MULTIPLIERS[month] || SEASONAL_MULTIPLIERS[6];
  const vehicleMult = VEHICLE_MULTIPLIERS[vehicleType] || 1.0;
  const timeMult = getTimeMultiplier(hour);
  const roadMult = getRoadTypeMultiplier(road.roadType);

  const adjustedRisk: RiskScores = {
    flood: Math.min(10, road.baseRisk.flood * (season.flood || 1) * (roadMult.flood || 1) * vehicleMult * timeMult),
    landslide: Math.min(10, road.baseRisk.landslide * (season.landslide || 1) * (roadMult.landslide || 1) * vehicleMult * timeMult),
    fire: Math.min(10, road.baseRisk.fire * (season.fire || 1) * (roadMult.fire || 1) * vehicleMult * timeMult),
    earthquake: Math.min(10, road.baseRisk.earthquake * (season.earthquake || 1) * (roadMult.earthquake || 1) * vehicleMult * timeMult),
  };

  // Composite: weighted average of selected disaster types
  const weights: Record<string, number> = { flood: 0.35, landslide: 0.30, fire: 0.20, earthquake: 0.15 };
  let totalWeight = 0;
  let composite = 0;

  for (const type of disasterFilter) {
    const key = type as keyof RiskScores;
    if (adjustedRisk[key] !== undefined) {
      composite += adjustedRisk[key] * (weights[key] || 0.25);
      totalWeight += weights[key] || 0.25;
    }
  }

  composite = totalWeight > 0 ? composite / totalWeight : 0;

  return {
    adjustedRisk: {
      flood: Math.round(adjustedRisk.flood * 10) / 10,
      landslide: Math.round(adjustedRisk.landslide * 10) / 10,
      fire: Math.round(adjustedRisk.fire * 10) / 10,
      earthquake: Math.round(adjustedRisk.earthquake * 10) / 10,
    },
    compositeRisk: Math.round(composite * 10) / 10,
  };
}

export function createRouteSegment(
  road: RoadSegment,
  direction: 'forward' | 'reverse',
  month: number,
  hour: number,
  vehicleType: string,
  disasterFilter: string[]
): RouteSegment {
  const { adjustedRisk, compositeRisk } = calculateSegmentRisk(road, month, hour, vehicleType, disasterFilter);
  return { road, direction, adjustedRisk, compositeRisk };
}
