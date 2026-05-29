const express = require('express');
const axios = require('axios');
const router = express.Router();

// 1. POST /api/github/analyze/:username - Required by assignment
router.post('/analyze/:username', async (req, res) => {
  try {
    const pool = req.app.get('db');
    const { username } = req.params;

    // Fetch from GitHub API
    const { data } = await axios.get(`https://api.github.com/users/${username}`);

    // Insert/Update MySQL
    const sql = `INSERT INTO users (login, name, public_repos, followers, following, avatar_url, bio)
                 VALUES (?,?,?,?,?,?,?)
                 ON DUPLICATE KEY UPDATE
                 name=VALUES(name), public_repos=VALUES(public_repos),
                 followers=VALUES(followers), following=VALUES(following),
                 avatar_url=VALUES(avatar_url), bio=VALUES(bio)`;

    await pool.query(sql, [
      data.login,
      data.name,
      data.public_repos,
      data.followers,
      data.following,
      data.avatar_url,
      data.bio
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. GET /api/github/profiles - Required by assignment
router.get('/profiles', async (req, res) => {
  try {
    const pool = req.app.get('db');
    const [rows] = await pool.query('SELECT * FROM users ORDER BY analyzed_at DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. GET /api/github/profile/:username - Required by assignment
router.get('/profile/:username', async (req, res) => {
  try {
    const pool = req.app.get('db');
    const [rows] = await pool.query('SELECT * FROM users WHERE login =?', [req.params.username]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found in database' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;