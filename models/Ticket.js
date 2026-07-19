const { getDatabase } = require('./database');

class Ticket {
  static create(userId, localityId, category, description, latitude, longitude) {
    const db = getDatabase();
    const stmt = db.prepare(
      'INSERT INTO tickets (userId, localityId, category, description, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const result = stmt.run(userId, localityId, category, description, latitude, longitude);
    return { id: result.lastInsertRowid, userId, localityId, category, description, latitude, longitude, status: 'open' };
  }

  static findAll() {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM tickets');
    return stmt.all();
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM tickets WHERE id = ?');
    return stmt.get(id);
  }

  static findByLocalityId(localityId) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM tickets WHERE localityId = ?');
    return stmt.all(localityId);
  }

  static findByUserId(userId) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM tickets WHERE userId = ?');
    return stmt.all(userId);
  }

  static updateStatus(id, status) {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE tickets SET status = ? WHERE id = ?');
    stmt.run(status, id);
  }

  static findByCategory(category) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM tickets WHERE category = ?');
    return stmt.all(category);
  }
}

module.exports = Ticket;
