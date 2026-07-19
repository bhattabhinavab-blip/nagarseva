const express = require('express');
const router = express.Router();
const Locality = require('../models/Locality');

// GET /api/localities — return seed list
router.get('/localities', async (req, res) => {
  try {
    const localities = await Locality.findAll();

    return res.json({
      success: true,
      count: localities.length,
      localities
    });
  } catch (error) {
    console.error('Error fetching localities:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
