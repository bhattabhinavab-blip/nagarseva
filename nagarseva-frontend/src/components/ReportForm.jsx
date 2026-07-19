import { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { api } from '../services/api';
import { categoryInfo } from '../utils/helpers';
import './ReportForm.css';

export default function ReportForm({ onBack, onSuccess }) {
  const { selectedLocality, selectedLocalityName, selectedLatitude, selectedLongitude } = useContext(AppContext);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('day');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhoto(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!category) {
      setError('Please select a category');
      return;
    }
    if (!description.trim()) {
      setError('Please describe the issue');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      // Use selected coordinates if available, otherwise use defaults
      const lat = selectedLatitude !== null ? selectedLatitude : 12.9352;
      const lng = selectedLongitude !== null ? selectedLongitude : 77.6245;

      const payload = {
        phone: '+919999999999',
        locality_id: selectedLocality,
        category,
        description,
        latitude: lat,
        longitude: lng,
        photo_url: photo ? 'photo_attached' : 'https://example.com/placeholder.jpg'
      };

      if (category === 'feels_unsafe') {
        payload.time_of_day_tag = timeOfDay;
      }

      setSuccess('Checking for similar reports nearby...');

      const result = await api.createReport(payload);

      if (result.matched) {
        setSuccess(`✓ Matched! You're now one of ${result.corroboration_count} people confirming this issue.`);
        setTimeout(() => {
          onSuccess(result);
        }, 1500);
      } else {
        // Store new report cluster_id in localStorage
        const clusterId = result.cluster?.id || result.id;
        const stored = localStorage.getItem('myReportIds');
        let myReports = [];
        try {
          myReports = stored ? JSON.parse(stored) : [];
        } catch (e) {
          console.error('Failed to parse myReportIds:', e);
        }
        if (!myReports.includes(clusterId)) {
          myReports.push(clusterId);
          localStorage.setItem('myReportIds', JSON.stringify(myReports));
        }

        setSuccess('✓ New report created! Adding to neighborhood feed.');
        setTimeout(() => {
          onSuccess(result);
        }, 1500);
      }

    } catch (err) {
      setError(err.message || 'Failed to create report');
      setSuccess(null);
    } finally {
      setLoading(false);
    }
  };

  const categories = Object.entries(categoryInfo).map(([key, val]) => ({ key, ...val }));

  return (
    <div className="report-form-container">
      {/* Animated gradient background */}
      <div className="report-form-bg"></div>

      {/* Decorative cloud blobs */}
      <div className="report-form-blob blob-1"></div>
      <div className="report-form-blob blob-2"></div>
      <div className="report-form-blob blob-3"></div>
      <div className="report-form-blob blob-4"></div>
      <div className="report-form-blob blob-5"></div>
      <div className="report-form-blob blob-6"></div>

      {/* Back button - top left */}
      <button onClick={onBack} className="back-button-topLeft">
        ← Back
      </button>

      {/* Content card */}
      <div className="report-form-card">
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: '700', color: '#1a1a1a' }}>Report an Issue</h2>
          <p style={{ fontSize: '14px', color: '#666', margin: '8px 0 0 0' }}>
            Locality: <strong>{selectedLocalityName}</strong>
          </p>
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600' }}>
              What's the issue?
            </label>
            <div className="chip-group">
              {categories.map(cat => (
                <button
                  key={cat.key}
                  type="button"
                  className={`chip ${category === cat.key ? 'selected' : ''}`}
                  onClick={() => setCategory(cat.key)}
                >
                  <span style={{ fontSize: '20px', display: 'block', marginBottom: '4px' }}>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {category === 'feels_unsafe' && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600' }}>
                When did you feel unsafe?
              </label>
              <div className="toggle-group">
                <button
                  type="button"
                  className={`toggle-btn ${timeOfDay === 'day' ? 'active' : ''}`}
                  onClick={() => setTimeOfDay('day')}
                >
                  ☀️ Day
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${timeOfDay === 'night' ? 'active' : ''}`}
                  onClick={() => setTimeOfDay('night')}
                >
                  🌙 Night
                </button>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Describe the issue
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Be specific: location, what you see, any photos..."
              maxLength={500}
            />
            <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
              {description.length}/500
            </p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Add a photo (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ padding: '8px' }}
            />
            {photo && (
              <img
                src={photo}
                alt="Preview"
                style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px', marginTop: '12px' }}
              />
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '14px' }}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ display: 'inline-block', marginRight: '8px' }}></div>
                Submitting...
              </>
            ) : (
              'Submit Report'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
