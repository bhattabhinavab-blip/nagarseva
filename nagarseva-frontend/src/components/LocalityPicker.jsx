import { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { api } from '../services/api';

export default function LocalityPicker({ onSelectLocality }) {
  const { setSelectedLocality, setSelectedLocalityName } = useContext(AppContext);
  const [localities, setLocalities] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLocalities();
  }, []);

  const fetchLocalities = async () => {
    try {
      const data = await api.getLocalities();
      setLocalities(data.localities || []);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };


  const handleContinue = () => {
    if (!selected) {
      setError('Please select a locality');
      return;
    }
    const locality = localities.find(l => l.id.toString() === selected);
    setSelectedLocality(parseInt(selected));
    setSelectedLocalityName(locality.name);
    onSelectLocality();
  };

  return (
    <div style={{ padding: '40px 20px', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <h1 style={{ marginBottom: '12px', color: '#333' }}>🏘️ NagarSeva</h1>
      <p style={{ fontSize: '14px', color: '#666', marginBottom: '30px' }}>Report civic issues, back your neighbors, hold your city accountable.</p>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading-message">
          <div className="spinner"></div>
          <span>Loading localities...</span>
        </div>
      ) : (
        <>
          <label style={{ display: 'block', marginBottom: '12px', textAlign: 'left', fontWeight: '600' }}>
            Select your locality
          </label>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            style={{ marginBottom: '24px' }}
          >
            <option value="">Choose a locality...</option>
            {localities.map(locality => (
              <option key={locality.id} value={locality.id}>
                {locality.name} ({locality.ward_name})
              </option>
            ))}
          </select>

          <button className="btn-primary" onClick={handleContinue} style={{ width: '100%', padding: '14px' }}>
            Continue →
          </button>
        </>
      )}
    </div>
  );
}
