import { useState, useEffect, useContext, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import { AppContext } from '../context/AppContext';
import { api } from '../services/api';
import { categoryInfo } from '../utils/helpers';
import './Heatmap.css';


// Fix for Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Heatmap layer component
function HeatmapLayer({ clusters, selectedCategory, timeOfDay }) {
  const map = useMap();
  const heatLayerRef = useRef(null);

  useEffect(() => {
    if (!map) return;

    // Remove existing heat layer
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    // Filter clusters by category and time_of_day
    let filteredClusters = clusters;
    if (selectedCategory !== 'all') {
      filteredClusters = clusters.filter(c => c.category === selectedCategory);
    }

    // For feels_unsafe, optionally filter by time_of_day (if implemented)
    if (selectedCategory === 'feels_unsafe' && timeOfDay) {
      // Note: time_of_day filtering would go here if available in data
      // For now, we show all feels_unsafe reports
    }

    // Create heat points: [lat, lng, intensity]
    // Intensity = corroboration_count (more confirmations = hotter)
    const heatData = filteredClusters.map(cluster => [
      cluster.latitude,
      cluster.longitude,
      cluster.corroboration_count
    ]);

    if (heatData.length > 0) {
      // Create heat layer with data
      heatLayerRef.current = L.heatLayer(heatData, {
        radius: 40,
        blur: 25,
        maxZoom: 17,
        gradient: {
          0.0: '#3366cc',
          0.25: '#008000',
          0.5: '#ffff00',
          0.75: '#ff7700',
          1.0: '#ff0000'
        }
      }).addTo(map);
    }

    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [map, clusters, selectedCategory, timeOfDay]);

  return null;
}

// Map center/zoom component
function MapController({ center, zoom }) {
  const map = useMap();

  useEffect(() => {
    if (center && map) {
      map.setView(center, zoom);
    }
  }, [map, center, zoom]);

  return null;
}

export default function Heatmap({ onBack }) {
  const { selectedLatitude, selectedLongitude, selectedLocalityName } = useContext(AppContext);
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [timeOfDay, setTimeOfDay] = useState('day');

  // Default to central Bengaluru if no location selected
  const mapCenter = selectedLatitude && selectedLongitude 
    ? [selectedLatitude, selectedLongitude]
    : [12.9716, 77.5946]; // Bengaluru center
  
  const mapZoom = selectedLatitude && selectedLongitude ? 14 : 11;

  const CATEGORIES = [
    { key: 'all', label: 'All', icon: '📊' },
    { key: 'feels_unsafe', label: 'Public Safety', icon: '🚨', isSafety: true },
    { key: 'pothole', label: 'Pothole', icon: '🕳️' },
    { key: 'drainage', label: 'Drainage', icon: '🚰' },
    { key: 'garbage', label: 'Garbage', icon: '🗑️' },
    { key: 'streetlight', label: 'Streetlight', icon: '💡' }
  ];

  useEffect(() => {
    fetchAllClusters();
  }, []);

  const fetchAllClusters = async () => {
    try {
      setLoading(true);
      const data = await api.getAllClusters();
      setClusters(data.clusters || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch cluster data');
    } finally {
      setLoading(false);
    }
  };

  // Calculate total for selected category
  let filteredClusters = clusters;
  if (selectedCategory !== 'all') {
    filteredClusters = clusters.filter(c => c.category === selectedCategory);
  }

  if (loading) {
    return (
      <div className="heatmap-loading">
        <div className="loading-message">
          <div className="spinner"></div>
          <span>Loading map...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="heatmap-container">
      {/* Full-width gradient background */}
      <div className="heatmap-bg"></div>

      {/* Content wrapper with max-width */}
      <div className="heatmap-content-wrapper">
        {/* Header with Back Button */}
        <div className="heatmap-header">
          <button className="heatmap-back-btn" onClick={onBack} title="Go back">
            ← Back
          </button>
          <div>
            <h1 className="heatmap-title">Area Insights</h1>
            <p className="heatmap-locality">
              {selectedLocalityName || 'Bengaluru'} — Heat map of issue density
            </p>
          </div>
        </div>

        {/* Category Filters (ABOVE Map) */}
        <div className="heatmap-filters-section">
          <div className="category-chips">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`chip-filter ${selectedCategory === cat.key ? 'selected' : ''}`}
                onClick={() => setSelectedCategory(cat.key)}
              >
                <span style={{ marginRight: '4px' }}>{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Day/Night Toggle (for Public Safety) */}
        {selectedCategory === 'feels_unsafe' && (
          <div className="heatmap-time-toggle">
            <button
              className={`toggle-btn ${timeOfDay === 'day' ? 'active' : ''}`}
              onClick={() => setTimeOfDay('day')}
            >
              ☀️ Day
            </button>
            <button
              className={`toggle-btn ${timeOfDay === 'night' ? 'active' : ''}`}
              onClick={() => setTimeOfDay('night')}
            >
              🌙 Night
            </button>
          </div>
        )}

        {/* Map Card */}
        <div className="heatmap-map-card">
          {error && (
            <div className="heatmap-error">
              {error}
            </div>
          )}
          
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            className="heatmap-leaflet-container"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <MapController center={mapCenter} zoom={mapZoom} />
            <HeatmapLayer 
              clusters={filteredClusters} 
              selectedCategory={selectedCategory}
              timeOfDay={timeOfDay}
            />
          </MapContainer>
        </div>

        {/* Stats Footer */}
        <div className="heatmap-stats">
          <p>
            Total: {filteredClusters.length} {selectedCategory === 'all' ? 'issues' : categoryInfo[selectedCategory]?.label?.toLowerCase() || 'issues'}
          </p>
        </div>
      </div>
    </div>
  );
}
