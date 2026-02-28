import express from 'express';
import dotenv from 'dotenv';
import { webhookRouter } from '../../agent/src/routes/webhook.js';
import { metricsRouter } from '../../agent/src/routes/metrics.js';
import { initDatabase } from '../../agent/src/db/init.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());

// CORS para el dashboard
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    next();
});

// Routes
app.use('/webhook', webhookRouter);
app.use('/api/metrics', metricsRouter);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Initialize database
await initDatabase();

app.listen(PORT, () => {
    console.log(`🚀 Agent running on port ${PORT}`);
});
