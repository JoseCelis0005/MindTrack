const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT id, email, username, role, created_at, streak, total_points FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async create(userData) {
    const { email, password, username, role = 'student' } = userData;
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      `INSERT INTO users (email, password_hash, username, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, email, username, role, created_at`,
      [email, passwordHash, username, role]
    );

    return result.rows[0];
  }

  static async update(id, userData) {
    const { username } = userData;
    // Por ahora solo permitimos actualizar el username
    const result = await pool.query(
      `UPDATE users SET username = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, email, username, role, created_at, streak, total_points`,
      [username, id]
    );
    return result.rows[0];
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async findAll() {
    const result = await pool.query(
      `SELECT id, username, email, role, streak, total_points, created_at 
      FROM users
      ORDER BY created_at DESC`
    );
    return result.rows;
  }
}

module.exports = User;