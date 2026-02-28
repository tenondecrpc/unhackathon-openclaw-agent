import { Router } from 'express';
import { getMetrics } from '../../../agent/src/db/detections.js';

export const metricsRouter = Router();

metricsRouter.get('/', async (req, res) => {
    try {
        const metrics = await getMetrics();
        res.json(metrics);
    } catch (error) {
        console.error('Error fetching metrics:', error);
        res.status(500).json({ error: 'Failed to fetch metrics' });
    }
});
