'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Route } from '@/types';
import { cities } from '@/lib/graph';

interface MapInnerProps {
  routes: Route[];
  selectedRoute: string | null;
  source?: string;
  destination?: string;
  isNavigating?: boolean;
}

export default function MapInner({ routes, selectedRoute, source, destination, isNavigating }: MapInnerProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const navMarkerRef = useRef<L.Marker | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(containerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView([13.2, 75.3], 9);

      L.control.zoom({ position: 'topright' }).addTo(map);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
      }).addTo(map);

      mapRef.current = map;
      layerGroupRef.current = L.layerGroup().addTo(map);
    }

    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;

    if (!layerGroup) return;

    layerGroup.clearLayers();
    if (navMarkerRef.current) {
      navMarkerRef.current.remove();
      navMarkerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Add city markers
    const citiesToShow = source || destination ? cities : cities;
    citiesToShow.forEach(city => {
      const isSource = city.id === source;
      const isDest = city.id === destination;
      const isEndpoint = isSource || isDest;

      const markerColor = isSource ? '#10b981' : isDest ? '#f59e0b' : '#64748b';
      const markerSize = isEndpoint ? 12 : 7;

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: ${markerSize * 2}px;
            height: ${markerSize * 2}px;
            background: ${markerColor};
            border: 2px solid ${isEndpoint ? '#fff' : markerColor};
            border-radius: 50%;
            box-shadow: 0 0 ${isEndpoint ? 15 : 8}px ${markerColor}80;
            position: relative;
          ">
            ${isEndpoint ? `<div style="
              position: absolute;
              top: -28px;
              left: 50%;
              transform: translateX(-50%);
              background: ${markerColor};
              color: white;
              padding: 2px 8px;
              border-radius: 6px;
              font-size: 11px;
              font-weight: 600;
              white-space: nowrap;
              box-shadow: 0 2px 8px ${markerColor}60;
            ">${city.name}</div>` : ''}
          </div>
        `,
        iconSize: [markerSize * 2, markerSize * 2],
        iconAnchor: [markerSize, markerSize],
      });

      const marker = L.marker([city.lat, city.lng], { icon }).addTo(layerGroup);

      if (!isEndpoint && !isNavigating) {
        marker.bindTooltip(city.name, {
          className: 'custom-tooltip',
          direction: 'top',
          offset: [0, -10],
        });
      }
    });

    let selectedWaypoints: [number, number][] = [];

    // Draw routes
    if (routes.length > 0) {
      const routesToDraw = selectedRoute && !isNavigating
        ? [
            ...routes.filter(r => r.id !== selectedRoute),
            ...routes.filter(r => r.id === selectedRoute),
          ]
        : routes.filter(r => r.id === selectedRoute || !isNavigating); // Only draw selected if navigating

      routesToDraw.forEach(route => {
        const isSelected = route.id === selectedRoute;
        const allWaypoints: [number, number][] = [];

        route.segments.forEach(seg => {
          const wps = seg.direction === 'reverse'
            ? [...seg.road.waypoints].reverse()
            : seg.road.waypoints;
          wps.forEach((wp, i) => {
            if (i === 0 && allWaypoints.length > 0) return;
            allWaypoints.push(wp);
          });
        });

        if (isSelected) {
          selectedWaypoints = allWaypoints;
        }

        if (allWaypoints.length > 0) {
          const latLngs = allWaypoints.map(wp => L.latLng(wp[0], wp[1]));

          // Glow effect for selected
          if (isSelected) {
            L.polyline(latLngs, {
              color: route.color,
              weight: isNavigating ? 14 : 12,
              opacity: isNavigating ? 0.3 : 0.2,
              smoothFactor: 1.5,
            }).addTo(layerGroup);
          }

          L.polyline(latLngs, {
            color: route.color,
            weight: isSelected ? (isNavigating ? 6 : 5) : 3,
            opacity: isSelected ? 1 : 0.4,
            smoothFactor: 1.5,
            dashArray: isSelected ? undefined : '8 6',
          }).addTo(layerGroup);
        }
      });

      // Fit bounds or start navigation
      if (isNavigating && selectedWaypoints.length > 0) {
        // Start animation
        const navIcon = L.divIcon({
          className: 'custom-marker',
          html: `
            <div style="
              width: 20px;
              height: 20px;
              background: #3b82f6;
              border: 3px solid #fff;
              border-radius: 50%;
              box-shadow: 0 0 20px #3b82f6;
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              <div style="width: 8px; height: 8px; background: #fff; border-radius: 50%;" />
            </div>
          `,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const navMarker = L.marker(selectedWaypoints[0], { icon: navIcon, zIndexOffset: 1000 }).addTo(map);
        navMarkerRef.current = navMarker;

        // Animate
        let startTime = performance.now();
        const duration = 15000; // 15 seconds to travel whole route

        const animate = (time: number) => {
          let progress = ((time - startTime) % duration) / duration;
          
          // Interpolate position
          const totalPoints = selectedWaypoints.length;
          const exactIndex = progress * (totalPoints - 1);
          const idx1 = Math.floor(exactIndex);
          const idx2 = Math.min(idx1 + 1, totalPoints - 1);
          const weight = exactIndex - idx1;

          const p1 = selectedWaypoints[idx1];
          const p2 = selectedWaypoints[idx2];
          
          const lat = p1[0] + (p2[0] - p1[0]) * weight;
          const lng = p1[1] + (p2[1] - p1[1]) * weight;

          navMarker.setLatLng([lat, lng]);

          // Follow camera (optional, can be jittery, so let's just pan smoothly sometimes)
          map.panTo([lat, lng], { animate: false });
          
          animationFrameRef.current = requestAnimationFrame(animate);
        };

        animationFrameRef.current = requestAnimationFrame(animate);
        map.setZoom(12); // zoom in for navigation

      } else {
        const allCoords: L.LatLng[] = [];
        routes.forEach(r => r.segments.forEach(s => s.road.waypoints.forEach(wp => allCoords.push(L.latLng(wp[0], wp[1])))));
        if (allCoords.length > 0) {
          map.fitBounds(L.latLngBounds(allCoords), { padding: [50, 50] });
        }
      }
    } else {
      // Default: show all cities
      const bounds = cities.map(c => L.latLng(c.lat, c.lng));
      if (bounds.length > 0) {
        map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40] });
      }
    }

  }, [routes, selectedRoute, source, destination, isNavigating]);

  // Handle map destruction on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900" />
  );
}
