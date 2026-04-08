# MySQL Backend - Quick Start Guide

## ✅ Migration Complete!

Your webinar platform backend has been successfully converted from PostgreSQL to MySQL.

## What Changed

### Database
- ✅ Replaced `pg` with `mysql2` package
- ✅ Created MySQL connection pool with promise support
- ✅ Migrated all table schemas to MySQL syntax
- ✅ Updated all SQL queries to use MySQL placeholders (?)

### Code Updates
- ✅ Models: Updated User and Webinar models for MySQL
- ✅ Controllers: Updated all 5 controllers (auth, webinar, enrollment, admin, payment)
- ✅ Routes: Verified and optimized all API endpoints
- ✅ Middleware: Authentication and role-checking remain unchanged
- ✅ Removed PostgreSQL-specific code (SERIAL, $1-$n placeholders)

## Database Tables Created

1. **users** - User authentication & profiles
2. **webinars** - Webinar content
3. **enrollments** - Student enrollments with completion status
4. **payments** - Payment transactions (Razorpay)
5. **certificates** - Course completion certificates

## Quick Setup

### 1. Start MySQL
```bash
# Windows (MySQL as service - usually auto-starts)
# If not running, search for "MySQL" in Services

# Mac
brew services start mysql

# Linux  
sudo systemctl start mysql
```

### 2. Create Database
```bash
mysql -u root -p
CREATE DATABASE webinar_db;
exit
```

### 3. Start Backend
```bash
cd backend
npm install  # Already done
npm start
```

### 4. Test Health Check
```bash
curl http://localhost:5000/api/health
```

## API Testing Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"  
  }'
```

*(Save the token from response for authenticated requests)*

### Create Webinar (Faculty)
```bash
curl -X POST http://localhost:5000/api/webinars \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Advanced JavaScript",
    "description": "Learn JS concepts",
    "date": "2024-04-15",
    "time": "15:00:00",
    "link": "https://zoom.us/j/12345",
    "is_paid": false
  }'
```

### Get All Webinars
```bash
curl http://localhost:5000/api/webinars
```

### Enroll in Webinar
```bash
curl -X POST http://localhost:5000/api/enrollments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "webinar_id": 1
  }'
```

### Get My Enrollments
```bash
curl http://localhost:5000/api/enrollments/my-enrollments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Environment Variables (.env)

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=webinar_db
DB_PORT=3306
JWT_SECRET=your_secret_key_here
```

## File Structure

```
backend/
├── config/
│   ├── database.js      ← MySQL connection pool
│   └── initDb.js        ← Table creation
├── models/
│   ├── User.js
│   └── Webinar.js
├── controllers/
│   ├── authController.js
│   ├── webinarController.js
│   ├── enrollmentController.js
│   ├── adminController.js
│   └── paymentController.js
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   ├── webinar.js
│   ├── enrollment.js
│   ├── admin.js
│   └── payment.js
├── server.js
├── .env
├── package.json
└── MYSQL_SETUP.md
```

## Complete API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile
```

### Webinars
```
GET    /api/webinars
POST   /api/webinars              (Faculty only)
GET    /api/webinars/:id
PUT    /api/webinars/:id          (Faculty/Admin)
DELETE /api/webinars/:id          (Faculty/Admin)
GET    /api/webinars/faculty/my-webinars
```

### Enrollments
```
POST   /api/enrollments
GET    /api/enrollments/my-enrollments
DELETE /api/enrollments/:id
GET    /api/enrollments/:id/check
GET    /api/enrollments/:id/enrollments   (Faculty/Admin)
PATCH  /api/enrollments/:enrollment_id/status
```

### Admin
```
GET    /api/admin/users
GET    /api/admin/users/:userId
DELETE /api/admin/users/:userId
GET    /api/admin/webinars
DELETE /api/admin/webinars/:webinarId
GET    /api/admin/stats
```

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Can't connect to MySQL" | Ensure MySQL is running (port 3306) |
| "Table already exists" | Tables are auto-created on first run |
| "Access Denied" | Check DB_USER/DB_PASSWORD in .env |
| "JWT token expired" | User needs to login again |
| "Port 5000 in use" | Change PORT in .env |

## Testing with Postman

1. Import the API endpoints above into Postman
2. Set Base URL: `http://localhost:5000`
3. Use Bearer token authentication for protected routes
4. Test each endpoint with the examples above

## Next Steps

1. ✅ Backend MySQL setup complete
2. Start MySQL service on your machine
3. Run `npm start` in the backend folder
4. Test APIs with curl or Postman
5. Connect your React frontend to the backend

## Production Deployment

Before deploying:
- [ ] Change JWT_SECRET to a strong random value
- [ ] Update DB_PASSWORD to a secure password
- [ ] Enable SSL/TLS for database
- [ ] Set up database backups
- [ ] Add error logging & monitoring
- [ ] Use environment-specific .env files

## Support & Documentation

- Full setup guide: [MYSQL_SETUP.md](./MYSQL_SETUP.md)
- MySQL docs: https://dev.mysql.com/doc/
- Node.js mysql2: https://github.com/sidorares/node-mysql2

---

**Status**: ✅ Migration Complete | Backend Ready | Awaiting MySQL | Port 5000
