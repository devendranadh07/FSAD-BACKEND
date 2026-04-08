import pool from './config/database.js';
import { initializeDatabase } from './config/database.js';

try {
  await initializeDatabase();
  const q = '%';
  const [rows] = await pool.execute(
    `SELECT w.*, u.name AS faculty_name,
            (SELECT COUNT(*) FROM enrollments e WHERE e.webinar_id = w.id AND e.status = 'enrolled') AS enrollment_count
     FROM webinars w
     JOIN users u ON w.faculty_id = u.id
     WHERE w.status = 'approved'
       AND (? = '%%' OR (w.title LIKE ? OR w.description LIKE ?))
     ORDER BY w.scheduled_at ASC`,
    [q, q, q]
  );
  console.log('ok rows=', rows.length);
} catch (e) {
  console.error('sql_error', e.message);
} finally {
  await pool.end();
}
