/**
 * Core data module - Karnataka Western Ghats locations, districts, and emergency services.
 * Mirrors the Python app's data_preprocessing/preprocess.py and map_display/map_builder.py
 */

// ─── District boundaries ────────────────────────────────────────────────
export const KARNATAKA_DISTRICTS = {
  "Uttara Kannada":   { lat: [14.0, 15.5], lon: [74.0, 75.5] },
  "Shivamogga":       { lat: [13.5, 14.5], lon: [74.8, 76.0] },
  "Chikkamagaluru":   { lat: [13.0, 13.8], lon: [75.0, 76.5] },
  "Hassan":           { lat: [12.5, 13.3], lon: [75.5, 76.5] },
  "Kodagu":           { lat: [12.0, 12.8], lon: [75.2, 76.2] },
  "Dakshina Kannada": { lat: [12.5, 13.2], lon: [74.7, 75.5] },
  "Udupi":            { lat: [13.0, 14.0], lon: [74.5, 75.3] },
  "Kolar":            { lat: [12.8, 13.5], lon: [77.8, 78.5] },
  "Bangalore Rural":  { lat: [12.7, 13.5], lon: [77.2, 78.0] },
};

export const FLOOD_DISTRICTS     = ["Kodagu", "Dakshina Kannada", "Uttara Kannada", "Shivamogga", "Hassan", "Udupi"];
export const LANDSLIDE_DISTRICTS = ["Chikkamagaluru", "Kodagu", "Hassan", "Shivamogga", "Uttara Kannada"];
export const FIRE_DISTRICTS      = ["Chikkamagaluru", "Kodagu", "Hassan", "Uttara Kannada", "Shivamogga"];
export const EARTHQUAKE_DISTRICTS = ["Kolar", "Bangalore Rural"];

// ─── Known locations ────────────────────────────────────────────────────
export const KNOWN_LOCATIONS = {
  mangalore:      [12.9141, 74.8560],
  mangaluru:      [12.9141, 74.8560],
  udupi:          [13.3409, 74.7421],
  shimoga:        [13.9299, 75.5681],
  shivamogga:     [13.9299, 75.5681],
  chikmagalur:    [13.3153, 75.7754],
  chikkamagaluru: [13.3153, 75.7754],
  hassan:         [13.0068, 76.1004],
  madikeri:       [12.4208, 75.7382],
  kodagu:         [12.4208, 75.7382],
  karwar:         [14.8137, 74.1292],
  hubli:          [15.3647, 75.1240],
  dharwad:        [15.4589, 75.0078],
  belgaum:        [15.8497, 74.4977],
  belagavi:       [15.8497, 74.4977],
  mysore:         [12.2958, 76.6394],
  mysuru:         [12.2958, 76.6394],
  bangalore:      [12.9716, 77.5946],
  bengaluru:      [12.9716, 77.5946],
  kolar:          [13.1366, 78.1291],
  sirsi:          [14.6194, 74.8354],
  sagar:          [14.1667, 75.0333],
  bhadravati:     [13.8500, 75.6833],
  koppa:          [13.5333, 75.3667],
  sringeri:       [13.4183, 75.2567],
  mudigere:       [13.1333, 75.6333],
  sakleshpur:     [12.9422, 75.7842],
  kushalnagar:    [12.4567, 75.9550],
  virajpet:       [12.1953, 75.8003],
  somwarpet:      [12.5914, 75.8500],
  sullia:         [12.5592, 75.3894],
  puttur:         [12.7594, 75.2039],
  bantwal:        [12.8914, 75.0292],
  belthangady:    [12.9672, 75.2792],
  kundapura:      [13.6208, 74.6917],
  byndoor:        [13.8583, 74.6417],
  "jog falls":    [14.2295, 74.8127],
  agumbe:         [13.5027, 75.0936],
  kudremukh:      [13.1786, 75.2528],
  kemmanagundi:   [13.5333, 75.7333],
  nagarhole:      [12.0753, 76.1511],
  bandipur:       [11.6692, 76.6308],
  "nandi hills":  [13.3702, 77.6835],
};

// Build unique location list for UI (deduplicated by coordinates)
export function getLocationList() {
  const seen = new Set();
  const list = [];
  for (const [key, coords] of Object.entries(KNOWN_LOCATIONS)) {
    const coordKey = coords.join(",");
    if (!seen.has(coordKey)) {
      seen.add(coordKey);
      const name = key.split(" ").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
      list.push({ key, name, lat: coords[0], lon: coords[1] });
    }
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

// ─── Emergency services ─────────────────────────────────────────────────
export const EMERGENCY_SERVICES = [
  { name: "KMC Hospital Mangalore",        type: "hospital",     lat: 12.8733, lon: 74.8431, phone: "0824-2445858" },
  { name: "Yenepoya Hospital Mangalore",    type: "hospital",     lat: 12.8988, lon: 74.8389, phone: "0824-2204668" },
  { name: "District Hospital Hassan",       type: "hospital",     lat: 13.0053, lon: 76.0899, phone: "08172-268531" },
  { name: "McGann Hospital Shimoga",        type: "hospital",     lat: 13.9322, lon: 75.5601, phone: "08182-221381" },
  { name: "Chiranjeevi Hospital Chikmagalur", type: "hospital",   lat: 13.3153, lon: 75.7754, phone: "08262-231000" },
  { name: "District Hospital Madikeri",     type: "hospital",     lat: 12.4241, lon: 75.7411, phone: "08272-228620" },
  { name: "District Hospital Karwar",       type: "hospital",     lat: 14.8066, lon: 74.1351, phone: "08382-226325" },
  { name: "District Hospital Udupi",        type: "hospital",     lat: 13.3409, lon: 74.7516, phone: "0820-2529902" },
  { name: "Manipal Hospital Udupi",         type: "hospital",     lat: 13.3520, lon: 74.7925, phone: "0820-2571201" },
  { name: "NDRF Base Mangalore",            type: "rescue",       lat: 12.9141, lon: 74.8560, phone: "1078" },
  { name: "Fire Station Chikmagalur",       type: "fire_station", lat: 13.3180, lon: 75.7700, phone: "101" },
  { name: "Fire Station Shimoga",           type: "fire_station", lat: 13.9340, lon: 75.5620, phone: "101" },
  { name: "Police Control Room Kodagu",     type: "police",       lat: 12.4200, lon: 75.7400, phone: "100" },
  { name: "SDRF Mangalore",                 type: "rescue",       lat: 12.8700, lon: 74.8800, phone: "1070" },
];

// ─── Historical events ──────────────────────────────────────────────────
export const HISTORICAL_EVENTS = [
  { name: "Kodagu Flood 2018",              lat: 12.4208, lon: 75.7382, type: "flood",      year: 2018, desc: "Worst flood in Karnataka history. 50,000+ evacuated. NH-275 blocked for weeks." },
  { name: "Kodagu Landslide 2018",          lat: 12.35,   lon: 75.65,   type: "landslide",  year: 2018, desc: "Multiple landslides in Madikeri. 17 deaths. Hundreds of homes destroyed." },
  { name: "Chikmagalur Forest Fire 2019",   lat: 13.35,   lon: 75.50,   type: "fire",       year: 2019, desc: "Major forest fire near Kudremukh. 500 hectares destroyed." },
  { name: "Agumbe Landslide 2019",          lat: 13.50,   lon: 75.09,   type: "landslide",  year: 2019, desc: "SH-57 blocked for 3 days. Traffic diverted via Shimoga." },
  { name: "Kolar Tremor 2020",              lat: 13.13,   lon: 78.13,   type: "earthquake", year: 2020, desc: "Minor tremor 3.2 magnitude from old mining tunnels. Road cracks reported." },
  { name: "Uttara Kannada Flood 2020",      lat: 14.50,   lon: 74.50,   type: "flood",      year: 2020, desc: "Kali river flooding blocked NH-66 near Karwar." },
  { name: "Sakleshpur Landslide 2021",      lat: 12.94,   lon: 75.78,   type: "landslide",  year: 2021, desc: "NH-75 blocked near Shiradi Ghat. 100+ vehicles stranded." },
  { name: "Mangalore Flood 2022",           lat: 12.90,   lon: 74.85,   type: "flood",      year: 2022, desc: "Netravati river flooding affected low-lying areas." },
  { name: "Talacauvery Landslide 2020",     lat: 12.38,   lon: 75.49,   type: "landslide",  year: 2020, desc: "Reactivated slide near Talacauvery temple on Brahmagiri hills." },
  { name: "Bandipur Forest Fire 2019",      lat: 11.67,   lon: 76.63,   type: "fire",       year: 2019, desc: "Massive fire at Bandipur National Park. NH-766 closed." },
];
