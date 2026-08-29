"use client";

/**
 * Sidebar component with route planner controls.
 */
import { getLocationList } from "@/app/lib/data";

const locations = getLocationList();

export default function Sidebar({
  source, setSource,
  destination, setDestination,
  month, setMonth,
  vehicleType, setVehicleType,
  riskTolerance, setRiskTolerance,
  disasterFilter, setDisasterFilter,
  onFindRoute,
  loading,
}) {
  const disasters = ["flood", "landslide", "fire", "earthquake"];
  const disasterIcons = { flood: "🌊", landslide: "⛰️", fire: "🔥", earthquake: "🌍" };

  const toggleDisaster = (d) => {
    if (disasterFilter.includes(d)) {
      if (disasterFilter.length > 1) {
        setDisasterFilter(disasterFilter.filter(x => x !== d));
      }
    } else {
      setDisasterFilter([...disasterFilter, d]);
    }
  };

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  return (
    <aside className="w-full lg:w-80 xl:w-96 flex-shrink-0 glass-strong rounded-2xl p-5 space-y-6 border border-white/5 h-fit lg:sticky lg:top-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold gradient-text flex items-center gap-2">
          🧭 Route Planner
        </h2>
        <p className="text-xs text-[var(--color-text-muted)] mt-1">
          Plan your safest journey through the Western Ghats
        </p>
      </div>

      <hr className="border-white/5" />

      {/* Source / Destination */}
      <div className="space-y-3">
        <label className="block">
          <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider font-medium">
            📍 Source Location
          </span>
          <select
            id="source-select"
            value={source}
            onChange={e => setSource(e.target.value)}
            className="mt-1 w-full bg-[var(--color-surface-2)] text-[var(--color-text-primary)] rounded-xl px-4 py-2.5 border border-white/5 focus:outline-none focus:border-[var(--color-accent)]/40 transition-colors text-sm"
          >
            {locations.map(loc => (
              <option key={loc.key} value={loc.key}>{loc.name}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider font-medium">
            🏁 Destination
          </span>
          <select
            id="destination-select"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            className="mt-1 w-full bg-[var(--color-surface-2)] text-[var(--color-text-primary)] rounded-xl px-4 py-2.5 border border-white/5 focus:outline-none focus:border-[var(--color-accent)]/40 transition-colors text-sm"
          >
            {locations.map(loc => (
              <option key={loc.key} value={loc.key}>{loc.name}</option>
            ))}
          </select>
        </label>
      </div>

      <hr className="border-white/5" />

      {/* Travel Details */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[var(--color-accent)]">📅 Travel Details</h3>

        <label className="block">
          <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider font-medium">
            Month
          </span>
          <select
            id="month-select"
            value={month}
            onChange={e => setMonth(Number(e.target.value))}
            className="mt-1 w-full bg-[var(--color-surface-2)] text-[var(--color-text-primary)] rounded-xl px-4 py-2.5 border border-white/5 focus:outline-none focus:border-[var(--color-accent)]/40 transition-colors text-sm"
          >
            {months.map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider font-medium">
            🚗 Vehicle Type
          </span>
          <select
            id="vehicle-select"
            value={vehicleType}
            onChange={e => setVehicleType(e.target.value)}
            className="mt-1 w-full bg-[var(--color-surface-2)] text-[var(--color-text-primary)] rounded-xl px-4 py-2.5 border border-white/5 focus:outline-none focus:border-[var(--color-accent)]/40 transition-colors text-sm"
          >
            {["Car", "Bike", "Truck", "Walk"].map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>

      <hr className="border-white/5" />

      {/* Risk Settings */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[var(--color-accent)]">⚙️ Risk Settings</h3>

        <div>
          <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider font-medium block mb-2">
            Risk Tolerance
          </span>
          <div className="flex gap-2">
            {["safe", "balanced", "fast"].map(opt => (
              <button
                id={`risk-${opt}`}
                key={opt}
                onClick={() => setRiskTolerance(opt)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  riskTolerance === opt
                    ? "bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30"
                    : "bg-[var(--color-surface-2)] text-[var(--color-text-muted)] border border-white/5 hover:text-[var(--color-text-secondary)]"
                }`}
              >
                {opt === "safe" ? "🛡️ Safe" : opt === "balanced" ? "⚖️ Balanced" : "⚡ Fast"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider font-medium block mb-2">
            🔍 Disaster Filter
          </span>
          <div className="grid grid-cols-2 gap-2">
            {disasters.map(d => (
              <button
                id={`filter-${d}`}
                key={d}
                onClick={() => toggleDisaster(d)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  disasterFilter.includes(d)
                    ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/25"
                    : "bg-[var(--color-surface-2)] text-[var(--color-text-muted)] border border-white/5"
                }`}
              >
                {disasterIcons[d]} {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <hr className="border-white/5" />

      {/* Find Route Button */}
      <button
        id="find-route-btn"
        onClick={onFindRoute}
        disabled={loading || source === destination}
        className="w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-300 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
        style={{
          background: loading
            ? "var(--color-surface-3)"
            : "linear-gradient(135deg, var(--color-accent), var(--color-accent-2))",
          color: loading ? "var(--color-text-muted)" : "#000",
        }}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="loading-ring !w-4 !h-4 !border-2" />
            Computing Routes...
          </span>
        ) : (
          <>
            <span className="relative z-10">🔎 FIND SAFE ROUTE</span>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </>
        )}
      </button>

      {source === destination && (
        <p className="text-xs text-[var(--color-warning)] text-center">
          ⚠️ Source and destination are the same
        </p>
      )}
    </aside>
  );
}
