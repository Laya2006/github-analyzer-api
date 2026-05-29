// force render redeploy
require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.query(`CREATE TABLE IF NOT EXISTS users (
  login VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  public_repos INT DEFAULT 0,
  followers INT DEFAULT 0,
  following INT DEFAULT 0,
  avatar_url TEXT,
  bio TEXT,
  analyzed_at TIMESTAMP DEFAULT NOW()
);`).then(() => console.log('Table ready'))
  .catch(err => console.error('DB setup error:', err));

app.set('db', pool);
app.use('/api/github', require('./routes/github'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));