const { getDatabase } = require('./database');

class Locality {
  static create(name, latitude, longitude) {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.run(
        `INSERT INTO localities (name, latitude, longitude) VALUES (?, ?, ?)`,
        [name, latitude, longitude],
        function (err) {
          if (err) reject(err);
          else resolve({ id: this.lastID, name, latitude, longitude });
        }
      );
    });
  }

  static findAll() {
    return new Promise((resolve, reject) => {
      const db = getDatabase();
      db.all(
        `SELECT * FROM localities ORDER BY name ASC`,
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
        `SELECT * FROM localities WHERE id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }
}

module.exports = Locality;
