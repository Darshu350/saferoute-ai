"use client";

/**
 * Route card component showing route stats with animated metrics.
 */
export default function RouteCard({ route, index, onStartNavigation }) {
  const riskClass =
    route.avg_risk_score <= 3 ? "risk-green" :
    route.avg_risk_score <= 6 ? "risk-yellow" : "risk-red";

  const riskColor =
    route.avg_risk_score <= 3 ? "#2ecc71" :
    route.avg_risk_score <= 6 ? "#f39c12" : "#e74c3c";

  const recommendation =
    route.avg_risk_score <= 3 ? "✅ Recommended" :
    route.avg_risk_score <= 6 ? "⚠️ Use Caution" : "❌ Avoid";

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
      style={{
        borderColor: `${route.color}30`,
        background: `linear-gradient(145deg, rgba(13,17,23,0.9), rgba(22,27,34,0.9))`,
      }}
    >
      {/* Top color bar */}
      <div
        className="h-1 w-full"
        style={{ background: `linear-gradient(90deg, ${route.color}, ${route.color}80)` }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
              style={{ background: `${route.color}20`, color: route.color }}
            >
              {index + 1}
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: route.color }}>
                {route.type}
              </h3>
              <p className="text-xs text-[var(--color-text-muted)]">{recommendation}</p>
            </div>
          </div>
          <span className={`risk-badge ${riskClass}`}>
            {route.avg_risk_score}/10
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatItem icon="📏" label="Distance" value={`${route.total_distance_km} km`} />
          <StatItem icon="⏱️" label="Est. Time" value={`${route.estimated_time_hours} hrs`} />
          <StatItem icon="⚠️" label="Avg Risk" value={`${route.avg_risk_score}/10`} color={riskColor} />
          <StatItem icon="🔴" label="Max Risk" value={`${route.max_risk_score}/10`} color={riskColor} />
          <StatItem icon="📊" label="Segments" value={route.num_segments} />
          <StatItem icon="🚨" label="Warnings" value={route.risk_segments?.length || 0} />
        </div>
        
        {/* Navigation Button */}
        {onStartNavigation && (
          <button
            onClick={() => onStartNavigation(route)}
            className="w-full mt-5 py-2.5 rounded-xl font-bold text-sm bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            style={{ color: route.color }}
          >
            🧭 Start Navigation
          </button>
        )}
      </div>

      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${route.color}10 0%, transparent 60%)`,
        }}
      />
    </div>
  );
}

function StatItem({ icon, label, value, color }) {
  return (
    <div className="flex items-center gap-2 bg-white/[0.02] rounded-lg px-3 py-2">
      <span className="text-sm">{icon}</span>
      <div>
        <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">{label}</p>
        <p className="text-sm font-semibold" style={{ color: color || "var(--color-text-primary)" }}>
          {value}
        </p>
      </div>
    </div>
  );
}
