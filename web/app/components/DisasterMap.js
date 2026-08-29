"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Leaflet Map component - rendered client-side only.
 * Shows routes, risk zones, emergency services, and historical events.
 */
export default function DisasterMap({
  routes = [],
  sourceCoords = null,
  destCoords = null,
  showEmergency = true,
  showHistory = true,
  riskZones = [],
  navigatingRoute = null,
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layersRef = useRef([]);
  const navMarkerRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let L;
    async function initMap() {
      L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      // Fix Leaflet default icon paths
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (mapInstance.current) {
        mapInstance.current.remove();
      }

      const centerLat = sourceCoords && destCoords
        ? (sourceCoords[0] + destCoords[0]) / 2
        : 13.2;
      const centerLon = sourceCoords && destCoords
        ? (sourceCoords[1] + destCoords[1]) / 2
        : 75.5;

      const map = L.map(mapRef.current, {
        center: [centerLat, centerLon],
        zoom: sourceCoords ? 9 : 8,
        zoomControl: true,
        attributionControl: false,
      });

      // Dark tile layer
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);

      mapInstance.current = map;
      setReady(true);
    }

    initMap();

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Update layers when data changes
  useEffect(() => {
    if (!mapInstance.current || !ready) return;

    let L;
    async function updateLayers() {
      L = (await import("leaflet")).default;
      const map = mapInstance.current;

      // Clear previous layers
      layersRef.current.forEach(layer => map.removeLayer(layer));
      layersRef.current = [];

      // Risk zones
      if (riskZones.length > 0) {
        riskZones.forEach(zone => {
          let color, opacity;
          if (zone.combined_score <= 3) { color = "#2ecc71"; opacity = 0.2; }
          else if (zone.combined_score <= 6) { color = "#f39c12"; opacity = 0.3; }
          else { color = "#e74c3c"; opacity = 0.4; }

          const circle = L.circleMarker([zone.latitude, zone.longitude], {
            radius: 6,
            color: color,
            fillColor: color,
            fillOpacity: opacity,
            weight: 0,
          }).bindPopup(`
            <div style="font-family:Inter,sans-serif;font-size:13px;color:#e6edf3;min-width:160px;">
              <b style="color:${color};font-size:15px;">Risk: ${zone.combined_score}/10</b><br/>
              <span style="color:#8b949e;">${zone.risk_label}</span>
              <hr style="border-color:rgba(255,255,255,0.1);margin:6px 0;"/>
              🌊 Flood: ${zone.flood_risk}/10<br/>
              ⛰️ Landslide: ${zone.landslide_risk}/10<br/>
              🔥 Fire: ${zone.fire_risk}/10<br/>
              🌍 Earthquake: ${zone.earthquake_risk}/10
            </div>
          `).addTo(map);
          layersRef.current.push(circle);
        });
      }

      // Routes
      routes.forEach(route => {
        if (!route.coordinates || route.coordinates.length === 0) return;

        // Route line (glow effect - background)
        const glowLine = L.polyline(route.coordinates, {
          color: route.color,
          weight: 10,
          opacity: 0.2,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
        layersRef.current.push(glowLine);

        // Route line (main)
        const line = L.polyline(route.coordinates, {
          color: route.color,
          weight: 4,
          opacity: 0.9,
          lineCap: "round",
          lineJoin: "round",
        }).bindPopup(`
          <div style="font-family:Inter,sans-serif;font-size:13px;color:#e6edf3;min-width:180px;">
            <h4 style="margin:0 0 6px;color:${route.color};font-size:15px;">${route.type} Route</h4>
            <table style="width:100%;font-size:12px;">
              <tr><td style="color:#8b949e;">📏 Distance</td><td><b>${route.total_distance_km} km</b></td></tr>
              <tr><td style="color:#8b949e;">⏱️ Time</td><td><b>${route.estimated_time_hours} hrs</b></td></tr>
              <tr><td style="color:#8b949e;">⚠️ Avg Risk</td><td><b>${route.avg_risk_score}/10</b></td></tr>
              <tr><td style="color:#8b949e;">🔴 Max Risk</td><td><b>${route.max_risk_score}/10</b></td></tr>
            </table>
          </div>
        `).addTo(map);
        layersRef.current.push(line);

        // Risk warning markers
        route.risk_segments?.forEach(seg => {
          if (seg.risk_score > 5) {
            const warningIcon = L.divIcon({
              html: `<div style="background:rgba(231,76,60,0.9);width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid #c0392b;box-shadow:0 0 12px rgba(231,76,60,0.5);">⚠️</div>`,
              className: "",
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            });
            const marker = L.marker([seg.lat, seg.lon], { icon: warningIcon })
              .bindPopup(`
                <div style="font-family:Inter,sans-serif;font-size:13px;color:#e6edf3;min-width:160px;">
                  <h4 style="color:#e74c3c;margin:0 0 6px;">⚠️ DANGER ZONE</h4>
                  <b>Risk Score: ${seg.risk_score}/10</b>
                  <hr style="border-color:rgba(255,255,255,0.1);margin:6px 0;"/>
                  🌊 Flood: ${seg.flood_risk}/10<br/>
                  ⛰️ Landslide: ${seg.landslide_risk}/10<br/>
                  🔥 Fire: ${seg.fire_risk}/10<br/>
                  🌍 Earthquake: ${seg.earthquake_risk}/10
                </div>
              `).addTo(map);
            layersRef.current.push(marker);
          }
        });
      });

      // Source marker
      if (sourceCoords) {
        const srcIcon = L.divIcon({
          html: `<div style="background:linear-gradient(135deg,#2ecc71,#27ae60);width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;border:3px solid #fff;box-shadow:0 0 20px rgba(46,204,113,0.5);">📍</div>`,
          className: "",
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        const srcMarker = L.marker(sourceCoords, { icon: srcIcon })
          .bindPopup(`<b style="color:#2ecc71;font-family:Inter,sans-serif;">📍 START</b>`)
          .addTo(map);
        layersRef.current.push(srcMarker);
      }

      // Destination marker
      if (destCoords) {
        const dstIcon = L.divIcon({
          html: `<div style="background:linear-gradient(135deg,#e74c3c,#c0392b);width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;border:3px solid #fff;box-shadow:0 0 20px rgba(231,76,60,0.5);">🏁</div>`,
          className: "",
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });
        const dstMarker = L.marker(destCoords, { icon: dstIcon })
          .bindPopup(`<b style="color:#e74c3c;font-family:Inter,sans-serif;">🏁 DESTINATION</b>`)
          .addTo(map);
        layersRef.current.push(dstMarker);
      }

      // Fit bounds
      if (routes.length > 0 && !navigatingRoute) {
        const allCoords = routes.flatMap(r => r.coordinates || []);
        if (allCoords.length > 0) {
          map.fitBounds(allCoords, { padding: [40, 40] });
        }
      }
    }

    updateLayers();
  }, [routes, sourceCoords, destCoords, riskZones, ready, showEmergency, showHistory, navigatingRoute]);

  // Handle navigation animation
  useEffect(() => {
    if (!mapInstance.current || !ready) return;

    const map = mapInstance.current;
    
    // If we stop navigating, clean up marker
    if (!navigatingRoute) {
      if (navMarkerRef.current) {
        map.removeLayer(navMarkerRef.current);
        navMarkerRef.current = null;
      }
      return;
    }

    let interval;
    import("leaflet").then(L => {
      L = L.default;
      const coords = navigatingRoute.coordinates;
      if (!coords || coords.length === 0) return;

      const carIcon = L.divIcon({
        html: `<div style="background:linear-gradient(135deg,#3498db,#2980b9);width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;border:3px solid #fff;box-shadow:0 0 20px rgba(52,152,219,0.8);transform:scale(1.2);">🚗</div>`,
        className: "",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      if (!navMarkerRef.current) {
        navMarkerRef.current = L.marker(coords[0], { icon: carIcon }).addTo(map);
      } else {
        navMarkerRef.current.setLatLng(coords[0]);
      }

      map.setView(coords[0], 13, { animate: true, duration: 1 });

      let idx = 0;
      interval = setInterval(() => {
        if (idx < coords.length - 1) {
          idx++;
          navMarkerRef.current.setLatLng(coords[idx]);
          map.panTo(coords[idx], { animate: true, duration: 1.5 });
        } else {
          clearInterval(interval);
        }
      }, 1500);
    });

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [navigatingRoute, ready]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-white/5" style={{ height: "520px" }}>
      <div ref={mapRef} className="w-full h-full" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-surface)]">
          <div className="loading-ring" />
        </div>
      )}
      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] glass-strong rounded-xl px-4 py-3 text-xs space-y-1">
        <p className="font-bold text-sm mb-2">🗺️ Risk Levels</p>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#2ecc71]" /> 0-3: Safe
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#f39c12]" /> 4-6: Caution
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#e74c3c]" /> 7-10: Danger
        </div>
        {routes.length > 0 && (
          <>
            <hr className="border-white/10 my-1.5" />
            <p className="font-bold">Routes</p>
            <div className="flex items-center gap-2"><span className="w-4 h-0.5 bg-[#2ecc71]" /> Safest</div>
            <div className="flex items-center gap-2"><span className="w-4 h-0.5 bg-[#e74c3c]" /> Fastest</div>
            <div className="flex items-center gap-2"><span className="w-4 h-0.5 bg-[#3498db]" /> Balanced</div>
          </>
        )}
      </div>
    </div>
  );
}
