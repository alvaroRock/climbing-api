require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const authRoutes    = require('./routes/auth');
const rutasRoutes   = require('./routes/rutas');
const logRoutes     = require('./routes/logbook');
const statsRoutes   = require('./routes/stats');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'Maule Climbing API funcionando ✅' }));

app.use('/auth',      authRoutes);
app.use('/rutas',     rutasRoutes);
app.use('/registros', logRoutes);
app.use('/stats',     statsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🧗 API corriendo en puerto ${PORT}`));