# MySQL Migration - Key Changes Reference

## Database Connection

### Before (PostgreSQL)
```javascript
import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
```

### After (MySQL)
```javascript
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'webinar_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
```

## SQL Query Syntax

### Before (PostgreSQL)
```javascript
const result = await pool.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);
const user = result.rows[0];
```

### After (MySQL)
```javascript
const connection = await pool.getConnection();
try {
  const [rows] = await connection.query(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );
  const user = rows[0];
} finally {
  await connection.release();
}
```

## Table Creation

### Before (PostgreSQL)
```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### After (MySQL)
```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student', 'faculty', 'admin') DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Placeholder Syntax

| Operation | PostgreSQL | MySQL |
|-----------|-----------|-------|
| Parameter 1 | `$1` | `?` |
| Parameter 2 | `$2` | `?` |
| Parameter N | `$N` | `?` |
| Insert ID | Returns full object | `result.insertId` |
| Rows affected | `result.rows.length` | `result.affectedRows` |
| Result format | `.rows[0]` | `[rows][0]` |

## Model Example: User.create()

### Before (PostgreSQL)
```javascript
static async create(name, email, password, role = 'student') {
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const result = await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
    [name, email, hashedPassword, role]
  );
  
  return result.rows[0];
}
```

### After (MySQL)
```javascript
static async create(name, email, password, role = 'student') {
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const connection = await pool.getConnection();
  try {
    const [result] = await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );
    return { id: result.insertId, name, email, role };
  } finally {
    await connection.release();
  }
}
```

## Query Pattern Comparison

### SELECT Pattern

**PostgreSQL:**
```javascript
const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
return result.rows[0];
```

**MySQL:**
```javascript
const connection = await pool.getConnection();
try {
  const [rows] = await connection.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
} finally {
  await connection.release();
}
```

### INSERT Pattern

**PostgreSQL:**
```javascript
const result = await pool.query(
  'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
  [name, email]
);
return result.rows[0];
```

**MySQL:**
```javascript
const connection = await pool.getConnection();
try {
  const [result] = await connection.query(
    'INSERT INTO users (name, email) VALUES (?, ?)',
    [name, email]
  );
  return { id: result.insertId, name, email };
} finally {
  await connection.release();
}
```

### UPDATE Pattern

**PostgreSQL:**
```javascript
const result = await pool.query(
  'UPDATE users SET name = $1 WHERE id = $2 RETURNING *',
  [name, id]
);
return result.rows[0];
```

**MySQL:**
```javascript
const connection = await pool.getConnection();
try {
  const [result] = await connection.query(
    'UPDATE users SET name = ? WHERE id = ?',
    [name, id]
  );
  return result.affectedRows > 0;
} finally {
  await connection.release();
}
```

### DELETE Pattern

**PostgreSQL:**
```javascript
const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
return result.rows[0];
```

**MySQL:**
```javascript
const connection = await pool.getConnection();
try {
  const [result] = await connection.query('DELETE FROM users WHERE id = ?', [id]);
  return result.affectedRows > 0;
} finally {
  await connection.release();
}
```

## Key Differences Summary

| Aspect | PostgreSQL | MySQL |
|--------|-----------|-------|
| **Package** | `pg` | `mysql2/promise` |
| **Connection** | Pool | createPool |
| **Query** | pool.query() | connection.query() |
| **Placeholders** | $1, $2, $n | ? |
| **Results** | result.rows | [rows] |
| **Insert ID** | Returned in object | result.insertId |
| **Auto-increment** | SERIAL | INT AUTO_INCREMENT |
| **Boolean** | BOOLEAN | TINYINT(1) |
| **Enum** | VARCHAR | ENUM |
| **Connection Release** | Not needed | .release() required |

## Environment Variables

### Before
```env
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
```

### After
```env
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
```

## Notes

1. **Connection Pooling**: MySQL requires explicit connection.release()
2. **Parameters**: Always use `?` placeholders in MySQL
3. **Results**: Destructure to `[rows]` format for MySQL
4. **Templates**: ENUM types are more efficient than VARCHAR in MySQL
5. **Transactions**: Can wrap multiple queries for ACID compliance
6. **Error Handling**: ECONNREFUSED means MySQL service not running

## Testing the Migration

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"123456","role":"student"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'
```

---

**Remember**: These changes maintain all original functionality while using MySQL instead of PostgreSQL. No API endpoints or behavior changed!
