const pool = require('../config/db');

class TaskService {
  async create(projectId, title, description, deadline, assignedTo) {
    const sql = `INSERT INTO tasks (project_id, title, description, deadline, assigned_to)
                 VALUES (?, ?, ?, ?, ?)`;
    const [result] = await pool.execute(sql, [projectId, title, description, deadline, assignedTo]);
    return result.insertId;
  }

  async getByProject(projectId) {
    const sql = `SELECT tasks.*, DATE_FORMAT(tasks.deadline, '%Y-%m-%d') AS deadline_text,
                        users.username AS assignee_name
                 FROM tasks LEFT JOIN users ON tasks.assigned_to = users.id
                 WHERE tasks.project_id = ? ORDER BY tasks.id`;
    const [rows] = await pool.execute(sql, [projectId]);
    return rows;
  }

  async getByAssignee(userId) {
    const sql = `SELECT tasks.*, DATE_FORMAT(tasks.deadline, '%Y-%m-%d') AS deadline_text,
                        projects.name AS project_name
                 FROM tasks JOIN projects ON tasks.project_id = projects.id
                 WHERE tasks.assigned_to = ? ORDER BY tasks.id DESC`;
    const [rows] = await pool.execute(sql, [userId]);
    return rows;
  }

  async getById(id) {
    const sql = `SELECT tasks.*, DATE_FORMAT(tasks.deadline, '%Y-%m-%d') AS deadline_text,
                        projects.name AS project_name, users.username AS assignee_name
                 FROM tasks
                 JOIN projects ON tasks.project_id = projects.id
                 LEFT JOIN users ON tasks.assigned_to = users.id
                 WHERE tasks.id = ?`;
    const [rows] = await pool.execute(sql, [id]);
    return rows[0];
  }

  // Kepemilikan dijaga di SQL: hanya baris milik userId yang bisa berubah
  async updateStatusByAssignee(id, status, userId) {
    const sql = 'UPDATE tasks SET status = ? WHERE id = ? AND assigned_to = ?';
    const [result] = await pool.execute(sql, [status, id, userId]);
    return result.affectedRows > 0;
  }
  //konfirmasi task hanya bisa dilakukan jika status task adalah done dan belum dikonfirmasi
  async confirm(id) {
    const sql = 'UPDATE tasks SET is_confirmed = 1 WHERE id = ? AND status = "done" AND is_confirmed = 0';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  }
  //revert task hanya bisa dilakukan jika status task adalah done
  async revert(id, status) {
    const sql = 'UPDATE tasks SET status = ?, is_confirmed = 0 WHERE id = ? AND status = "done"';
    const [result] = await pool.execute(sql, [status, id]);
    return result.affectedRows > 0;
  }
}

module.exports = new TaskService();