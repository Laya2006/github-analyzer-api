const express = require('express');
const axios = require('axios');
const db = require('../config/db');
const router = express.Router();

// Route 1: GET /api/github/:username
router.get('/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const { data } = await axios.get(`https://api.github.com/users/${username}`);
    
    await db.execute(
      `INSERT INTO users (id, login, name, company, location, public_repos, followers, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE name=VALUES(name), followers=VALUES(followers), public_repos=VALUES(public_repos)`,
      [data.id, data.login, data.name || '', data.company || '', data.location || '', data.public_repos, data.followers, data.created_at.slice(0, 19).replace('T', ' ')]
    );

    res.json({ source: 'github + saved to db', data });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'User not found' });
    }
    console.log(err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Route 2: GET /api/github/:username/repos
router.get('/:username/repos', async (req, res) => {
  const { username } = req.params;
  try {
    const { data } = await axios.get(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`);
    
    for (const repo of data) {
      await db.execute(
        `INSERT INTO repos (id, user_login, name, description, stars, language, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE stars=VALUES(stars), description=VALUES(description), updated_at=VALUES(updated_at)`,
        [repo.id, username, repo.name, repo.description || '', repo.stargazers_count, repo.language || '', repo.updated_at.slice(0, 19).replace('T', ' ')]
      );
    }

    res.json({ count: data.length, repos: data });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'User not found' });
    }
    console.log(err);
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});
// Get all analyzed profiles from DB
router.get('/profiles', async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT login, name, followers, public_repos, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ count: users.length, profiles: users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single profile + repos from DB
router.get('/profile/:username', async (req, res) => {
  try {
    const [user] = await db.query('SELECT * FROM users WHERE login =?', [req.params.username]);
    if (!user.length) return res.status(404).json({ error: 'Profile not analyzed yet' });

    const [repos] = await db.query('SELECT * FROM repos WHERE user_login =? ORDER BY stars DESC', [req.params.username]);
    res.json({ user: user[0], repos, repo_count: repos.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;