import { Route, RouteRequest, RouteSegment } from '@/types';
import { roads } from './graph';
import { createRouteSegment } from './risk';

interface GraphEdge {
  road: typeof roads[number];
  neighbor: string;
}

/** Build adjacency list from road segments */
function buildAdjacencyList(): Map<string, GraphEdge[]> {
  const adj = new Map<string, GraphEdge[]>();
  for (const road of roads) {
    if (!adj.has(road.from)) adj.set(road.from, []);
    if (!adj.has(road.to)) adj.set(road.to, []);
    adj.get(road.from)!.push({ road, neighbor: road.to });
    adj.get(road.to)!.push({ road, neighbor: road.from });
  }
  return adj;
}

/** Dijkstra's algorithm with configurable weight function */
function dijkstra(
  adj: Map<string, GraphEdge[]>,
  source: string,
  destination: string,
  weightFn: (edge: GraphEdge) => number
): { path: string[]; edges: GraphEdge[] } | null {
  const dist = new Map<string, number>();
  const prev = new Map<string, { city: string; edge: GraphEdge } | null>();
  const visited = new Set<string>();

  for (const city of adj.keys()) {
    dist.set(city, Infinity);
    prev.set(city, null);
  }
  dist.set(source, 0);

  while (true) {
    let minDist = Infinity;
    let current = '';
    for (const [city, d] of dist) {
      if (!visited.has(city) && d < minDist) {
        minDist = d;
        current = city;
      }
    }
    if (!current || current === destination) break;
    visited.add(current);

    const neighbors = adj.get(current) || [];
    for (const edge of neighbors) {
      if (visited.has(edge.neighbor)) continue;
      const w = weightFn(edge);
      const newDist = dist.get(current)! + w;
      if (newDist < dist.get(edge.neighbor)!) {
        dist.set(edge.neighbor, newDist);
        prev.set(edge.neighbor, { city: current, edge });
      }
    }
  }

  if (dist.get(destination) === Infinity) return null;

  // Reconstruct path
  const path: string[] = [];
  const edges: GraphEdge[] = [];
  let cur: string | undefined = destination;
  while (cur) {
    path.unshift(cur);
    const p = prev.get(cur);
    if (p) {
      edges.unshift(p.edge);
      cur = p.city;
    } else {
      cur = undefined;
    }
  }

  return { path, edges };
}

/** Find 3 routes: safest, fastest, balanced */
export function findRoutes(request: RouteRequest): Route[] {
  const adj = buildAdjacencyList();
  const { source, destination, month, hour, vehicleType, disasterFilter, riskTolerance } = request;

  if (source === destination) return [];

  // Pre-compute risk for each road
  const riskCache = new Map<string, number>();
  for (const road of roads) {
    const seg = createRouteSegment(road, 'forward', month, hour, vehicleType, disasterFilter);
    riskCache.set(road.id, seg.compositeRisk);
  }

  // Weight functions
  const safestWeight = (e: GraphEdge) => (riskCache.get(e.road.id) || 5) * e.road.distance;
  const fastestWeight = (e: GraphEdge) => e.road.distance / e.road.speedLimit;
  const balancedWeight = (e: GraphEdge) => {
    const riskW = riskTolerance; // 0 = avoid risk, 1 = ignore risk
    const risk = riskCache.get(e.road.id) || 5;
    const time = e.road.distance / e.road.speedLimit;
    return (1 - riskW) * risk * 10 + riskW * time * 100;
  };

  const results: Route[] = [];

  const configs: { type: 'safest' | 'fastest' | 'balanced'; label: string; weightFn: (e: GraphEdge) => number; color: string }[] = [
    { type: 'safest', label: '🛡️ Safest Route', weightFn: safestWeight, color: '#10b981' },
    { type: 'fastest', label: '⚡ Fastest Route', weightFn: fastestWeight, color: '#f59e0b' },
    { type: 'balanced', label: '⚖️ Balanced Route', weightFn: balancedWeight, color: '#6366f1' },
  ];

  for (const config of configs) {
    const result = dijkstra(adj, source, destination, config.weightFn);
    if (!result) continue;

    const segments: RouteSegment[] = result.edges.map(edge => {
      const direction = edge.road.from === result.path[result.edges.indexOf(edge)]
        ? 'forward' as const
        : 'reverse' as const;
      return createRouteSegment(edge.road, direction, month, hour, vehicleType, disasterFilter);
    });

    const totalDistance = segments.reduce((sum, s) => sum + s.road.distance, 0);
    const estimatedTime = segments.reduce((sum, s) => sum + s.road.distance / s.road.speedLimit, 0);
    const avgRisk = segments.length > 0
      ? segments.reduce((sum, s) => sum + s.compositeRisk, 0) / segments.length
      : 0;
    const maxRisk = segments.length > 0
      ? Math.max(...segments.map(s => s.compositeRisk))
      : 0;
    const warningCount = segments.filter(s => s.compositeRisk > 5).length;

    results.push({
      id: config.type,
      label: config.label,
      type: config.type,
      segments,
      totalDistance,
      estimatedTime: Math.round(estimatedTime * 60),
      avgRisk: Math.round(avgRisk * 10) / 10,
      maxRisk: Math.round(maxRisk * 10) / 10,
      warningCount,
      color: config.color,
    });
  }

  return results;
}
