# MySQL Backend Setup Guide

## Overview
Your webinar platform backend has been converted from PostgreSQL to MySQL. This guide will help you set up and run the MySQL database with Node.js/Express.

## Prerequisites
- Node.js (v14+)
- MySQL Server (v5.7+)
- npm packages installed `npm install`

## Step 1: MySQL Installation & Setup

### On Windows
1. Download MySQL from https://dev.mysql.com/downloads/mysql/
2. Run the installer and follow the setup wizard
3. During installation, note your:
   - Root password
   - Port (default: 3306)
4. Start MySQL Service (MySQL Server should run as a service)

### On Mac
```bash
brew install mysql
```

### On Linux
```bash
sudo apt-get install mysql-server
```

## Step 2: Create Database

Open MySQL Command Line or MySQL Workbench and run:

```sql
CREATE DATABASE webinar_db;
```

## Step 3: Environment Configuration

Your `.env` file in the backend folder is already configured:

```env
PORT=5000

# MySQL Connection
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=webinar_db
DB_PORT=3306

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Razorpay (optional, for payment processing)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**Important:** Change `JWT_SECRET` in production!

## Step 4: Start the Server

Navigate to the backend folder and run:

```bash
cd backend
npm install  # Install dependencies (if not done yet)
npm start
```

The server will:
1. Connect to MySQL
2. Auto-create all necessary tables
3. Start listening on port 5000

Expected output:
```
✅ Users table created
✅ Webinars table created
✅ Enrollments table created
✅ Payments table created
✅ Certificates table created
✅ Database tables initialized successfully
🚀 Starting backend server...
✅ Health check request received
Server running on port 5000
```

## Database Schema

### Users Table
User registration and authentication data
- `id` - Primary key (auto increment)
- `name` - Full name
- `email` - Email (unique)
- `password` - Hashed password (bcrypt)
- `role` - ENUM: student, faculty, admin
- `created_at` - Account creation timestamp

### Webinars Table
Webinar content managed by faculty
- `id` - Primary key
- `title` - Webinar title
- `description` - Detailed description
- `created_by` - Faculty user ID (foreign key)
- `date` - Webinar date
- `time` - Start time
- `link` - Meeting/stream link (Zoom, Google Meet, etc.)
- `is_paid` - Boolean for paid/free
- `price` - Price in INR (if paid)
- `created_at` - When webinar was created

### Enrollments Table
Student enrollment tracking
- `id` - Primary key
- `user_id` - Student ID (foreign key)
- `webinar_id` - Webinar ID (foreign key)
- `status` - ENUM: enrolled, completed
- `created_at` - Enrollment timestamp

### Payments Table
Payment transaction records (Razorpay)
- `id` - Primary key
- `user_id` - Student ID
- `webinar_id` - Webinar ID
- `razorpay_order_id` - Razorpay order ID
- `razorpay_payment_id` - Razorpay payment ID
- `amount` - Payment amount
- `status` - pending, completed, failed
- `created_at` - Transaction timestamp

### Certificates Table
Course completion certificates
- `id` - Primary key
- `user_id` - Student ID
- `webinar_id` - Webinar ID  
- `certificate_url` - PDF file path/URL
- `issued_at` - Certificate issuance date

## API Endpoints

### Authentication
```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login and get JWT token
GET    /api/auth/profile       - Get logged-in user profile
```

### Webinars (Faculty)
```
POST   /api/webinars                    - Create webinar
GET    /api/webinars                    - Get all webinars
GET    /api/webinars/:id                - Get webinar details
PUT    /api/webinars/:id                - Update webinar
DELETE /api/webinars/:id                - Delete webinar
GET    /api/webinars/faculty/my-webinars - Get faculty's webinars
```

### Enrollments (Student)
```
POST   /api/enrollments                         - Enroll in webinar
GET    /api/enrollments/my-enrollments         - Get my enrollments
DELETE /api/enrollments/:id                    - Unenroll from webinar
GET    /api/enrollments/:id/check              - Check if enrolled
```

### Enrollments (Faculty/Admin)
```
GET    /api/enrollments/:id/enrollments        - View webinar enrollments
PATCH  /api/enrollments/:enrollment_id/status  - Mark completion
```

### Admin Panel
```
GET    /api/admin/users                - Get all users
GET    /api/admin/users/:userId        - Get user details
DELETE /api/admin/users/:userId        - Delete user
GET    /api/admin/webinars             - Get all webinars
DELETE /api/admin/webinars/:webinarId  - Delete webinar
GET    /api/admin/stats                - Dashboard statistics
```

## Testing the API

### 1. Register a User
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

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response will include JWT token - copy it for authenticated requests.

### 3. Create Webinar (Faculty)
```bash
curl -X POST http://localhost:5000/api/webinars \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Advanced JavaScript",
    "description": "Learn advanced JS concepts",
    "date": "2024-04-15",
    "time": "15:00:00",
    "link": "https://zoom.us/j/12345",
    "is_paid": false
  }'
```

### 4. Enroll in Webinar (Student)
```bash
curl -X POST http://localhost:5000/api/enrollments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "webinar_id": 1
  }'
```

## Troubleshooting

### "Can't connect to MySQL server"
- Ensure MySQL is running
- Check DB_HOST, DB_PORT in .env
- Verify database credentials

### "Table already exists"
- Database initialization happens automatically
- Tables are created on first run only
- If you need to reset: `DROP DATABASE webinar_db;` then restart

### "Access Denied for user 'root'@'localhost'"
- Check DB_USER and DB_PASSWORD in .env
- If you set a MySQL password during install, update .env

### JWT token expired
- Tokens expire in 7 days by default
- User needs to login again to get new token
- Customize JWT_EXPIRE in .env (e.g., "30d")

## File Structure

```
backend/
├── config/
│   ├── database.js        - MySQL connection pool
│   └── initDb.js         - Database table creation
├── controllers/
│   ├── authController.js       - Auth logic (register, login)
│   ├── webinarController.js    - Webinar CRUD
│   ├── enrollmentController.js - Enrollment logic
│   ├── adminController.js      - Admin operations
│   └── paymentController.js    - Razorpay integration
├── models/
│   ├── User.js           - User database queries
│   └── Webinar.js        - Webinar database queries
├── middleware/
│   └── auth.js           - JWT verification & role checking
├── routes/
│   ├── auth.js
│   ├── webinar.js
│   ├── enrollment.js
│   ├── admin.js
│   └── payment.js
├── server.js             - Express server setup
├── package.json
└── .env                  - Environment configuration
```

## Key Technologies

- **Express.js** - Web framework
- **mysql2** - MySQL client with promise support
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - Cross-origin requests
- **dotenv** - Environment variables

## Next Steps

1. ✅ Database setup complete
2. Run `npm start` to start the server
3. Run frontend: `cd frontend && npm start`
4. Test APIs using curl or Postman
5. Connect frontend to backend APIs

## Production Deployment

Before deploying to production:

1. **Change JWT_SECRET** to a strong, random value
2. **Update database credentials** to secure passwords
3. **Enable SSL/TLS** for database connections
4. **Use environment-specific .env files**
5. **Enable input validation** and rate limiting
6. **Add error logging** and monitoring
7. **Backup database regularly**
8. **Use connection pooling** (already configured)

## Support

For MySQL issues:
- Visit https://dev.mysql.com/doc/
- Check MySQL logs in `/var/log/mysql/error.log` (Linux)

For Node.js issues:
- Check console output for specific error messages
- Ensure all npm packages are installed: `npm install`
