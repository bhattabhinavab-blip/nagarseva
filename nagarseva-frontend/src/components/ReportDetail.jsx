import { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { api } from '../services/api';
import { categoryInfo, statusColors, formatDaysOpen, getCategoryIcon } from '../utils/helpers';
import './ReportDetail.css';

// Authority mapping for Bengaluru (BBMP dissolved Sept 2025, replaced by GBA)
const AUTHORITY_MAP = {
  pothole: 'Ticket created with GBA Road Infrastructure Department',
  drainage: 'Ticket created with GBA Storm Water Drain (SWD) Department',
  garbage: 'Ticket created with GBA Solid Waste Management',
  street_light: 'Ticket created with BESCOM',
  footpath_encroachment: 'Ticket created with GBA Ward Office',
  other: 'Ticket created with GBA Ward Office',
  feels_unsafe: 'Flagged for Vanitha Sahayavani — Bengaluru City Police Women\'s Safety Cell'
};

function getAuthorityForCategory(category) {
  return AUTHORITY_MAP[category] || AUTHORITY_MAP.other;
}

// Determine box styling based on category
function getAuthorityBoxStyle(category) {
  if (category === 'feels_unsafe') {
    return {
      background: '#FFEBEE',
      color: '#C62828',
      isSafety: true
    };
  }
  // Ticket-created categories
  return {
    background: '#E8F5E9',
    color: '#2E7D32',
    isSafety: false
  };
}



export default function ReportDetail({ clusterId, reportCreationInfo, onBack }) {
  const { selectedLocality } = useContext(AppContext);
  const [cluster, setCluster] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    if (clusterId) {
      fetchCluster();
    }
  }, [clusterId]);

  const fetchCluster = async () => {
    try {
      setLoading(true);
      const data = await api.getCluster(clusterId);
      setCluster(data.cluster || data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    try {
      setConfirmLoading(true);
      await api.confirmReport(clusterId, {
        phone: '+919999999999',
        locality_id: selectedLocality,
        photo_url: 'https://example.com/confirmed.jpg'
      });
      // Update local state
      setCluster({
        ...cluster,
        corroboration_count: (cluster.corroboration_count || 0) + 1
      });
    } catch (err) {
      alert('Error confirming report: ' + err.message);
    } finally {
      setConfirmLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '16px', textAlign: 'center' }}>
        <div className="loading-message">
          <div className="spinner"></div>
          <span>Loading report details...</span>
        </div>
      </div>
    );
  }

  if (error || !cluster) {
    return (
      <div style={{ padding: '16px' }}>
        <button className="btn-secondary" onClick={onBack} style={{ marginBottom: '16px' }}>
          ← Back
        </button>
        <div className="error-message">{error || 'Report not found'}</div>
      </div>
    );
  }

  // Check if this is a newly created report (not a previous match/corroboration)
  const isNewReport = reportCreationInfo && !reportCreationInfo.matched;
  const authority = isNewReport ? getAuthorityForCategory(cluster.category) : null;
  // NEW REPORT CONFIRMATION SCREEN
  if (isNewReport) {
    const boxStyle = getAuthorityBoxStyle(cluster.category);
    const categoryIcon = getCategoryIcon(cluster.category);
    
    return (
      <div className="report-detail-container">
        {/* Animated gradient background */}
        <div className="report-detail-bg"></div>

        {/* Decorative cloud blobs */}
        <div className="report-detail-blob blob-1"></div>
        <div className="report-detail-blob blob-2"></div>
        <div className="report-detail-blob blob-3"></div>
        <div className="report-detail-blob blob-4"></div>
        <div className="report-detail-blob blob-5"></div>
        <div className="report-detail-blob blob-6"></div>

        {/* Content card */}
        <div className="report-detail-card confirmation-card">
          {/* Checkmark icon */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '80px',
              height: '80px',
              margin: '0 auto',
              background: '#4CAF50',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px',
              color: 'white'
            }}>
              ✓
            </div>
          </div>

          {/* Heading */}
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: '#1a1a1a',
            textAlign: 'center',
            margin: '0 0 12px 0'
          }}>
            Issue Reported Successfully
          </h1>

          {/* Subtext */}
          <p style={{
            fontSize: '16px',
            color: '#666',
            textAlign: 'center',
            margin: '0 0 24px 0'
          }}>
            Thank you for making your city better.
          </p>

          {/* Quote */}
          <p style={{
            fontSize: '14px',
            fontStyle: 'italic',
            color: '#999',
            textAlign: 'center',
            margin: '0 0 28px 0',
            borderTop: '1px solid #E8E8E8',
            borderBottom: '1px solid #E8E8E8',
            paddingTop: '20px',
            paddingBottom: '20px'
          }}>
            "We can't improve what we don't measure."
          </p>

          {/* Authority attribution */}
          <div style={{
            marginBottom: '28px',
            padding: '16px',
            background: boxStyle.background,
            borderRadius: '8px',
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              alignItems: boxStyle.isSafety ? 'flex-start' : 'center',
              gap: '12px'
            }}>
              <span style={{
                fontSize: '28px',
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0
              }}>
                {categoryIcon}
              </span>
              <div>
                <p style={{
                  fontSize: '15px',
                  fontWeight: '600',
                  color: boxStyle.color,
                  margin: '0 0 4px 0'
                }}>
                  {authority}
                </p>
                {boxStyle.isSafety && (
                  <p style={{
                    fontSize: '12px',
                    color: boxStyle.color,
                    margin: '0',
                    opacity: 0.85,
                    lineHeight: '1.4'
                  }}>
                    This helps map unsafe areas for the community. For immediate danger, call 112 or Namma 100.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* View all reports button */}
          <button
            className="btn-primary"
            onClick={onBack}
            style={{ width: '100%', padding: '14px' }}
          >
            📍 View all reports near you
          </button>
        </div>
      </div>
    );
  }



  // EXISTING/MATCHED REPORT VIEW (keep original)
  return (
    <div style={{ padding: '16px' }}>
      <button className="btn-secondary" onClick={onBack} style={{ marginBottom: '16px' }}>
        ← Back
      </button>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span style={{ fontSize: '24px' }}>{getCategoryIcon(cluster.category)}</span>
          <h1 style={{ fontSize: '22px' }}>{categoryInfo[cluster.category]?.label || 'Other'}</h1>
        </div>

        <div
          className="status-badge"
          style={{
            backgroundColor: statusColors[cluster.status] || '#888',
            marginBottom: '12px'
          }}
        >
          {cluster.status}
        </div>

        <div style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>
          <p>{formatDaysOpen(cluster.created_at)} · {cluster.corroboration_count} confirmed</p>
          {cluster.time_of_day_tag && cluster.category === 'feels_unsafe' && (
            <p>{cluster.time_of_day_tag === 'night' ? '🌙 Night report' : '☀️ Day report'}</p>
          )}
        </div>
      </div>

      {/* Evidence List */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>Reports from community ({cluster.evidence?.length || 0})</h2>
        {cluster.evidence && cluster.evidence.length > 0 ? (
          cluster.evidence.map((evidence, idx) => (
            <div key={evidence.id} className="evidence-item">
              {evidence.photo_url && (
                <img
                  src={evidence.photo_url}
                  alt="Evidence"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <p>{evidence.description || 'No description'}</p>
              <div className="evidence-meta">
                Report #{idx + 1} · {new Date(evidence.created_at).toLocaleDateString()}
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: '#999', fontSize: '14px' }}>No evidence submitted yet</p>
        )}
      </div>

      {/* Ticket Info */}
      {cluster.ticket && (
        <div style={{ marginBottom: '20px', backgroundColor: '#f9f9f9', padding: '12px', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '16px', marginBottom: '8px' }}>Assigned Authority</h2>
          <p style={{ fontSize: '14px', marginBottom: '4px' }}>
            <strong>Department:</strong> {cluster.ticket.authority}
          </p>
          <p style={{ fontSize: '14px', marginBottom: '4px' }}>
            <strong>Channel:</strong> {cluster.ticket.channel}
          </p>
          <p style={{ fontSize: '14px' }}>
            <strong>Status:</strong> {cluster.ticket.status}
          </p>
        </div>
      )}

      {/* Confirm Button */}
      <button
        className="btn-primary"
        onClick={handleConfirm}
        disabled={confirmLoading}
        style={{ width: '100%', padding: '14px', marginBottom: '12px' }}
      >
        {confirmLoading ? (
          <>
            <div className="spinner" style={{ display: 'inline-block', marginRight: '8px' }}></div>
            Confirming...
          </>
        ) : (
          '✓ I see this too'
        )}
      </button>

      {/* View All Reports Button */}
      <button
        className="btn-secondary"
        onClick={onBack}
        style={{ width: '100%', padding: '14px' }}
      >
        📍 View all reports near you
      </button>
    </div>
  );
}
