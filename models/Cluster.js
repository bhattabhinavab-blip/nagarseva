const { getDatabase } = require('./database');

class Cluster {
  static create(localityId, category, description, latitude, longitude) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.run(
        `INSERT INTO clusters (locality_id, category, description, latitude, longitude, corroboration_count)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [localityId, category, description, latitude, longitude],
        function (err) {
          if (err) reject(err);
          else {
            resolve({
              id: this.lastID,
              locality_id: localityId,
              category,
              description,
              latitude,
              longitude,
              corroboration_count: 1
            });
          }
        }
      );
    });
  }

  static findByLocalityId(localityId) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.all(
        `SELECT * FROM clusters 
         WHERE locality_id = ? 
         ORDER BY (corroboration_count * julianday('now') - julianday(created_at)) DESC`,
        [localityId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.get(
        `SELECT * FROM clusters WHERE id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static incrementCorroboration(id) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.run(
        `UPDATE clusters 
         SET corroboration_count = corroboration_count + 1, 
             last_confirmed_at = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [id],
        function (err) {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

module.exports = Cluster;
