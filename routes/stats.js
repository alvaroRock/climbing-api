const router        = require('express').Router();
const db            = require('../db');
const authMiddleware = require('../middleware/auth');

router.get('/user/progress', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT TO_CHAR(fecha,'YYYY-MM') AS mes,
              COUNT(*) FILTER (WHERE estilo != 'Intento') AS encadenes,
              COUNT(*) AS total_intentos
       FROM registros_ascenso WHERE user_id=$1
       GROUP BY mes ORDER BY mes DESC LIMIT 12`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/proyectables', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT r.nombre, r.grado, r.tipo, s.nombre AS sector,
              COUNT(*) AS intentos_fallidos
       FROM registros_ascenso ra
       JOIN rutas r ON r.id = ra.ruta_id
       JOIN sector s ON s.id = r.sector_id
       WHERE ra.user_id=$1 AND ra.estilo='Intento'
         AND ra.ruta_id NOT IN (
           SELECT DISTINCT ruta_id FROM registros_ascenso
           WHERE user_id=$1 AND estilo != 'Intento'
         )
       GROUP BY r.id, r.nombre, r.grado, r.tipo, s.nombre
       HAVING COUNT(*) >= 3
       ORDER BY intentos_fallidos DESC`,
      [req.user.id, req.user.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/sector/:id', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT r.nombre, r.grado,
              COUNT(*) AS total_intentos,
              COUNT(*) FILTER (WHERE ra.estilo != 'Intento') AS encadenes,
              ROUND(COUNT(*) FILTER (WHERE ra.estilo != 'Intento') * 100.0
                / NULLIF(COUNT(*),0), 1) AS tasa_efectividad
       FROM rutas r
       LEFT JOIN registros_ascenso ra ON ra.ruta_id = r.id
       WHERE r.sector_id=$1
       GROUP BY r.id, r.nombre, r.grado ORDER BY r.grado`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;