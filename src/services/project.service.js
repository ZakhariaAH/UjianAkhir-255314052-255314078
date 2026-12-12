const pool = require('../config/db');

class ProjectService {
  async create(name, description, userId) {
    const sql = 'INSERT INTO projects (name, description, created_by) VALUES (?, ?, ?)';
    const [result] = await pool.execute(sql, [name, description, userId]);
    return result.insertId;
  }

  async getAll() {
    const sql = `SELECT projects.id, projects.name, projects.description, users.username AS creator_name
                 FROM projects LEFT JOIN users ON projects.created_by = users.id
                 ORDER BY projects.id DESC`;
    const [rows] = await pool.execute(sql);
    return rows;
  }

  async getById(id) {
    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [id]);
    return rows[0];
  }

  async remove(id) {
    const [result] = await pool.execute('DELETE FROM projects WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = new ProjectService();