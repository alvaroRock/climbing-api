const router        = require('express').Router();
const db            = require('../db');
const authMiddleware = require('../middleware/auth');

router.post('/', authMiddleware, async (req, res) => {
  const { ruta_id, fecha, estilo, observaciones } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO registros_ascenso (user_id, ruta_id, fecha, estilo, observaciones)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, ruta_id, fecha, estilo, observaciones]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/mio', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT ra.*, r.nombre AS ruta, r.grado, r.tipo, s.nombre AS sector
       FROM registros_ascenso ra
       JOIN rutas r ON r.id = ra.ruta_id
       JOIN sector s ON s.id = r.sector_id
       WHERE ra.user_id = $1 ORDER BY ra.fecha DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;