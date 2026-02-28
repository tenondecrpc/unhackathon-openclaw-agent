import { Router } from 'express';
import { analyzePullRequest } from '../services/analyzer.js';
import { saveDetection } from '../../../agent/src/db/detections.js';

export const webhookRouter = Router();

webhookRouter.post('/github', async (req, res) => {
    const event = req.headers['x-github-event'];

    if (event === 'pull_request') {
        const { action, pull_request, repository } = req.body;

        if (action === 'opened' || action === 'synchronize') {
            // Analizar PR en background
            analyzePullRequest({
                prNumber: pull_request.number,
                repoOwner: repository.owner.login,
                repoName: repository.name,
                prUrl: pull_request.html_url,
                branch: pull_request.head.ref
            }).then(async (results) => {
                // Guardar detecciones
                for (const detection of results.detections) {
                    await saveDetection({
                        prNumber: pull_request.number,
                        repoName: `${repository.owner.login}/${repository.name}`,
                        severity: detection.severity,
                        category: detection.category,
                        description: detection.description,
                        file: detection.file,
                        line: detection.line
                    });
                }
            }).catch(console.error);

            res.status(202).json({ message: 'Analysis started' });
        } else {
            res.status(200).json({ message: 'Event ignored' });
        }
    } else {
        res.status(200).json({ message: 'Event not handled' });
    }
});
