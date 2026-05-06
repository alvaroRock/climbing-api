const router  = require('express').Router();
const jwt     = require('jsonwebtoken');
const db      = require('../db');
const admin   = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey:  process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    })
  });
}

// Login / Registro con Firebase (Google + Email)
router.post('/firebase', async (req, res) => {
  const { firebase_token, username, nivel_escalada } = req.body;
  try {
    const decoded = await admin.auth().verifyIdToken(firebase_token);
    const { uid, email, name, picture } = decoded;

    let result = await db.query(
      'SELECT * FROM users WHERE google_id = $1 OR email = $2',
      [uid, email]
    );
    let user = result.rows[0];

    if (!user) {
      const newUsername = username ||
        (name ? name.replace(/\s+/g, '').toLowerCase() : email.split('@')[0]);
      result = await db.query(
        `INSERT INTO users (username, email, google_id, avatar_url, auth_provider, nivel_escalada)
         VALUES ($1,$2,$3,$4,'firebase',$5) RETURNING *`,
        [newUsername, email, uid, picture || null, nivel_escalada || null]
      );
      user = result.rows[0];
    } else {
      await db.query(
        `UPDATE users SET google_id=$1, avatar_url=COALESCE($2,avatar_url) WHERE id=$3`,
        [uid, picture || null, user.id]
      );
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user.id, username: user.username, email: user.email,
              avatar_url: user.avatar_url, nivel: user.nivel_escalada }
    });
  } catch (err) {
    console.error('Firebase error:', err.message);
    res.status(401).json({ error: 'Token inválido' });
  }
});

module.exports = router;