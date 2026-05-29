const router = require('express').Router();

router.get('/analyze', async (req, res) => {
  const pool = req.app.get('db');
  const { username } = req.query;
  
  // ... fetch from GitHub API ...
  const userData = await fetchGitHubUser(username);
  
  await pool.query(
    `INSERT INTO users (login, name, public_repos, followers, following, avatar_url, bio) 
     VALUES ($1, $2, $3, $4, $5, $6, $7) 
     ON CONFLICT (login) DO UPDATE SET 
     name = EXCLUDED.name, public_repos = EXCLUDED.public_repos, 
     followers = EXCLUDED.followers, following = EXCLUDED.following,
     avatar_url = EXCLUDED.avatar_url, bio = EXCLUDED.bio, 
     analyzed_at = NOW()`,
    [userData.login, userData.name, userData.public_repos, userData.followers, 
     userData.following, userData.avatar_url, userData.bio]
  );
  
  res.json({ success: true, message: 'Saved to DB', data: userData });
});

module.exports = router;