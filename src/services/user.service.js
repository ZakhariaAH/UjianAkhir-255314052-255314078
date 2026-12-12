const pool = require('../config/db');

class UserService {
  async getMembers() {
    const [rows] = await pool.execute(`SELECT id, username FROM users WHERE role = 'member' ORDER BY username`);
    return rows;
  }
}

module.exports = new UserService();