const router = require('express').Router();
const db     = require('../db');

router.get('/sectores', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, sg.nombre AS sector_global
       FROM sector s
       JOIN sectores_globales sg ON sg.id = s.sector_global_id
       ORDER BY sg.nombre, s.nombre`
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/sector/:id', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT r.*, s.nombre AS sector_nombre
       FROM rutas r JOIN sector s ON s.id = r.sector_id
       WHERE r.sector_id = $1 ORDER BY r.grado`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;