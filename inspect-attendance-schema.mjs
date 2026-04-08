import pool from './config/database.js';
const db = process.env.DB_NAME;
for (const t of ['attendance','certificates','enrollments','users','webinars']) {
  const [rows] = await pool.execute(
    `SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = ? AND table_name = ? ORDER BY ordinal_position`,
    [db, t]
  );
  console.log(t + ':' + rows.map(r => r.COLUMN_NAME).join(','));
}
await pool.end();
