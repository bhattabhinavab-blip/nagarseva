import { useState, useEffect, useContext, useRef } from 'react';
import { AppContext } from '../context/AppContext';
import { api } from '../services/api';
import './LocationSearch.css';

export default function LocationSearch({ onSelectLocation }) {
  const { setSelectedLocality, setSelectedLocalityName, setSelectedLatitude, setSelectedLongitude } = useContext(AppContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedResult, setSelectedResult] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const debounceTimer = useRef(null);

  // Debounced search function
  const handleSearch = (query) => {
    setSearchQuery(query);
    
    // Clear previous timeout
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (!query.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    // Debounce for 400ms
    debounceTimer.current = setTimeout(() => {
      performSearch(query);
    }, 400);
  };

  const performSearch = async (query) => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.searchLocation(query);
      setResults(data || []);
      setShowResults(true);
    } catch (err) {
      setError('Failed to search locations');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const name = result.display_name;

    setSelectedResult(result);
    setSelectedLocality(1);
    setSelectedLocalityName(name);
    setSelectedLatitude(lat);
    setSelectedLongitude(lng);
    setShowResults(false);
  };

  const handleUseMyLocation = async () => {
    try {
      setGeoLoading(true);
      setError(null);
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          setSelectedResult({
            lat: lat.toString(),
            lon: lng.toString(),
            display_name: `📍 Your Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`
          });
          setSelectedLocality(1);
          setSelectedLocalityName(`Your Location`);
          setSelectedLatitude(lat);
          setSelectedLongitude(lng);
          setShowResults(false);
          setSearchQuery('');
          setGeoLoading(false);
        },
        (error) => {
          setError('Could not access your location. Please check permissions.');
          setGeoLoading(false);
        }
      );
    } catch (err) {
      setError('Geolocation error');
      setGeoLoading(false);
    }
  };

  const handleContinue = () => {
    if (!selectedResult) {
      setError('Please select a location or use your current location');
      return;
    }
    onSelectLocation();
  };

  return (
    <div className="location-search-container">
      {/* Animated gradient background */}
      <div className="location-search-bg"></div>
      
      {/* Decorative cloud blobs */}
      <div className="location-search-blob blob-1"></div>
      <div className="location-search-blob blob-2"></div>
      <div className="location-search-blob blob-3"></div>
      <div className="location-search-blob blob-4"></div>
      <div className="location-search-blob blob-5"></div>
      <div className="location-search-blob blob-6"></div>


      {/* Content card */}
      <div className="location-search-card">
        {/* Header */}
        <div className="location-search-header">
          <h1 className="location-search-title">🏘️ NagarSeva</h1>
          <p className="location-search-subtitle">Report civic issues, back your neighbors, hold your city accountable.</p>
        </div>

        {/* Error message */}
        {error && <div className="error-message">{error}</div>}

        {/* Search section */}
        <div className="location-search-section">
          <label className="location-search-label">Search your location</label>
          
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search your location..."
              className="location-search-input"
              autoFocus
            />

            {loading && (
              <div style={{
                position: 'absolute',
                right: '12px',
                top: '12px',
                display: 'flex',
                gap: '4px'
              }}>
                <div className="spinner" style={{ display: 'inline-block' }}></div>
              </div>
            )}

            {showResults && results.length > 0 && (
              <div className="location-search-results">
                {results.map((result, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectResult(result)}
                    className="location-search-result-item"
                  >
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>
                      {result.display_name.split(',')[0]}
                    </div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                      {result.display_name.split(',').slice(1).join(',').trim()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Use My Location button */}
          <button
            onClick={handleUseMyLocation}
            disabled={geoLoading}
            className="location-search-btn-secondary"
          >
            {geoLoading ? '⏳ Getting location...' : '📍 Use My Location'}
          </button>
        </div>

        {/* Selected location confirmation */}
        {selectedResult && (
          <div className="location-search-selected">
            <p style={{ fontSize: '14px', color: '#333', margin: '0' }}>
              ✓ Selected: <strong>{selectedResult.display_name.split(',')[0]}</strong>
            </p>
            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>
              {selectedResult.display_name}
            </p>
          </div>
        )}

        {/* Continue button */}
        <button
          className="location-search-btn-primary"
          onClick={handleContinue}
          disabled={!selectedResult}
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

