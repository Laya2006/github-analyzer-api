require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
app.use(express.json());

// MySQL connection pool using Railway URL from DATABASE_URL
const pool = mysql.createPool(process.env.DATABASE_URL);

// Create table on startup
pool.query(`CREATE TABLE IF NOT EXISTS users (
  login VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  public_repos INT DEFAULT 0,
  followers INT DEFAULT 0,
  following INT DEFAULT 0,
  avatar_url TEXT,
  bio TEXT,
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`).then(() => console.log('MySQL Table ready'))
.catch((err) => console.error('DB setup error:', err));

// Make pool available to routes
app.set('db', pool);

// Root route - assignment will check this
app.get('/', (req, res) => {
  res.json({
    message: 'GitHub Analyzer API',
    status: 'running',
    database: 'MySQL'
  });
});

// API routes
app.use('/api/github', require('./routes/github'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));