const { getDatabase } = require('./database');

class Cluster {
  static create(ticketId, duplicateOf = null) {
    const db = getDatabase();
    const stmt = db.prepare('INSERT INTO clusters (ticketId, duplicateOf) VALUES (?, ?)');
    const result = stmt.run(ticketId, duplicateOf);
    return { id: result.lastInsertRowid, ticketId, duplicateOf };
  }

  static findAll() {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM clusters');
    return stmt.all();
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM clusters WHERE id = ?');
    return stmt.get(id);
  }

  static findByTicketId(ticketId) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM clusters WHERE ticketId = ?');
    return stmt.get(ticketId);
  }

  static incrementCorroboration(id) {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE clusters SET corroborationCount = corroborationCount + 1 WHERE id = ?');
    stmt.run(id);
  }

  static linkDuplicate(ticketId, duplicateOf) {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE clusters SET duplicateOf = ? WHERE ticketId = ?');
    stmt.run(duplicateOf, ticketId);
  }

  static findDuplicates(clusterId) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM clusters WHERE duplicateOf = ?');
    return stmt.all(clusterId);
  }
}

module.exports = Cluster;
