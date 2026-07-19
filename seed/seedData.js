const Locality = require('../models/Locality');
const Cluster = require('../models/Cluster');
const Evidence = require('../models/Evidence');
const Ticket = require('../models/Ticket');
const User = require('../models/User');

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

async function seedData() {
  console.log('Seeding database...');

  try {
    // Get or create default user (for evidence purposes)
    let defaultUser = await User.findByPhone('+919876543210');
    if (!defaultUser) {
      defaultUser = await User.create('+919876543210', 1);
      console.log('Created default user:', defaultUser);
    } else {
      console.log('Default user already exists:', defaultUser);
    }

    // Get or create localities
    let localities = await Locality.findAll();
    if (localities.length === 0) {
      localities = await Promise.all([
        Locality.create('Koramangala', 12.9352, 77.6245),
        Locality.create('Indiranagar', 13.0011, 77.6419),
        Locality.create('HSR Layout', 12.9273, 77.6345),
        Locality.create('Jayanagar', 12.9352, 77.5920)
      ]);
      console.log('Created', localities.length, 'localities');
    } else {
      console.log('Localities already exist:', localities.length);
    }

    // Sample clusters data - spread across categories and time ranges
    const clusterData = [
      // Koramangala clusters
      {
        localityId: 1,
        category: 'pothole',
        description: 'Large pothole near Koramangala 5th Block intersection',
        latitude: 12.9352,
        longitude: 77.6245,
        corroborations: 8,
        daysOld: 45,
        evidenceCount: 2,
        timeOfDay: 'day'
      },
      {
        localityId: 1,
        category: 'garbage',
        description: 'Overflowing garbage bins on Street 1',
        latitude: 12.9360,
        longitude: 77.6250,
        corroborations: 5,
        daysOld: 12,
        evidenceCount: 2,
        timeOfDay: 'day'
      },
      {
        localityId: 1,
        category: 'feels_unsafe',
        description: 'Stray dogs gathering at night near market',
        latitude: 12.9355,
        longitude: 77.6255,
        corroborations: 3,
        daysOld: 8,
        evidenceCount: 2,
        timeOfDay: 'night'
      },
      {
        localityId: 1,
        category: 'streetlight',
        description: 'Street lights not working near ATM',
        latitude: 12.9348,
        longitude: 77.6240,
        corroborations: 4,
        daysOld: 20,
        evidenceCount: 1,
        timeOfDay: 'night'
      },
      {
        localityId: 1,
        category: 'footpath_encroachment',
        description: 'Temporary structures blocking walkway',
        latitude: 12.9365,
        longitude: 77.6260,
        corroborations: 2,
        daysOld: 35,
        evidenceCount: 1,
        timeOfDay: 'day'
      },

      // Indiranagar clusters
      {
        localityId: 2,
        category: 'drainage',
        description: 'Stagnant water pooling at junction',
        latitude: 13.0011,
        longitude: 77.6419,
        corroborations: 12,
        daysOld: 60,
        evidenceCount: 3,
        timeOfDay: 'day'
      },
      {
        localityId: 2,
        category: 'pothole',
        description: 'Multiple potholes on main road',
        latitude: 13.0015,
        longitude: 77.6425,
        corroborations: 7,
        daysOld: 30,
        evidenceCount: 2,
        timeOfDay: 'day'
      },
      {
        localityId: 2,
        category: 'feels_unsafe',
        description: 'Suspicious activity reported late evening',
        latitude: 13.0008,
        longitude: 77.6410,
        corroborations: 2,
        daysOld: 5,
        evidenceCount: 1,
        timeOfDay: 'night'
      },
      {
        localityId: 2,
        category: 'garbage',
        description: 'Waste management issue near bus stop',
        latitude: 13.0020,
        longitude: 77.6430,
        corroborations: 3,
        daysOld: 10,
        evidenceCount: 1,
        timeOfDay: 'day'
      },

      // HSR Layout clusters
      {
        localityId: 3,
        category: 'streetlight',
        description: 'Damaged light poles on 27th Main',
        latitude: 12.9273,
        longitude: 77.6345,
        corroborations: 6,
        daysOld: 25,
        evidenceCount: 2,
        timeOfDay: 'night'
      },
      {
        localityId: 3,
        category: 'pothole',
        description: 'Dangerous pothole causing vehicle damage',
        latitude: 12.9280,
        longitude: 77.6350,
        corroborations: 9,
        daysOld: 50,
        evidenceCount: 2,
        timeOfDay: 'day'
      },
      {
        localityId: 3,
        category: 'footpath_encroachment',
        description: 'Unauthorized kiosk blocking sidewalk',
        latitude: 12.9270,
        longitude: 77.6340,
        corroborations: 4,
        daysOld: 15,
        evidenceCount: 1,
        timeOfDay: 'day'
      },
      {
        localityId: 3,
        category: 'drainage',
        description: 'Sewage overflow affecting street',
        latitude: 12.9275,
        longitude: 77.6355,
        corroborations: 5,
        daysOld: 40,
        evidenceCount: 2,
        timeOfDay: 'day'
      },
      {
        localityId: 3,
        category: 'feels_unsafe',
        description: 'Poor lighting and criminal activity at night',
        latitude: 12.9265,
        longitude: 77.6335,
        corroborations: 4,
        daysOld: 3,
        evidenceCount: 2,
        timeOfDay: 'night'
      },

      // Jayanagar clusters
      {
        localityId: 4,
        category: 'garbage',
        description: 'Littered area near park entrance',
        latitude: 12.9352,
        longitude: 77.5920,
        corroborations: 2,
        daysOld: 7,
        evidenceCount: 1,
        timeOfDay: 'day'
      },
      {
        localityId: 4,
        category: 'pothole',
        description: 'Pothole on commercial street',
        latitude: 12.9360,
        longitude: 77.5925,
        corroborations: 6,
        daysOld: 28,
        evidenceCount: 2,
        timeOfDay: 'day'
      },
      {
        localityId: 4,
        category: 'other',
        description: 'Miscellaneous infrastructure issue',
        latitude: 12.9355,
        longitude: 77.5915,
        corroborations: 1,
        daysOld: 2,
        evidenceCount: 1,
        timeOfDay: 'day'
      },
      {
        localityId: 4,
        category: 'streetlight',
        description: 'Non-functional street lamp',
        latitude: 12.9345,
        longitude: 77.5930,
        corroborations: 3,
        daysOld: 18,
        evidenceCount: 1,
        timeOfDay: 'night'
      }
    ];

    // Create clusters and associated evidence + tickets (only if not already done)
    let existingClusters = await Cluster.findByLocalityId(1);
    if (existingClusters && existingClusters.length > 0) {
      console.log('Clusters already seeded. Skipping cluster creation.');
      console.log('Database seeding complete!');
      return;
    }

    for (const data of clusterData) {
      // Calculate created_at based on daysOld
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - data.daysOld);

      const cluster = await Cluster.create(
        data.localityId,
        data.category,
        data.description,
        data.latitude,
        data.longitude
      );

      // Update corroboration count if > 1
      if (data.corroborations > 1) {
        const db = require('../models/database').getDatabase();
        await new Promise((resolve, reject) => {
          db.run(
            `UPDATE clusters 
             SET corroboration_count = ?, 
                 created_at = ?,
                 last_confirmed_at = ?
             WHERE id = ?`,
            [data.corroborations, createdAt.toISOString(), createdAt.toISOString(), cluster.id],
            (err) => {
              if (err) reject(err);
              else resolve();
            }
          );
        });
      }

      // Create evidence entries
      for (let i = 0; i < data.evidenceCount; i++) {
        await Evidence.create(
          cluster.id,
          defaultUser.id,
          `https://placeholder.com/evidence-${cluster.id}-${i}.jpg`,
          data.timeOfDay
        );
      }

      // Create ticket if not feels_unsafe
      if (data.category !== 'feels_unsafe') {
        const routing = ROUTING_TABLE[data.category];
        if (routing) {
          await Ticket.create(
            cluster.id,
            data.category,
            routing.authority,
            routing.channel
          );
        }
      }

      console.log(`Created cluster: ${data.description}`);
    }

    console.log('Database seeding complete!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

module.exports = { seedData };
