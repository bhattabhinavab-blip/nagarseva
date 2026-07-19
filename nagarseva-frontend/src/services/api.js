const API_BASE = 'http://localhost:3000/api';

export const api = {
  getLocalities: async () => {
    const res = await fetch(`${API_BASE}/localities`);
    if (!res.ok) throw new Error('Failed to fetch localities');
    return res.json();
  },

  getClusters: async (localityId) => {
    const res = await fetch(`${API_BASE}/clusters?locality_id=${localityId}`);
    if (!res.ok) throw new Error('Failed to fetch clusters');
    return res.json();
  },

  getNearbyClusters: async (lat, lng, radius = 50) => {
    const res = await fetch(`${API_BASE}/clusters/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
    if (!res.ok) throw new Error('Failed to fetch nearby clusters');
    return res.json();
  },

  getCluster: async (clusterId) => {
    const res = await fetch(`${API_BASE}/clusters/${clusterId}`);
    if (!res.ok) throw new Error('Failed to fetch cluster');
    return res.json();
  },

  createReport: async (data) => {
    const res = await fetch(`${API_BASE}/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to create report');
    }
    return res.json();
  },

  confirmReport: async (clusterId, data) => {
    const res = await fetch(`${API_BASE}/clusters/${clusterId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to confirm report');
    return res.json();
  },

  getAllClusters: async () => {
    const res = await fetch(`${API_BASE}/clusters/all`);
    if (!res.ok) throw new Error('Failed to fetch all clusters');
    return res.json();
  },

  // Search locations via OpenStreetMap Nominatim API
  searchLocation: async (query) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&countrycodes=in`,
      {
        headers: {
          'User-Agent': 'NagarSeva-Hackathon-App'
        }
      }
    );
    if (!res.ok) throw new Error('Failed to search locations');
    return res.json();
  }
};

