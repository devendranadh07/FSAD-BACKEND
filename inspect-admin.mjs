import pool from './config/database.js';
const [rows] = await pool.execute("SELECT id,name,email,role,password FROM users WHERE LOWER(role)='admin'");
console.log(JSON.stringify(rows, null, 2));
await pool.end();
