const { getDatabase } = require('./database');

class User {
  static create(phone, localityId) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.run(
        `INSERT INTO users (phone, locality_id) VALUES (?, ?)`,
        [phone, localityId],
        function (err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, phone, locality_id: localityId });
        }
      );
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.get(
        `SELECT * FROM users WHERE id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static findByPhone(phone) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.get(
        `SELECT * FROM users WHERE phone = ?`,
        [phone],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }
}

module.exports = User;
