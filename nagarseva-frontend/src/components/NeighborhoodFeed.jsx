import { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { api } from '../services/api';
import { categoryInfo, statusColors, formatDaysOpen, getCategoryIcon } from '../utils/helpers';
import './NeighborhoodFeed.css';

export default function NeighborhoodFeed({ onCreateReport, onClusterClick, onViewHeatmap }) {

  const { selectedLocality, selectedLocalityName, selectedLatitude, selectedLongitude } = useContext(AppContext);
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmingId, setConfirmingId] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [myReportIds, setMyReportIds] = useState([]);

  // Load my report IDs from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('myReportIds');
    if (stored) {
      try {
        setMyReportIds(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse myReportIds from localStorage:', e);
      }
    }
  }, []);

  useEffect(() => {
    if (selectedLatitude !== null && selectedLongitude !== null) {
      fetchNearbyClusters();
    }
  }, [selectedLatitude, selectedLongitude]);

  const fetchNearbyClusters = async () => {
    try {
      setLoading(true);
      // Get radius from URL param, window.CLUSTER_RADIUS, or default to 500m for demo
      const urlParams = new URLSearchParams(window.location.search);
      const radiusFromUrl = urlParams.get('radius');
      const radius = radiusFromUrl ? parseInt(radiusFromUrl) : (window.CLUSTER_RADIUS || 500);
      const data = await api.getNearbyClusters(selectedLatitude, selectedLongitude, radius);
      setClusters(Array.isArray(data.clusters) ? data.clusters : data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const handleConfirm = async (e, clusterId) => {
    e.stopPropagation();
    try {
      setConfirmLoading(true);
      setConfirmingId(clusterId);
      await api.confirmReport(clusterId, {
        phone: '+919999999999',
        locality_id: selectedLocality,
        photo_url: 'https://example.com/confirmed.jpg'
      });
      // Update local state
      setClusters(clusters.map(c => 
        c.id === clusterId ? { ...c, corroboration_count: (c.corroboration_count || 0) + 1 } : c
      ));
      setConfirmingId(null);
    } catch (err) {
      alert('Error confirming report: ' + err.message);
      setConfirmingId(null);
    } finally {
      setConfirmLoading(false);
    }
  };

  // Get friendly status label
  const getStatusLabel = (status) => {
    const statusMap = {
      'open': 'Pending',
      'escalated': 'In Progress',
      'resolved': 'Fixed',
      'disputed': 'False Report'
    };
    return statusMap[status] || status;
  };

  // Get status badge style
  const getStatusBadgeStyle = (status) => {
    const styleMap = {
      'open': { backgroundColor: '#FFC107', color: '#333' }, // yellow
      'escalated': { backgroundColor: '#2196F3', color: '#fff' }, // blue
      'resolved': { backgroundColor: '#4CAF50', color: '#fff' }, // green
      'disputed': { backgroundColor: '#FF5722', color: '#fff' } // red/orange
    };
    return styleMap[status] || { backgroundColor: '#888', color: '#fff' };
  };

  const isMyReport = (clusterId) => myReportIds.includes(clusterId);
  return (
    <div className="neighborhood-feed-container">
      <div className="neighborhood-feed-content-wrapper">
        <div className="feed-header">
          <div>
            <h1 className="feed-title">📍 What's Happening Nearby</h1>
            <p className="feed-locality">{selectedLocalityName}</p>
          </div>
          <button 
            className="area-insights-btn"
            onClick={onViewHeatmap}
            title="View area heatmap and insights"
          >
            📊 Area Insights
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading-message">
            <div className="spinner"></div>
            <span>Loading reports...</span>
          </div>
        ) : clusters.length === 0 ? (
          <div className="empty-state">
            <p>No reports yet in this locality.</p>
            <p style={{ marginTop: '8px' }}>Be the first to report an issue! 📍</p>
          </div>
        ) : (
          <div className="clusters-list">
            {clusters.map(cluster => {
              const isMine = isMyReport(cluster.id);
              const status = cluster.status || 'open'; // Default to 'open' if status is missing
              return (
                <div
                  key={cluster.id}
                  className="feed-card"
                  onClick={() => onClusterClick(cluster.id)}
                >
                  <div className="card-header">
                    <div className="category-info">
                      <span className="category-icon">{getCategoryIcon(cluster.category)}</span>
                      <span className="category-label">{categoryInfo[cluster.category]?.label || 'Other'}</span>
                    </div>
                    <div className="badge-container">
                      {isMine ? (
                        <span className="badge badge-my-report">My Report</span>
                      ) : (
                        <span className="badge" style={getStatusBadgeStyle(status)}>
                          {getStatusLabel(status)}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="card-description">
                    {cluster.description || cluster.categories?.[0]?.description || 'No description'}
                  </p>

                  <div className="card-meta">
                    <span>{formatDaysOpen(cluster.created_at)}</span>
                    <span>·</span>
                    <span>{cluster.corroboration_count} confirmed</span>
                    {cluster.time_of_day_tag && cluster.category === 'feels_unsafe' && (
                      <>
                        <span>·</span>
                        <span>{cluster.time_of_day_tag === 'night' ? '🌙 night' : '☀️ day'}</span>
                      </>
                    )}
                  </div>

                  {!isMine && (
                    <button
                      className="btn-secondary"
                      onClick={(e) => handleConfirm(e, cluster.id)}
                      disabled={confirmLoading && confirmingId === cluster.id}
                      style={{ width: '100%', fontSize: '14px', padding: '10px' }}
                    >
                      {confirmLoading && confirmingId === cluster.id ? (
                        <>
                          <div className="spinner" style={{ display: 'inline-block', marginRight: '8px' }}></div>
                          Confirming...
                        </>
                      ) : (
                        '✓ I see this too'
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button
        className="fab fab-expanded"
        onClick={onCreateReport}
        title="Create new report"
      >
        ➕ Report Issue
      </button>
    </div>
  );

}
