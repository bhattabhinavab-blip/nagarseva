const express = require('express');
const router = express.Router();
const Cluster = require('../models/Cluster');
const Evidence = require('../models/Evidence');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const Locality = require('../models/Locality');
const { checkAndHandleDuplicate } = require('../services/duplicateDetector');

// Authority routing table
const ROUTING_TABLE = {
  pothole: { authority: 'Municipal Roads Dept', channel: 'Portal API' },
  drainage: { authority: 'Drainage/Stormwater Dept', channel: 'Portal API' },
  garbage: { authority: 'Sanitation Dept', channel: 'WhatsApp' },
  streetlight: { authority: 'Electrical Dept', channel: 'Email' },
  footpath_encroachment: { authority: 'Ward Office', channel: 'Email' },
  feels_unsafe: null, // NO TICKET
  other: { authority: 'Ward Office', channel: 'Email' }
};

// POST /api/reports — create new report with AI duplicate detection
router.post('/reports', async (req, res) => {
  try {
    const {
      phone,
      locality_id,
      category,
      description,
      latitude,
      longitude,
      photo_url,
      time_of_day
    } = req.body;

    // Validate required fields
    if (!phone || !locality_id || !category || !description || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: phone, locality_id, category, description, latitude, longitude'
      });
    }

    // Validate category
    if (!ROUTING_TABLE.hasOwnProperty(category)) {
      return res.status(400).json({
        error: 'Invalid category. Must be one of: ' + Object.keys(ROUTING_TABLE).join(', ')
      });
    }

    // Get or create user
    let user = await User.findByPhone(phone);
    if (!user) {
      user = await User.create(phone, locality_id);
    }

    // Verify locality exists
    const locality = await Locality.findById(locality_id);
    if (!locality) {
      return res.status(404).json({ error: 'Locality not found' });
    }

    // *** MODULE 2: AI DUPLICATE DETECTION ***
    console.log(`[REPORT] New report: "${description}" at (${latitude}, ${longitude}), category ${category}`);
    const duplicateCheck = await checkAndHandleDuplicate(latitude, longitude, category, description);

    let clusterId, isMatched, corroborationCount;

    if (duplicateCheck.matched && duplicateCheck.clusterId) {
      // Duplicate detected - add as corroboration to existing cluster
      console.log(`[MATCH] Report matched to cluster ${duplicateCheck.clusterId}`);
      
      clusterId = duplicateCheck.clusterId;
      isMatched = true;

      // Create evidence entry
      const evidence = await Evidence.create(
        clusterId,
        user.id,
        photo_url || null,
        time_of_day || null
      );

      // Increment corroboration count
      await Cluster.incrementCorroboration(clusterId);

      // Fetch updated cluster
      const updatedCluster = await Cluster.findById(clusterId);
      corroborationCount = updatedCluster.corroboration_count;

      return res.status(200).json({
        success: true,
        matched: true,
        cluster_id: clusterId,
        corroboration_count: corroborationCount,
        message: `Matched to existing issue! You're now one of ${corroborationCount} people who've confirmed this.`,
        evidence: {
          id: evidence.id,
          photo_url: evidence.photo_url,
          time_of_day: evidence.time_of_day
        }
      });
    }

    // No match - create new cluster
    console.log('[NEW] No duplicate detected, creating new cluster');
    const cluster = await Cluster.create(
      locality_id,
      category,
      description,
      latitude,
      longitude
    );

    // Create evidence
    const evidence = await Evidence.create(
      cluster.id,
      user.id,
      photo_url || null,
      time_of_day || null
    );

    // Create ticket if not feels_unsafe
    let ticket = null;
    if (category !== 'feels_unsafe') {
      const routing = ROUTING_TABLE[category];
      if (routing) {
        ticket = await Ticket.create(
          cluster.id,
          category,
          routing.authority,
          routing.channel
        );
      }
    }

    return res.status(201).json({
      success: true,
      matched: false,
      cluster: {
        id: cluster.id,
        locality_id: cluster.locality_id,
        category: cluster.category,
        description: cluster.description,
        latitude: cluster.latitude,
        longitude: cluster.longitude,
        corroboration_count: cluster.corroboration_count,
        created_at: cluster.created_at
      },
      evidence: {
        id: evidence.id,
        photo_url: evidence.photo_url,
        time_of_day: evidence.time_of_day,
        created_at: evidence.created_at
      },
      ticket: ticket,
      message: 'New report created.'
    });
  } catch (error) {
    console.error('Error creating report:', error.message, error.stack);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message
    });
  }
});

module.exports = router;

