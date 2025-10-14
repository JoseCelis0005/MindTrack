require('dotenv').config();

const express = require('express');
const cors = require('cors');


const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const habitRoutes = require('./routes/habit');
const processRoutes = require('./routes/process');
const confHabits = require('./routes/habits');
const userHabitsRoutes = require('./routes/userHabits');
const recommendationRoutes = require('./routes/recommendations');
const chatRoutes = require('./routes/chat');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/process', processRoutes);
app.use('/api/conf_habits', confHabits);
app.use('/api/user-habits', userHabitsRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/chat', chatRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ message: 'Servidor funcionando correctamente' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en puerto ${PORT}`);
});