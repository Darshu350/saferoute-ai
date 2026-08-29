/**
 * Risk Engine - JavaScript port of risk_engine/scorer.py
 * Calculates disaster risk scores for any (lat, lon) coordinate.
 * Uses heuristic models (no ML pkl files) for instant computation.
 */

import {
  KARNATAKA_DISTRICTS,
  FLOOD_DISTRICTS,
  LANDSLIDE_DISTRICTS,
  FIRE_DISTRICTS,
  EARTHQUAKE_DISTRICTS,
} from "./data";

// Seeded pseudo-random for consistency
function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class RiskEngine {
  constructor() {
    this._rng = seededRandom(42);
  }

  /**
   * Get combined disaster risk 0-10 for a coordinate.
   */
  getCombinedRisk(lat, lon, month = null, disasterFilter = null) {
    if (!month) month = new Date().getMonth() + 1;
    if (!disasterFilter) disasterFilter = ["flood", "landslide", "fire", "earthquake"];

    const scores = {};
    if (disasterFilter.includes("flood"))      scores.flood      = this._floodScore(lat, lon, month);
    if (disasterFilter.includes("landslide"))   scores.landslide  = this._landslideScore(lat, lon, month);
    if (disasterFilter.includes("fire"))        scores.fire       = this._fireScore(lat, lon, month);
    if (disasterFilter.includes("earthquake"))  scores.earthquake = this._earthquakeScore(lat, lon);

    const weights = this._getDistrictWeights(lat, lon);
    let weightedSum = 0, totalWeight = 0;
    for (const [disaster, prob] of Object.entries(scores)) {
      const w = weights[disaster] || 0.5;
      weightedSum += prob * w;
      totalWeight += w;
    }

    const combinedProb = totalWeight > 0 ? weightedSum / totalWeight : 0;
    let combinedScore = Math.round(combinedProb * 100) / 10;
    combinedScore = Math.max(0, Math.min(10, combinedScore));

    let riskLevel, riskLabel;
    if (combinedScore <= 3)      { riskLevel = "GREEN";  riskLabel = "Safe"; }
    else if (combinedScore <= 6) { riskLevel = "YELLOW"; riskLabel = "Caution"; }
    else                         { riskLevel = "RED";    riskLabel = "Dangerous"; }

    return {
      latitude: lat,
      longitude: lon,
      flood_risk:      Math.round((scores.flood || 0) * 100) / 10,
      landslide_risk:  Math.round((scores.landslide || 0) * 100) / 10,
      fire_risk:       Math.round((scores.fire || 0) * 100) / 10,
      earthquake_risk: Math.round((scores.earthquake || 0) * 100) / 10,
      combined_score:  combinedScore,
      risk_level:      riskLevel,
      risk_label:      riskLabel,
    };
  }

  // ── Heuristic estimators (matches Python heuristic fallbacks) ──────
  _floodScore(lat, lon, month) {
    const monsoonFactor = [6, 7, 8, 9, 10].includes(month) ? 0.7 : 0.1;
    if (lon >= 74.0 && lon <= 76.0 && lat >= 12.0 && lat <= 15.0) {
      return Math.min(monsoonFactor + 0.2, 1.0);
    }
    return monsoonFactor * 0.5;
  }

  _landslideScore(lat, lon, month) {
    let base = (lon >= 75.0 && lon <= 76.5 && lat >= 12.0 && lat <= 14.0) ? 0.5 : 0.1;
    if ([7, 8, 9].includes(month)) return Math.min(base + 0.3, 1.0);
    return base;
  }

  _fireScore(lat, lon, month) {
    if ([2, 3, 4, 5].includes(month)) {
      if (lon >= 75.0 && lon <= 76.5 && lat >= 12.0 && lat <= 14.5) return 0.6;
      return 0.3;
    }
    return 0.05;
  }

  _earthquakeScore(lat, lon) {
    if (lon >= 77.5 && lon <= 78.5 && lat >= 12.8 && lat <= 13.5) return 0.4;
    return 0.05;
  }

  _getDistrictWeights(lat, lon) {
    let district = "Unknown";
    for (const [name, bounds] of Object.entries(KARNATAKA_DISTRICTS)) {
      if (lat >= bounds.lat[0] && lat <= bounds.lat[1] &&
          lon >= bounds.lon[0] && lon <= bounds.lon[1]) {
        district = name;
        break;
      }
    }
    return {
      flood:      FLOOD_DISTRICTS.includes(district) ? 0.3 : 0.05,
      landslide:  LANDSLIDE_DISTRICTS.includes(district) ? 0.3 : 0.05,
      fire:       FIRE_DISTRICTS.includes(district) ? 0.3 : 0.05,
      earthquake: EARTHQUAKE_DISTRICTS.includes(district) ? 0.3 : 0.05,
    };
  }

  // Weather estimators
  estimateTemperature(month) {
    const m = { 1:22,2:25,3:28,4:32,5:34,6:28,7:25,8:24,9:25,10:26,11:24,12:22 };
    return m[month] || 26;
  }

  estimateHumidity(month) {
    const m = {1:45,2:40,3:38,4:45,5:55,6:80,7:88,8:90,9:85,10:75,11:60,12:50};
    return m[month] || 60;
  }

  estimateRainfall(lat, lon, month) {
    const base = {1:5,2:8,3:15,4:40,5:80,6:250,7:350,8:300,9:200,10:150,11:50,12:15}[month] || 50;
    return (lon >= 74.0 && lon <= 76.0) ? base * 1.5 : base;
  }
}
