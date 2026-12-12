const express = require('express');
const cors = require('cors');
const recommendationRoutes = require('./routes/recommendationRoutes');
const serverRoutes = require('./routes/serverRoutes');
const summaryRoutes = require('./routes/summaryRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());


app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Cloud Waste Finder API is running' });
});

app.use('/api/servers', serverRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/summary', summaryRoutes);

// These two must stay at the bottom
app.use(notFound);
app.use(errorHandler);

module.exports = app;