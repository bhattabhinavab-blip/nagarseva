const { getDatabase } = require('./database');

class Evidence {
  static create(clusterId, userId, photoUrl, timeOfDay) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.run(
        `INSERT INTO evidence (cluster_id, user_id, photo_url, time_of_day)
         VALUES (?, ?, ?, ?)`,
        [clusterId, userId, photoUrl, timeOfDay],
        function (err) {
          if (err) reject(err);
          else {
            resolve({
              id: this.lastID,
              cluster_id: clusterId,
              user_id: userId,
              photo_url: photoUrl,
              time_of_day: timeOfDay
            });
          }
        }
      );
    });
  }

  static findByClusterId(clusterId) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.all(
        `SELECT * FROM evidence 
         WHERE cluster_id = ? 
         ORDER BY created_at DESC`,
        [clusterId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }
}

module.exports = Evidence;
