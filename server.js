const express = require('express');
const mysql = require('mysql2/promise');
const githubRoutes = require('./routes/github');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// THIS IS THE MISSING PART - ROOT ROUTE
app.get('/', (req, res) => {
  res.json({ 
    message: 'GitHub Analyzer API', 
    status: 'running',
    database: 'MySQL'
  });
});

app.use('/api/github', githubRoutes);

async function initDB() {
  try {
    const pool = mysql.createPool(process.env.DATABASE_URL);
    
    const createTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        login VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255),
        public_repos INT,
        followers INT,
        following INT,
        avatar_url TEXT,
        bio TEXT,
        analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`;
    await pool.query(createTable);
    
    app.set('db', pool);
    console.log('MySQL Table ready');
  } catch (error) {
    console.error('Database connection failed:', error);
  }
}

initDB().then(() => {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
});