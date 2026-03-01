import { Router } from 'express';
import { analyzePullRequest } from '../services/analyzer.js';
import { saveDetection } from '../db/detections.js';

export const webhookRouter = Router();

webhookRouter.post('/github', async (req, res) => {
    const event = req.headers['x-github-event'];

    console.log(`📥 Received GitHub event: ${event}`);

    if (event === 'pull_request') {
        const { action, pull_request, repository } = req.body;

        console.log(`PR #${pull_request.number} - Action: ${action} - Repo: ${repository.full_name}`);

        if (action === 'opened' || action === 'synchronize') {
            const repoFullName = `${repository.owner.login}/${repository.name}`;

            // Analizar PR en background
            console.log(`\n🚀 Iniciando análisis de PR #${pull_request.number}...`);
            console.log(`   Repositorio: ${repository.full_name}`);
            console.log(`   Branch: ${pull_request.head.ref}`);
            console.log(`   URL: ${pull_request.html_url}\n`);

            analyzePullRequest({
                prNumber: pull_request.number,
                repoOwner: repository.owner.login,
                repoName: repository.name,
                prUrl: pull_request.html_url,
                branch: pull_request.head.ref
            }).then(async (results) => {
                console.log(`\n✅ Análisis completado para PR #${pull_request.number}`);
                console.log(`📊 Total de detecciones encontradas: ${results.detections?.length || 0}`);

                // Guardar detecciones en la base de datos
                if (results.detections && results.detections.length > 0) {
                    console.log(`\n💾 Guardando ${results.detections.length} detecciones en la base de datos...`);
                    let savedCount = 0;

                    for (const detection of results.detections) {
                        try {
                            await saveDetection({
                                prNumber: pull_request.number,
                                repoName: repoFullName,
                                severity: detection.severity,
                                category: detection.category,
                                description: detection.description,
                                file: detection.file,
                                line: detection.line
                            });
                            savedCount++;
                            console.log(`   ✓ [${savedCount}/${results.detections.length}] ${detection.severity} - ${detection.category} en ${detection.file}`);
                        } catch (error) {
                            console.error(`   ✗ Error guardando detección:`, error);
                        }
                    }
                    console.log(`\n✅ ${savedCount}/${results.detections.length} detecciones guardadas exitosamente\n`);
                } else {
                    console.log(`\n✅ No se encontraron problemas en PR #${pull_request.number} - Nada que guardar\n`);
                }
            }).catch((error) => {
                console.error(`❌ Error analyzing PR #${pull_request.number}:`, error);
            });

            res.status(202).json({
                message: 'Analysis started',
                prNumber: pull_request.number,
                repository: repoFullName
            });
        } else {
            res.status(200).json({ message: `Event '${action}' ignored` });
        }
    } else {
        res.status(200).json({ message: `Event '${event}' not handled` });
    }
});
