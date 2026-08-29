/**
 * Router - JavaScript port of routing/router.py
 * Builds road network graph and runs risk-weighted A* routing.
 */

import { KNOWN_LOCATIONS } from "./data";
import { RiskEngine } from "./risk-engine";

// ─── Haversine distance ─────────────────────────────────────────────────
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

// ─── Road definitions ───────────────────────────────────────────────────
const ROADS = [
  ["bangalore","hassan","NH-75"], ["hassan","sakleshpur","NH-75"],
  ["sakleshpur","mangalore","NH-75"], ["mysore","kushalnagar","NH-275"],
  ["kushalnagar","madikeri","NH-275"], ["madikeri","virajpet","SH-88"],
  ["virajpet","sullia","SH-88"], ["sullia","mangalore","NH-169"],
  ["shimoga","sagar","SH-57"], ["sagar","agumbe","SH-57"],
  ["agumbe","udupi","SH-57"], ["shimoga","bhadravati","NH-206"],
  ["bhadravati","chikmagalur","SH-1"], ["chikmagalur","mudigere","SH-73"],
  ["mudigere","hassan","SH-73"], ["chikmagalur","koppa","SH-1"],
  ["koppa","sringeri","SH-1"], ["sringeri","agumbe","SH-57"],
  ["madikeri","somwarpet","SH-88"], ["somwarpet","kushalnagar","SH-88"],
  ["mangalore","udupi","NH-66"], ["udupi","kundapura","NH-66"],
  ["kundapura","byndoor","NH-66"], ["byndoor","karwar","NH-66"],
  ["karwar","sirsi","NH-63"], ["sirsi","shimoga","NH-206"],
  ["sirsi","sagar","SH-6"], ["mangalore","puttur","NH-75"],
  ["mangalore","bantwal","NH-169"], ["bantwal","puttur","SH-77"],
  ["mangalore","belthangady","SH-65"], ["belthangady","mudigere","SH-65"],
  ["hassan","chikmagalur","SH-57"], ["bangalore","kolar","NH-75"],
  ["bangalore","mysore","NH-275"], ["shimoga","jog falls","NH-206"],
  ["sagar","jog falls","SH-57"], ["chikmagalur","kemmanagundi","SH-57"],
  ["chikmagalur","kudremukh","SH-1"], ["kudremukh","belthangady","SH-1"],
  ["mysore","nagarhole","SH-17"], ["mysore","bandipur","NH-766"],
  ["bangalore","nandi hills","SH-9"],
];

// ─── Build graph ────────────────────────────────────────────────────────
function buildGraph() {
  const nodes = {};
  const edges = {};

  // Add known locations
  for (const [name, [lat, lon]] of Object.entries(KNOWN_LOCATIONS)) {
    nodes[name] = { lat, lon };
    edges[name] = [];
  }

  function addEdge(src, dst, dist, roadType) {
    if (!edges[src]) edges[src] = [];
    if (!edges[dst]) edges[dst] = [];
    edges[src].push({ to: dst, distance: dist, roadType, riskScore: 0, riskLevel: "GREEN" });
    edges[dst].push({ to: src, distance: dist, roadType, riskScore: 0, riskLevel: "GREEN" });
  }

  for (const [src, dst, roadType] of ROADS) {
    if (!nodes[src] || !nodes[dst]) continue;
    const dist = haversine(nodes[src].lat, nodes[src].lon, nodes[dst].lat, nodes[dst].lon);
    const nWaypoints = Math.max(1, Math.floor(dist / 10));

    let prevNode = src;
    for (let i = 1; i < nWaypoints; i++) {
      const frac = i / nWaypoints;
      const wlat = nodes[src].lat + frac * (nodes[dst].lat - nodes[src].lat);
      const wlon = nodes[src].lon + frac * (nodes[dst].lon - nodes[src].lon);
      const wname = `wp_${src}_${dst}_${i}`;
      nodes[wname] = { lat: wlat, lon: wlon };
      edges[wname] = [];
      addEdge(prevNode, wname, dist / nWaypoints, roadType);
      prevNode = wname;
    }
    addEdge(prevNode, dst, dist / nWaypoints, roadType);
  }

  return { nodes, edges };
}

// ─── Assign risk scores ─────────────────────────────────────────────────
function assignRiskScores(graph, riskEngine, month, disasterFilter) {
  const { nodes, edges } = graph;
  for (const [nodeName, edgeList] of Object.entries(edges)) {
    for (const edge of edgeList) {
      const n1 = nodes[nodeName];
      const n2 = nodes[edge.to];
      if (!n1 || !n2) continue;
      const midLat = (n1.lat + n2.lat) / 2;
      const midLon = (n1.lon + n2.lon) / 2;
      const risk = riskEngine.getCombinedRisk(midLat, midLon, month, disasterFilter);
      edge.riskScore = risk.combined_score;
      edge.riskLevel = risk.risk_level;
      edge.floodRisk = risk.flood_risk;
      edge.landslideRisk = risk.landslide_risk;
      edge.fireRisk = risk.fire_risk;
      edge.earthquakeRisk = risk.earthquake_risk;
    }
  }
}

// ─── A* search ──────────────────────────────────────────────────────────
function weightedAStar(graph, start, goal, distWeight, riskWeight, maxRisk, edgePenalties = {}) {
  const { nodes, edges } = graph;
  const goalNode = nodes[goal];
  if (!goalNode) return null;

  function heuristic(node) {
    const n = nodes[node];
    if (!n) return Infinity;
    return haversine(n.lat, n.lon, goalNode.lat, goalNode.lon);
  }

  // Min-heap using array
  const openSet = [{ f: heuristic(start), node: start }];
  const cameFrom = {};
  const gScore = { [start]: 0 };
  const visited = new Set();

  while (openSet.length > 0) {
    // Find min f-score
    let minIdx = 0;
    for (let i = 1; i < openSet.length; i++) {
      if (openSet[i].f < openSet[minIdx].f) minIdx = i;
    }
    const current = openSet[minIdx];
    openSet.splice(minIdx, 1);

    if (current.node === goal) {
      const path = [current.node];
      let n = current.node;
      while (cameFrom[n]) { n = cameFrom[n]; path.push(n); }
      return path.reverse();
    }

    if (visited.has(current.node)) continue;
    visited.add(current.node);

    for (const edge of (edges[current.node] || [])) {
      if (edge.riskScore > maxRisk) continue;
      
      const penalty = edgePenalties[`${current.node}->${edge.to}`] || edgePenalties[`${edge.to}->${current.node}`] || 0;
      
      const tentativeG = gScore[current.node] + (edge.distance * distWeight) + (edge.riskScore * riskWeight) + penalty;
      if (tentativeG < (gScore[edge.to] ?? Infinity)) {
        cameFrom[edge.to] = current.node;
        gScore[edge.to] = tentativeG;
        openSet.push({ f: tentativeG + heuristic(edge.to), node: edge.to });
      }
    }
  }
  return null;
}

// ─── Build route info ───────────────────────────────────────────────────
function buildRouteInfo(graph, path, routeType, color) {
  const { nodes, edges } = graph;
  const coords = [];
  let totalDist = 0, totalRisk = 0, maxRisk = 0, edgeCount = 0;
  const riskSegments = [];

  for (let i = 0; i < path.length - 1; i++) {
    const u = path[i], v = path[i + 1];
    const uNode = nodes[u];
    if (uNode) coords.push([uNode.lat, uNode.lon]);

    const edgeList = edges[u] || [];
    const edge = edgeList.find(e => e.to === v);
    if (edge) {
      totalDist += edge.distance;
      totalRisk += edge.riskScore;
      maxRisk = Math.max(maxRisk, edge.riskScore);
      edgeCount++;

      if (edge.riskScore > 4) {
        const vNode = nodes[v];
        riskSegments.push({
          from: u, to: v,
          risk_score: edge.riskScore,
          risk_level: edge.riskLevel,
          flood_risk: edge.floodRisk || 0,
          landslide_risk: edge.landslideRisk || 0,
          fire_risk: edge.fireRisk || 0,
          earthquake_risk: edge.earthquakeRisk || 0,
          lat: uNode && vNode ? (uNode.lat + vNode.lat) / 2 : 0,
          lon: uNode && vNode ? (uNode.lon + vNode.lon) / 2 : 0,
        });
      }
    }
  }

  const lastNode = nodes[path[path.length - 1]];
  if (lastNode) coords.push([lastNode.lat, lastNode.lon]);

  const avgRisk = edgeCount > 0 ? totalRisk / edgeCount : 0;
  let estHours = totalDist / 40;
  if (avgRisk > 5) estHours *= 1.3;

  return {
    type: routeType,
    color,
    coordinates: coords,
    total_distance_km: Math.round(totalDist * 10) / 10,
    avg_risk_score: Math.round(avgRisk * 10) / 10,
    max_risk_score: Math.round(maxRisk * 10) / 10,
    estimated_time_hours: Math.round(estHours * 10) / 10,
    risk_segments: riskSegments,
    num_segments: edgeCount,
  };
}

// ─── Find nearest node ──────────────────────────────────────────────────
function findNearestNode(graph, lat, lon) {
  let bestNode = null, bestDist = Infinity;
  for (const [name, data] of Object.entries(graph.nodes)) {
    const d = haversine(lat, lon, data.lat, data.lon);
    if (d < bestDist) { bestDist = d; bestNode = name; }
  }
  return bestNode;
}

// ─── Public API ─────────────────────────────────────────────────────────
export function findRoutes(sourceCoords, destCoords, month, disasterFilter, riskTolerance = "balanced") {
  const riskEngine = new RiskEngine();
  const graph = buildGraph();
  assignRiskScores(graph, riskEngine, month, disasterFilter);

  const srcNode = findNearestNode(graph, sourceCoords[0], sourceCoords[1]);
  const dstNode = findNearestNode(graph, destCoords[0], destCoords[1]);
  if (!srcNode || !dstNode) return [];

  const routes = [];
  const edgePenalties = {};

  function addPenalties(path, amount) {
    if (!path) return;
    for (let i = 0; i < path.length - 1; i++) {
      edgePenalties[`${path[i]}->${path[i+1]}`] = amount;
      edgePenalties[`${path[i+1]}->${path[i]}`] = amount;
    }
  }

  // 1. SAFEST
  const pathSafe = weightedAStar(graph, srcNode, dstNode, 1.0, 5.0, 6, edgePenalties);
  if (pathSafe) {
    routes.push(buildRouteInfo(graph, pathSafe, "SAFEST", "#2ecc71"));
    addPenalties(pathSafe, 200); // heavily penalize to force diverse alternatives
  }

  // 2. FASTEST
  const pathFast = weightedAStar(graph, srcNode, dstNode, 1.0, 0.2, 10, edgePenalties);
  if (pathFast) {
    routes.push(buildRouteInfo(graph, pathFast, "FASTEST", "#e74c3c"));
    addPenalties(pathFast, 100);
  }

  // 3. BALANCED
  const pathBal = weightedAStar(graph, srcNode, dstNode, 1.0, 2.0, 8, edgePenalties);
  if (pathBal) {
    routes.push(buildRouteInfo(graph, pathBal, "BALANCED", "#3498db"));
  }

  return routes;
}

export function geocodeLocation(name) {
  const clean = name.trim().toLowerCase();
  if (KNOWN_LOCATIONS[clean]) return KNOWN_LOCATIONS[clean];
  for (const [key, coords] of Object.entries(KNOWN_LOCATIONS)) {
    if (clean.includes(key) || key.includes(clean)) return coords;
  }
  return null;
}
