const { getDatabase } = require('./database');

class Evidence {
  static create(clusterId, evidenceType, content) {
    const db = getDatabase();
    const stmt = db.prepare('INSERT INTO evidence (clusterId, evidenceType, content) VALUES (?, ?, ?)');
    const result = stmt.run(clusterId, evidenceType, content);
    return { id: result.lastInsertRowid, clusterId, evidenceType, content };
  }

  static findAll() {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM evidence');
    return stmt.all();
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM evidence WHERE id = ?');
    return stmt.get(id);
  }

  static findByClusterId(clusterId) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM evidence WHERE clusterId = ?');
    return stmt.all(clusterId);
  }
}

module.exports = Evidence;
