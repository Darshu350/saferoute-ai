"use client";

import { useState, useCallback, useMemo, Suspense, lazy } from "react";
import Sidebar from "./components/Sidebar";
import RouteCard from "./components/RouteCard";
import { EMERGENCY_SERVICES, HISTORICAL_EVENTS } from "./lib/data";
import { RiskEngine } from "./lib/risk-engine";

// Lazy-load the heavy map component
const DisasterMap = lazy(() => import("./components/DisasterMap"));

export default function Home() {
  // ── State ──────────────────────────────────────────────────────────
  const [source, setSource] = useState("chikkamagaluru");
  const [destination, setDestination] = useState("mangalore");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [vehicleType, setVehicleType] = useState("Car");
  const [riskTolerance, setRiskTolerance] = useState("balanced");
  const [disasterFilter, setDisasterFilter] = useState(["flood", "landslide", "fire", "earthquake"]);
  const [loading, setLoading] = useState(false);
  const [routeData, setRouteData] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [navigatingRoute, setNavigatingRoute] = useState(null);

  // ── Risk zones for default view ────────────────────────────────────
  const riskZones = useMemo(() => {
    const engine = new RiskEngine();
    const zones = [];
    for (let lat = 12.0; lat <= 15.5; lat += 0.3) {
      for (let lon = 74.0; lon <= 78.5; lon += 0.3) {
        const risk = engine.getCombinedRisk(lat, lon, month, disasterFilter);
        if (risk.combined_score >= 2) zones.push(risk);
      }
    }
    return zones;
  }, [month, disasterFilter]);

  // ── Find routes ────────────────────────────────────────────────────
  const handleFindRoute = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, destination, month, disasterFilter, riskTolerance }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setRouteData(data);
      setActiveTab("routes");
      setNavigatingRoute(null);
    } catch (err) {
      console.error(err);
      alert("Error finding routes: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [source, destination, month, disasterFilter, riskTolerance]);

  // ── Derived data ───────────────────────────────────────────────────
  const highRiskSegments = routeData?.routes?.flatMap(r => r.risk_segments || []).filter(s => s.risk_score > 6) || [];
  const isMonsoon = [6, 7, 8, 9, 10].includes(month);

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── HEADER ─────────────────────────────────────────────────── */}
      <header className="gradient-bg-animated px-6 py-5 border-b border-white/5">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold gradient-text leading-tight">
              🛡️ DisasterRoute Navigator
            </h1>
            <p className="text-xs md:text-sm text-[var(--color-text-secondary)] mt-1">
              Multi-Disaster Safe Route Navigation — Karnataka Western Ghats
            </p>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[var(--color-safe)]/15 text-[var(--color-safe)] px-3 py-1.5 rounded-full text-xs font-semibold">
              <span className="w-2 h-2 bg-[var(--color-safe)] rounded-full pulse-dot" />
              System Online
            </div>
            <div className="glass rounded-full px-3 py-1.5 text-xs text-[var(--color-text-secondary)]">
              {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTENT ───────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 md:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <Sidebar
            source={source} setSource={setSource}
            destination={destination} setDestination={setDestination}
            month={month} setMonth={setMonth}
            vehicleType={vehicleType} setVehicleType={setVehicleType}
            riskTolerance={riskTolerance} setRiskTolerance={setRiskTolerance}
            disasterFilter={disasterFilter} setDisasterFilter={setDisasterFilter}
            onFindRoute={handleFindRoute}
            loading={loading}
          />

          {/* Right panel */}
          <div className="flex-1 space-y-6 min-w-0">
            {/* ── ALERT BANNER ───────────────────────────────────── */}
            {highRiskSegments.length > 0 && (
              <div className="flex items-center gap-3 bg-gradient-to-r from-[#e74c3c]/10 to-[#f39c12]/5 border border-[#e74c3c]/20 rounded-xl px-5 py-3 animate-pulse">
                <span className="text-2xl">🚨</span>
                <div className="text-sm text-[#f5c6cb]">
                  <b>LIVE ALERT:</b>{" "}
                  {highRiskSegments.slice(0, 3).map((seg, i) => {
                    const warnings = [];
                    if (seg.landslide_risk > 5) warnings.push(`⛰️ Landslide near ${seg.from}`);
                    if (seg.flood_risk > 5) warnings.push(`🌊 Flood near ${seg.from}`);
                    if (seg.fire_risk > 5) warnings.push(`🔥 Fire near ${seg.from}`);
                    if (seg.earthquake_risk > 5) warnings.push(`🌍 Quake near ${seg.from}`);
                    return warnings.join(", ");
                  }).filter(Boolean).join(" | ")}
                  {" — Consider alternate route!"}
                </div>
              </div>
            )}

            {/* ── TABS ───────────────────────────────────────────── */}
            <div className="flex gap-1 bg-[var(--color-surface)] rounded-xl p-1 border border-white/5">
              {[
                { id: "overview", label: "🗺️ Overview" },
                { id: "routes", label: "🛣️ Routes", disabled: !routeData },
                { id: "details", label: "📊 Details", disabled: !routeData },
              ].map(tab => (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => !tab.disabled && setActiveTab(tab.id)}
                  disabled={tab.disabled}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                      : tab.disabled
                        ? "text-[var(--color-text-muted)]/40 cursor-not-allowed"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── TAB: OVERVIEW ──────────────────────────────────── */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* Stats cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <MetricCard
                    title="Flood Zones"
                    value="6"
                    subtitle="Districts monitored"
                    color="#3498db"
                    icon="🌊"
                  />
                  <MetricCard
                    title="Landslide Zones"
                    value="5"
                    subtitle="Districts monitored"
                    color="#e67e22"
                    icon="⛰️"
                  />
                  <MetricCard
                    title="Fire Zones"
                    value="5"
                    subtitle="Districts monitored"
                    color="#e74c3c"
                    icon="🔥"
                  />
                  <MetricCard
                    title="Earthquake Zones"
                    value="2"
                    subtitle="Districts monitored"
                    color="#9b59b6"
                    icon="🌍"
                  />
                </div>

                {/* Map */}
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-3">
                    Karnataka Western Ghats — Disaster Risk Overview
                  </h2>
                  <Suspense fallback={<MapSkeleton />}>
                    <DisasterMap riskZones={riskZones} />
                  </Suspense>
                </div>

                {/* How it works */}
                <div className="glass rounded-2xl p-6 border border-white/5">
                  <h3 className="text-lg font-bold gradient-text mb-4">📋 How It Works</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {[
                      { step: "1", icon: "📍", title: "Select", desc: "Source & destination in Western Ghats" },
                      { step: "2", icon: "📅", title: "Choose", desc: "Travel date, vehicle & risk tolerance" },
                      { step: "3", icon: "🔎", title: "Search", desc: "Click Find Safe Route" },
                      { step: "4", icon: "📊", title: "Compare", desc: "3 routes by distance, time & risk" },
                      { step: "5", icon: "🗺️", title: "Navigate", desc: "View detailed risk breakdown" },
                    ].map((s) => (
                      <div key={s.step} className="text-center group">
                        <div className="w-12 h-12 mx-auto rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center text-2xl mb-2 group-hover:scale-110 transition-transform">
                          {s.icon}
                        </div>
                        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{s.title}</p>
                        <p className="text-xs text-[var(--color-text-muted)] mt-1">{s.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Disasters table */}
                <div className="glass rounded-2xl p-6 border border-white/5 overflow-x-auto">
                  <h3 className="text-lg font-bold gradient-text mb-4">🎯 Disasters Covered</h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
                        <th className="pb-3 pr-4">Disaster</th>
                        <th className="pb-3 pr-4">Model</th>
                        <th className="pb-3">Districts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr><td className="py-3 pr-4">🌊 Flood</td><td className="pr-4 text-[var(--color-text-secondary)]">LSTM / GradientBoosting</td><td className="text-[var(--color-text-secondary)]">Kodagu, DK, UK, Shivamogga, Hassan, Udupi</td></tr>
                      <tr><td className="py-3 pr-4">⛰️ Landslide</td><td className="pr-4 text-[var(--color-text-secondary)]">Random Forest</td><td className="text-[var(--color-text-secondary)]">Chikkamagaluru, Kodagu, Hassan, Shivamogga, UK</td></tr>
                      <tr><td className="py-3 pr-4">🔥 Forest Fire</td><td className="pr-4 text-[var(--color-text-secondary)]">LightGBM + MobileNetV2</td><td className="text-[var(--color-text-secondary)]">Chikkamagaluru, Kodagu, Hassan, UK, Shivamogga</td></tr>
                      <tr><td className="py-3 pr-4">🌍 Earthquake</td><td className="pr-4 text-[var(--color-text-secondary)]">XGBoost</td><td className="text-[var(--color-text-secondary)]">Kolar, Bangalore Rural</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ── TAB: ROUTES ────────────────────────────────────── */}
            {activeTab === "routes" && routeData && (
              <div className="space-y-6">
                {/* Route cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {routeData.routes.map((route, i) => (
                    <RouteCard key={route.type} route={route} index={i} onStartNavigation={setNavigatingRoute} />
                  ))}
                </div>

                {/* Map */}
                <div className="relative">
                  <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-3">
                    🗺️ Route Map
                  </h2>
                  
                  {/* Navigation Banner */}
                  {navigatingRoute && (
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 z-[2000] bg-[var(--color-surface-2)]/90 backdrop-blur-md border border-[var(--color-accent)]/30 rounded-full px-6 py-2 shadow-2xl flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-[var(--color-accent)] rounded-full pulse-dot" />
                        <span className="text-sm font-bold gradient-text">Navigating {navigatingRoute.type} Route</span>
                      </div>
                      <button 
                        onClick={() => setNavigatingRoute(null)}
                        className="text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1 rounded-full transition-colors font-semibold"
                      >
                        Exit
                      </button>
                    </div>
                  )}

                  <Suspense fallback={<MapSkeleton />}>
                    <DisasterMap
                      routes={navigatingRoute ? [navigatingRoute] : routeData.routes}
                      sourceCoords={routeData.source?.coords}
                      destCoords={routeData.destination?.coords}
                      riskZones={riskZones}
                      navigatingRoute={navigatingRoute}
                    />
                  </Suspense>
                </div>

                {/* Weather */}
                {routeData.weather && (
                  <div>
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-3">🌤️ Weather Conditions</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <MetricCard title="Temperature" value={`${routeData.weather.temperature}°C`} icon="🌡️" color="#e74c3c" />
                      <MetricCard title="Humidity" value={`${routeData.weather.humidity}%`} icon="💧" color="#3498db" />
                      <MetricCard title="Rainfall" value={`${routeData.weather.rainfall} mm`} icon="🌧️" color="#2ecc71" />
                      <MetricCard title="Season" value={routeData.weather.season} icon="🌀" color="#9b59b6" />
                    </div>
                  </div>
                )}

                {/* Emergency Services */}
                {routeData.emergencyServices?.length > 0 && (
                  <div className="glass rounded-2xl p-5 border border-white/5">
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-3">🏥 Nearby Emergency Services</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
                            <th className="pb-3 pr-4">Name</th>
                            <th className="pb-3 pr-4">Type</th>
                            <th className="pb-3 pr-4">Phone</th>
                            <th className="pb-3">Distance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {routeData.emergencyServices.map((svc, i) => (
                            <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-2.5 pr-4 font-medium">{svc.name}</td>
                              <td className="pr-4 text-[var(--color-text-secondary)] capitalize">{svc.type.replace("_", " ")}</td>
                              <td className="pr-4">
                                <a href={`tel:${svc.phone}`} className="text-[var(--color-accent)] hover:underline">
                                  {svc.phone}
                                </a>
                              </td>
                              <td className="text-[var(--color-text-secondary)]">{svc.distance_km} km</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── TAB: DETAILS ───────────────────────────────────── */}
            {activeTab === "details" && routeData && (
              <div className="space-y-6">
                {/* Comparison table */}
                <div className="glass rounded-2xl p-5 border border-white/5">
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-3">📊 Route Comparison</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-[var(--color-text-muted)] text-xs uppercase tracking-wider">
                          <th className="pb-3 pr-4">Route</th>
                          <th className="pb-3 pr-4">Distance</th>
                          <th className="pb-3 pr-4">Time</th>
                          <th className="pb-3 pr-4">Avg Risk</th>
                          <th className="pb-3 pr-4">Max Risk</th>
                          <th className="pb-3 pr-4">Warnings</th>
                          <th className="pb-3">Recommendation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {routeData.routes.map(r => {
                          const rec = r.avg_risk_score <= 3 ? "✅ Recommended" : r.avg_risk_score <= 6 ? "⚠️ Caution" : "❌ Avoid";
                          const riskClass = r.avg_risk_score <= 3 ? "risk-green" : r.avg_risk_score <= 6 ? "risk-yellow" : "risk-red";
                          return (
                            <tr key={r.type} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-2.5 pr-4 font-bold" style={{ color: r.color }}>{r.type}</td>
                              <td className="pr-4">{r.total_distance_km} km</td>
                              <td className="pr-4">{r.estimated_time_hours} hrs</td>
                              <td className="pr-4"><span className={`risk-badge ${riskClass}`}>{r.avg_risk_score}/10</span></td>
                              <td className="pr-4">{r.max_risk_score}/10</td>
                              <td className="pr-4">{r.risk_segments?.length || 0}</td>
                              <td>{rec}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Danger zones */}
                {highRiskSegments.length > 0 && (
                  <div className="glass rounded-2xl p-5 border border-white/5">
                    <h3 className="text-lg font-bold text-[var(--color-danger)] mb-4">⚠️ Danger Zone Details</h3>
                    <div className="space-y-3">
                      {highRiskSegments.slice(0, 5).map((seg, i) => (
                        <DangerZoneCard key={i} segment={seg} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Historical events */}
                <div className="glass rounded-2xl p-5 border border-white/5">
                  <h3 className="text-lg font-bold text-[var(--color-text-primary)] mb-4">📜 Historical Disasters in Region</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {HISTORICAL_EVENTS.map((event, i) => (
                      <div
                        key={i}
                        className="bg-white/[0.02] rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-sm">{event.name}</span>
                          <span className="text-xs text-[var(--color-text-muted)]">{event.year}</span>
                        </div>
                        <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{event.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── FOOTER ─────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 px-6 py-4 text-center text-xs text-[var(--color-text-muted)]">
        <p>DisasterRoute Navigator — Karnataka Western Ghats Safe Navigation System</p>
        <p className="mt-1">Built with Next.js, Tailwind CSS & Leaflet • Risk-weighted A* routing</p>
      </footer>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────

function MetricCard({ title, value, subtitle, color, icon }) {
  return (
    <div className="glass rounded-xl p-4 text-center group hover:scale-[1.03] transition-transform duration-200 border border-white/5">
      <div className="text-2xl mb-1">{icon}</div>
      <h4 className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-widest">{title}</h4>
      <p className="text-2xl font-extrabold mt-1" style={{ color }}>{value}</p>
      {subtitle && <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">{subtitle}</p>}
    </div>
  );
}

function DangerZoneCard({ segment }) {
  return (
    <div className="bg-[#e74c3c]/5 border border-[#e74c3c]/15 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="font-bold text-[#e74c3c] text-sm">
          🔴 Risk {segment.risk_score}/10 — Near {segment.from}
        </span>
        <span className={`risk-badge ${segment.risk_score > 6 ? "risk-red" : "risk-yellow"}`}>
          {segment.risk_level}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <MiniMetric icon="🌊" label="Flood" value={segment.flood_risk} />
        <MiniMetric icon="⛰️" label="Landslide" value={segment.landslide_risk} />
        <MiniMetric icon="🔥" label="Fire" value={segment.fire_risk} />
        <MiniMetric icon="🌍" label="Earthquake" value={segment.earthquake_risk} />
      </div>
    </div>
  );
}

function MiniMetric({ icon, label, value }) {
  const color = value <= 3 ? "#2ecc71" : value <= 6 ? "#f39c12" : "#e74c3c";
  return (
    <div className="text-center bg-white/[0.03] rounded-lg py-2">
      <span className="text-lg">{icon}</span>
      <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">{label}</p>
      <p className="text-sm font-bold" style={{ color }}>{value}/10</p>
    </div>
  );
}

function MapSkeleton() {
  return (
    <div className="w-full h-[520px] rounded-2xl shimmer flex items-center justify-center">
      <div className="text-center">
        <div className="loading-ring mx-auto mb-3" />
        <p className="text-sm text-[var(--color-text-muted)]">Loading map...</p>
      </div>
    </div>
  );
}
