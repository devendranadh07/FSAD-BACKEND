import pool from './config/database.js';
const [rows] = await pool.execute(`SELECT column_name, COLUMN_NAME FROM information_schema.columns WHERE table_schema = ? AND table_name = 'webinars' ORDER BY ordinal_position`, [process.env.DB_NAME]);
console.log(JSON.stringify(rows, null, 2));
await pool.end();
