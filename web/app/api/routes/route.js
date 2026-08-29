/**
 * API Route: POST /api/routes
 * Computes safe routes between two locations.
 */

import { NextResponse } from "next/server";
import { findRoutes, geocodeLocation } from "@/app/lib/router";
import { RiskEngine } from "@/app/lib/risk-engine";
import { EMERGENCY_SERVICES } from "@/app/lib/data";
import { haversine } from "@/app/lib/router";

export async function POST(request) {
  try {
    const body = await request.json();
    const { source, destination, month, disasterFilter, riskTolerance } = body;

    const srcCoords = geocodeLocation(source);
    const dstCoords = geocodeLocation(destination);

    if (!srcCoords || !dstCoords) {
      return NextResponse.json({ error: "Invalid location" }, { status: 400 });
    }

    const routes = findRoutes(srcCoords, dstCoords, month, disasterFilter, riskTolerance);

    // Get weather info
    const riskEngine = new RiskEngine();
    const weather = {
      temperature: riskEngine.estimateTemperature(month),
      humidity: riskEngine.estimateHumidity(month),
      rainfall: Math.round(riskEngine.estimateRainfall(srcCoords[0], srcCoords[1], month)),
      season: [6,7,8,9,10].includes(month) ? "Monsoon ☔" : ([3,4,5].includes(month) ? "Summer 🌞" : "Winter ❄️"),
    };

    // Nearby emergency services
    const nearby = EMERGENCY_SERVICES
      .map(svc => ({
        ...svc,
        distance_km: Math.round(Math.min(
          haversine(srcCoords[0], srcCoords[1], svc.lat, svc.lon),
          haversine(dstCoords[0], dstCoords[1], svc.lat, svc.lon),
        ) * 10) / 10,
      }))
      .filter(svc => svc.distance_km < 80)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 6);

    return NextResponse.json({
      routes,
      weather,
      emergencyServices: nearby,
      source: { name: source, coords: srcCoords },
      destination: { name: destination, coords: dstCoords },
    });
  } catch (err) {
    console.error("Route API Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
