const { getDatabase } = require('./database');

class Ticket {
  static create(clusterId, category, authority, channel) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.run(
        `INSERT INTO tickets (cluster_id, category, authority, channel, status)
         VALUES (?, ?, ?, ?, 'open')`,
        [clusterId, category, authority, channel],
        function (err) {
          if (err) reject(err);
          else {
            resolve({
              id: this.lastID,
              cluster_id: clusterId,
              category,
              authority,
              channel,
              status: 'open'
            });
          }
        }
      );
    });
  }

  static findByClusterId(clusterId) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.get(
        `SELECT * FROM tickets WHERE cluster_id = ?`,
        [clusterId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.get(
        `SELECT * FROM tickets WHERE id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }
}

module.exports = Ticket;
