const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const { initializeSchema } = require('./models/database');
const { seedData } = require('./seed/seedData');

const reportRoutes = require('./routes/reports');
const clusterRoutes = require('./routes/clusters');
const localityRoutes = require('./routes/localities');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


// Serve React frontend as static files
app.use(express.static(path.join(__dirname, 'nagarseva-frontend/dist')));

// Routes
app.use('/api', reportRoutes);
app.use('/api', clusterRoutes);
app.use('/api', localityRoutes);

// Root route - serve index.html explicitly
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'nagarseva-frontend/dist/index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Catch-all: serve React app for all non-API routes (enables React Router)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'nagarseva-frontend/dist/index.html'));
});

// Error handler (last)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Initialize database and start server
async function start() {
  try {
    console.log('Initializing database schema...');
    await initializeSchema();
    console.log('Schema initialized');

    // Check if we should seed data (first run or when explicitly requested)
    const shouldSeed = process.argv.includes('--seed') || process.env.SEED === 'true';
    if (shouldSeed) {
      console.log('Running seed data...');
      await seedData();
    }

    app.listen(PORT, () => {
      console.log(`🌍 NagarSeva server listening on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`📍 Available endpoints:`);
      console.log(`   POST   /api/reports`);
      console.log(`   GET    /api/clusters?locality_id=X`);
      console.log(`   GET    /api/clusters/nearby?lat=X&lng=Y&radius=50`);
      console.log(`   GET    /api/clusters/:id`);
      console.log(`   POST   /api/clusters/:id/confirm`);
      console.log(`   GET    /api/localities`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
