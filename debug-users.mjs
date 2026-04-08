import pool from './config/database.js';
try {
  const [rows] = await pool.execute('SELECT id, email, role FROM users LIMIT 5');
  console.log(JSON.stringify(rows, null, 2));
} catch (e) {
  console.error('db_error', e.message);
}
await pool.end();
