const { getDatabase } = require('./database');

class User {
  static create(username, email) {
    const db = getDatabase();
    const stmt = db.prepare('INSERT INTO users (username, email) VALUES (?, ?)');
    const result = stmt.run(username, email);
    return { id: result.lastInsertRowid, username, email };
  }

  static findAll() {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users');
    return stmt.all();
  }

  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id);
  }

  static findByUsername(username) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    return stmt.get(username);
  }

  static findByEmail(email) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  }
}

module.exports = User;
