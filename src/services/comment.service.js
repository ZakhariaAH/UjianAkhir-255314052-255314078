const pool = require('../config/db');

class CommentService {
  async create(taskId, userId, content) {
    const sql = 'INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)';
    const [result] = await pool.execute(sql, [taskId, userId, content]);
    return result.insertId;
  }

  async getByTask(taskId) {
    const sql = `SELECT comments.id, comments.content, comments.created_at, users.username AS author_name
                 FROM comments JOIN users ON comments.user_id = users.id
                 WHERE comments.task_id = ? ORDER BY comments.id`;
    const [rows] = await pool.execute(sql, [taskId]);
    return rows;
  }
}

module.exports = new CommentService();