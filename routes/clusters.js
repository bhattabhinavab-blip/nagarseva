const express = require('express');
const router = express.Router();
const Cluster = require('../models/Cluster');
const Evidence = require('../models/Evidence');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const { filterClustersInRadius } = require('../utils/distance');

// GET /api/clusters?locality_id=X — sorted by (corroboration_count × days_open) descending
router.get('/clusters', async (req, res) => {
  try {
    const { locality_id } = req.query;

    if (!locality_id) {
      return res.status(400).json({ error: 'locality_id query parameter is required' });
    }

    const clusters = await Cluster.findByLocalityId(locality_id);

    // Calculate priority score for each cluster (corroboration_count × days_open)
    const clustersWithScore = clusters.map((cluster) => {
      const createdAt = new Date(cluster.created_at);
      const now = new Date();
      const daysOpen = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24)) + 1;
      const score = cluster.corroboration_count * daysOpen;

      return {
        ...cluster,
        score
      };
    });

    // Sort by score descending
    clustersWithScore.sort((a, b) => b.score - a.score);

    // Remove the score from the response
    const response = clustersWithScore.map(({ score, ...rest }) => rest);

    return res.json({
      success: true,
      count: response.length,
      clusters: response
    });
  } catch (error) {
    console.error('Error fetching clusters:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/clusters/nearby?lat=X&lng=Y&radius=50 — clusters within radius meters, sorted by priority score
router.get('/clusters/nearby', async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ error: 'lat and lng query parameters are required' });
    }

    const centerLat = parseFloat(lat);
    const centerLng = parseFloat(lng);
    const radiusMeters = parseInt(radius, 10) || 50; // Default 50m

    if (isNaN(centerLat) || isNaN(centerLng) || isNaN(radiusMeters)) {
      return res.status(400).json({ error: 'lat, lng, and radius must be valid numbers' });
    }

    // Get all clusters (will filter by radius)
    // Get all clusters (will filter by radius)
    const db = require('../models/database').getDatabase();
    const allClusters = await new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          c.id, 
          c.locality_id, 
          l.name as locality_name,
          c.category, 
          c.description, 
          c.latitude, 
          c.longitude, 
          c.corroboration_count, 
          c.created_at, 
          c.updated_at,
          c.last_confirmed_at,
          COALESCE((SELECT status FROM tickets WHERE cluster_id = c.id ORDER BY updated_at DESC LIMIT 1), 'open') as status
         FROM clusters c
         JOIN localities l ON c.locality_id = l.id
         ORDER BY c.updated_at DESC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });

    // Filter clusters within radius
    const nearbyClusters = filterClustersInRadius(
      allClusters,
      centerLat,
      centerLng,
      radiusMeters
    );

    // Calculate priority score for each cluster (corroboration_count × days_open)
    const clustersWithScore = nearbyClusters.map((cluster) => {
      const createdAt = new Date(cluster.created_at);
      const now = new Date();
      const daysOpen = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24)) + 1;
      const score = cluster.corroboration_count * daysOpen;

      return {
        ...cluster,
        score
      };
    });

    // Sort by score descending
    clustersWithScore.sort((a, b) => b.score - a.score);

    // Remove the score from the response
    const response = clustersWithScore.map(({ score, ...rest }) => rest);

    return res.json({
      success: true,
      count: response.length,
      lat: centerLat,
      lng: centerLng,
      radius: radiusMeters,
      clusters: response
    });
  } catch (error) {
    console.error('Error fetching nearby clusters:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/clusters/all — all clusters across ALL localities with locality name
router.get('/clusters/all', async (req, res) => {
  try {
    const db = require('../models/database').getDatabase();
    
    // Query: join clusters with localities to include locality_name
    const clusters = await new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          c.id, 
          c.locality_id, 
          l.name as locality_name,
          c.category, 
          c.description, 
          c.latitude, 
          c.longitude, 
          c.corroboration_count, 
          c.created_at, 
          c.updated_at,
          c.last_confirmed_at,
          COALESCE(t.status, 'open') as status
         FROM clusters c
         JOIN localities l ON c.locality_id = l.id
         LEFT JOIN tickets t ON c.id = t.cluster_id
         ORDER BY c.updated_at DESC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );

    });

    return res.json({
      success: true,
      count: clusters.length,
      clusters
    });
  } catch (error) {
    console.error('Error fetching all clusters:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


// GET /api/clusters/:id — single cluster with Evidence + Ticket
router.get('/clusters/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const cluster = await Cluster.findById(id);
    if (!cluster) {
      return res.status(404).json({ error: 'Cluster not found' });
    }

    const evidence = await Evidence.findByClusterId(id);
    const ticket = await Ticket.findByClusterId(id);

    return res.json({
      success: true,
      cluster,
      evidence,
      ticket
    });
  } catch (error) {
    console.error('Error fetching cluster:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});



// POST /api/clusters/:id/confirm — corroboration (adds Evidence, increments count, updates last_confirmed_at)
router.post('/clusters/:id/confirm', async (req, res) => {
  try {
    const { id } = req.params;
    const { phone, locality_id, photo_url, time_of_day } = req.body;

    if (!phone || !locality_id) {
      return res.status(400).json({
        error: 'Missing required fields: phone, locality_id'
      });
    }

    // Verify cluster exists
    const cluster = await Cluster.findById(id);
    if (!cluster) {
      return res.status(404).json({ error: 'Cluster not found' });
    }

    // Get or create user
    let user = await User.findByPhone(phone);
    if (!user) {
      user = await User.create(phone, locality_id);
    }

    // Create evidence
    const evidence = await Evidence.create(
      cluster.id,
      user.id,
      photo_url || null,
      time_of_day || null
    );

    // Increment corroboration count
    await Cluster.incrementCorroboration(cluster.id);

    // Fetch updated cluster
    const updatedCluster = await Cluster.findById(cluster.id);

    return res.json({
      success: true,
      message: 'Corroboration confirmed',
      cluster: updatedCluster,
      evidence
    });
  } catch (error) {
    console.error('Error confirming corroboration:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;


