# SafeRoute AI 🛡️🛰️

**SafeRoute AI** is an intelligent disaster-aware routing and hazard management system designed to calculate safe, resilient transit routes across regions prone to natural disasters such as floods, landslides, earthquakes, and forest fires.

---

## 🌟 Key Features

- **Disaster Risk Assessment**: Multi-hazard risk scoring calculated from historical disaster datasets and environmental factors.
- **Smart Pathfinding**: Dynamic routing algorithm that balances travel distance with real-time risk mitigation.
- **Interactive Geospatial Map**: Leaflet-powered interactive map visualizing route segments, hazard zones, and risk levels.
- **Emergency Services Directory**: Direct access to nearest hospitals, disaster response teams, and emergency contacts.
- **Real-Time Weather & History**: Weather indicators and catalog of historical disaster incidents.

---

## 📂 Repository Structure

```
├── disaster-route-app/    # Next.js (TypeScript) SafeRoute AI Web Application
│   ├── src/
│   │   ├── app/           # App router & pages
│   │   ├── components/    # Interactive UI components (Map, Sidebar, Cards)
│   │   ├── lib/           # Pathfinding algorithms, risk models, datasets
│   │   └── types/         # TypeScript type definitions
├── Flood/                 # Flood risk datasets, rainfall indices & satellite imagery
├── earthquake/            # Seismic activity and earthquake records in India
├── forest_fire/           # Forest fire datasets and satellite monitoring data
├── landslide/             # Landslide incidence catalogues and predictive data
└── web/                   # Web interface module
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` or `yarn` or `pnpm`

### Installation & Run

1. Navigate to the web application directory:
   ```bash
   cd disaster-route-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to explore SafeRoute AI.

---

## 📊 Datasets Included

- **Flood**: Historical rainfall indices, flood prediction models, and spatial masks.
- **Earthquake**: Indian earthquake data records from 2000–2024.
- **Forest Fire**: NASA satellite fire detection archives and regional fire incidents.
- **Landslide**: NASA global landslide catalogue and Indian regional landslide incidence data.

---

## 📄 License

This project is licensed under the MIT License.
