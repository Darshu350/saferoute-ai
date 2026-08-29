'use client';

import { useState, useCallback } from 'react';
import { Route, RouteRequest } from '@/types';
import { findRoutes } from '@/lib/pathfinder';
import { getCityById } from '@/lib/graph';
import { getNearbyServices, getWeather, HISTORICAL_EVENTS } from '@/lib/data';
import Sidebar from '@/components/Sidebar';
import RouteCards from '@/components/RouteCards';
import RouteMap from '@/components/RouteMap';
import ComparisonTable from '@/components/ComparisonTable';
import SegmentDetails from '@/components/SegmentDetails';
import StatsOverview from '@/components/StatsOverview';
import EmergencyServicesList from '@/components/EmergencyServicesList';
import WeatherWidget from '@/components/WeatherWidget';
import HistoricalEventsView from '@/components/HistoricalEventsView';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, ArrowRight, AlertTriangle, Navigation } from 'lucide-react';

export default function Home() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [calcTime, setCalcTime] = useState<number | null>(null);
  const [currentRequest, setCurrentRequest] = useState<RouteRequest | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'history'>('overview');
  const [isNavigating, setIsNavigating] = useState(false);

  const handleFindRoute = useCallback((request: RouteRequest) => {
    setIsLoading(true);
    setCurrentRequest(request);
    setIsNavigating(false);

    // Use requestAnimationFrame to show loading state before calculation
    requestAnimationFrame(() => {
      const start = performance.now();
      const results = findRoutes(request);
      const elapsed = performance.now() - start;

      setRoutes(results);
      setCalcTime(Math.round(elapsed));
      setSelectedRoute(results.length > 0 ? results[0].id : null);
      setActiveTab('overview');
      setIsLoading(false);
    });
  }, []);

  const selectedRouteObj = routes.find(r => r.id === selectedRoute);
  const sourceCity = currentRequest ? getCityById(currentRequest.source) : undefined;
  const destCity = currentRequest ? getCityById(currentRequest.destination) : undefined;
  const sourceName = sourceCity?.name || '';
  const destName = destCity?.name || '';

  const emergencyServices = sourceCity && destCity 
    ? getNearbyServices(sourceCity.lat, sourceCity.lng, destCity.lat, destCity.lng) 
    : [];
    
  const weather = currentRequest ? getWeather(currentRequest.month) : null;

  const relevantEvents = HISTORICAL_EVENTS.filter(e => {
    if (!sourceCity || !destCity) return false;
    const inRange = (lat: number, lon: number) => {
      return (Math.abs(e.lat - lat) < 1.0 && Math.abs(e.lon - lon) < 1.0);
    };
    return inRange(sourceCity.lat, sourceCity.lng) || inRange(destCity.lat, destCity.lng);
  });

  const highRiskSegments = selectedRouteObj ? selectedRouteObj.segments.filter(s => s.compositeRisk > 5) : [];

  return (
    <div className="flex w-full min-h-screen">
      <Sidebar onFindRoute={handleFindRoute} isLoading={isLoading} />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6 md:p-8 space-y-8">
          {/* Hero Section */}
          <div className="relative overflow-hidden rounded-3xl border border-slate-700/40 bg-slate-800/30 hero-pattern p-8 md:p-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold gradient-text">DisasterRoute Navigator</h1>
                  <p className="text-sm text-slate-400">Multi-Disaster Safe Route Navigation System</p>
                </div>
              </div>
              <p className="text-slate-500 text-sm max-w-2xl mt-2 leading-relaxed">
                Navigate safely through Karnataka&apos;s Western Ghats with real-time disaster risk assessment.
                Our engine analyzes flood, landslide, fire, and earthquake hazards to find you the safest path.
              </p>
              {calcTime !== null && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20"
                >
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-xs text-emerald-400 font-medium">
                    Calculated in {calcTime}ms
                  </span>
                </motion.div>
              )}
            </div>
          </div>

          {/* Route Header (when results exist) */}
          <AnimatePresence>
            {routes.length > 0 && currentRequest && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3"
              >
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                  <span className="text-emerald-400">{sourceName}</span>
                  <ArrowRight className="w-4 h-4 text-slate-600" />
                  <span className="text-cyan-400">{destName}</span>
                </h2>
                <span className="text-xs text-slate-600">·</span>
                <span className="text-xs text-slate-500">{routes.length} routes found</span>
                {isNavigating && (
                  <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-semibold animate-pulse border border-blue-500/30">
                    <Navigation className="w-3.5 h-3.5" /> Navigating
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Route Cards */}
          {routes.length > 0 && !isNavigating && (
            <RouteCards 
              routes={routes} 
              selectedRoute={selectedRoute} 
              onSelectRoute={setSelectedRoute} 
              onStartNavigation={() => setIsNavigating(true)} 
            />
          )}

          {/* Map */}
          <RouteMap
            routes={routes}
            selectedRoute={selectedRoute}
            source={currentRequest?.source}
            destination={currentRequest?.destination}
            // Add a prop to RouteMap so it knows we are navigating
            {...{ isNavigating }}
          />

          {/* Tabs */}
          {routes.length > 0 && !isNavigating && (
            <div className="flex items-center gap-2 border-b border-slate-700/50 pb-px mt-8">
              {(['overview', 'details', 'history'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-all cursor-pointer ${
                    activeTab === tab
                      ? 'border-emerald-500 text-emerald-400'
                      : 'border-transparent text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          {/* Dashboard stats or route details */}
          {routes.length === 0 ? (
            <StatsOverview />
          ) : isNavigating ? (
            <div className="p-6 rounded-3xl border border-slate-700/40 bg-slate-800/30 text-center space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full" />
              <Navigation className="w-12 h-12 text-blue-400 mx-auto animate-bounce" />
              <h3 className="text-xl font-bold text-white">Navigation in Progress</h3>
              <p className="text-slate-400 max-w-md mx-auto">Follow the highlighted route on the map. Risk alerts will be monitored continuously during your journey.</p>
              <button 
                onClick={() => setIsNavigating(false)}
                className="mt-4 px-6 py-2 rounded-xl bg-slate-700 text-white hover:bg-slate-600 transition-colors font-medium text-sm cursor-pointer"
              >
                End Navigation
              </button>
            </div>
          ) : (
            <div className="space-y-8 pt-4">
              {/* Alert Banners */}
              {highRiskSegments.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-red-400">Live Risk Alert: High-Risk Segments Detected</h4>
                    <p className="text-xs text-red-300/80 mt-1">
                      {highRiskSegments.length} segment(s) on this route have a composite risk score above 5/10. Exercise extreme caution.
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {weather && <WeatherWidget weather={weather} />}
                  <EmergencyServicesList services={emergencyServices} />
                  <ComparisonTable routes={routes} />
                </div>
              )}
              
              {activeTab === 'details' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ComparisonTable routes={routes} />
                  {selectedRouteObj && <SegmentDetails route={selectedRouteObj} />}
                </div>
              )}

              {activeTab === 'history' && (
                <HistoricalEventsView events={relevantEvents} />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
