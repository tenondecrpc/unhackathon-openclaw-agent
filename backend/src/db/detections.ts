import { pool } from './init.js';

interface Detection {
    prNumber: number;
    repoName: string;
    severity: string;
    category: string;
    description: string;
    file?: string;
    line?: number;
}

export async function saveDetection(detection: Detection) {
    await pool.query(
        `INSERT INTO detections (pr_number, repo_name, severity, category, description, file, line)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
            detection.prNumber,
            detection.repoName,
            detection.severity,
            detection.category,
            detection.description,
            detection.file,
            detection.line
        ]
    );
}

export async function getMetrics() {
    const bySeverity = await pool.query(`
    SELECT severity, COUNT(*) as count
    FROM detections
    GROUP BY severity
  `);

    const byCategory = await pool.query(`
    SELECT category, COUNT(*) as count
    FROM detections
    GROUP BY category
  `);

    const timeline = await pool.query(`
    SELECT DATE(created_at) as date, COUNT(*) as count
    FROM detections
    WHERE created_at >= NOW() - INTERVAL '30 days'
    GROUP BY DATE(created_at)
    ORDER BY date
  `);

    const recent = await pool.query(`
    SELECT *
    FROM detections
    ORDER BY created_at DESC
    LIMIT 50
  `);

    return {
        bySeverity: bySeverity.rows,
        byCategory: byCategory.rows,
        timeline: timeline.rows,
        recent: recent.rows
    };
}
