const { getDatabase } = require('./database');

class Locality {
  static create(name, latitude, longitude) {
    const db = getDatabase();
    const stmt = db.prepare('INSERT INTO localities (name, latitude, longitude) VALUES (?, ?, ?)');
    const result = stmt.run(name, latitude, longitude);
    return { id: result.lastInsertRowid, name, latitude, longitude };
  }

  static findAll() {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM localities');
    return stmt.all();
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM localities WHERE id = ?');
    return stmt.get(id);
  }

  static findByName(name) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM localities WHERE name = ?');
    return stmt.get(name);
  }

  static findNearby(latitude, longitude, radiusKm = 1) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM localities 
      WHERE (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) <= ?
    `);
    return stmt.all(latitude, longitude, latitude, radiusKm);
  }
}

module.exports = Locality;
