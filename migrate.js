const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
require("dotenv").config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  console.log("Koneksi ke database berhasil!");

  //Membuat database jika belum ada
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`,
  );
  await connection.changeUser({ database: process.env.DB_NAME });

  //Membuat tabel users, tapi drop jika sudah ada
  //yah kareana ini adalah migrasi sederhana, jadi kita drop dulu tabelnya
  await connection.query("DROP TABLE IF EXISTS comments");
  await connection.query("DROP TABLE IF EXISTS tasks");
  await connection.query("DROP TABLE IF EXISTS projects");
  await connection.query("DROP TABLE IF EXISTS users");

  //Tabel users
  await connection.query(`CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        EMAIL VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('pm', 'member') NOT NULL DEFAULT 'member',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

  //Tabel projects
  await connection.query(`CREATE TABLE projects (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        created_by INT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    )`);

  //Tabel tasks
  await connection.query(`CREATE TABLE tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        project_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('todo', 'in_progress', 'done') DEFAULT 'todo',
        deadline DATE NULL,
        assigned_to INT NULL,
        is_confirmed TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
        FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
    )`);

  //Tabel comments
  await connection.query(`CREATE TABLE comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        task_id INT NOT NULL,
        user_id INT NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`);

  console.log("Tabel berhasil dibuat!");

  const pmHash = await bcrypt.hash("pm12345", 10);
  const memberHash = await bcrypt.hash("member123", 10);
  await connection.query(
    `INSERT INTO users (username, email, password, role) VALUES
        (?, ?, ?, ?), (?, ?, ?, ?)`,
    [
      "project_manager",
      "pm@trello.com",
      pmHash,
      "pm",
      "Anggota Satu",
      "anggota1@trello.com",
      memberHash,
      "member",
    ],
  );
  console.log(`akun awal dibuat: pm@trello.com dan anggota1@trello.com
        password: pm12345 dan member123`);

  await connection.end();
  console.log("migrasi selesai!");
}
migrate().catch((err) => {
  console.error("Terjadi kesalahan saat migrasi:", err);
  process.exit(1);
});
