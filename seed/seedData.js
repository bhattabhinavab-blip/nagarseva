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

function seedData() {
  console.log('Seeding database...');

  try {
    // Get or create default user (for evidence purposes)
    let defaultUser = User.findByUsername('default_civic');
    if (!defaultUser) {
      defaultUser = User.create('default_civic', 'default@nagarseva.in');
      console.log('Created default user:', defaultUser);
    } else {
      console.log('Default user already exists:', defaultUser);
    }

    // Get or create localities
    let localities = Locality.findAll();
    if (localities.length === 0) {
      localities = [
        Locality.create('Koramangala', 12.9352, 77.6245),
        Locality.create('Indiranagar', 13.0011, 77.6419),
        Locality.create('HSR Layout', 12.9273, 77.6345),
        Locality.create('Jayanagar', 12.9352, 77.5920)
      ];
      console.log('Created', localities.length, 'localities');
    } else {
      console.log('Localities already exist:', localities.length);
    }

    // Sample seed tickets
    const clusterData = [
      {
        localityId: 1,
        category: 'pothole',
        description: 'Large pothole near Koramangala 5th Block intersection',
        latitude: 12.9352,
        longitude: 77.6245
      },
      {
        localityId: 1,
        category: 'pothole',
        description: 'Pothole on Koramangala main road',
        latitude: 12.9355,
        longitude: 77.6248
      },
      {
        localityId: 2,
        category: 'drainage',
        description: 'Drainage overflow in Indiranagar 100 Feet Road',
        latitude: 13.0011,
        longitude: 77.6419
      },
      {
        localityId: 3,
        category: 'garbage',
        description: 'Garbage pile at HSR Layout park entrance',
        latitude: 12.9273,
        longitude: 77.6345
      }
    ];

    // Create tickets and clusters
    const existingTickets = Ticket.findAll();
    if (existingTickets.length === 0) {
      clusterData.forEach(data => {
        const ticket = Ticket.create(
          defaultUser.id,
          data.localityId,
          data.category,
          data.description,
          data.latitude,
          data.longitude
        );
        const cluster = Cluster.create(ticket.id);
        Evidence.create(cluster.id, 'description', data.description);
        console.log('Seeded ticket:', ticket.id);
      });
      console.log('Database seeded successfully');
    } else {
      console.log('Database already seeded, skipping...');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

module.exports = seedData;
