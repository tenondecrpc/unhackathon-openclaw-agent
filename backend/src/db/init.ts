import pg from 'pg';

const { Pool } = pg;

let pool: pg.Pool;

export function getPool() {
    if (!pool) {
        pool = new Pool({
            connectionString: process.env.DATABASE_URL,
        });
    }
    return pool;
}

export async function initDatabase() {
    const poolInstance = getPool();
    const client = await poolInstance.connect();

    try {
        await client.query(`
      CREATE TABLE IF NOT EXISTS detections (
        id SERIAL PRIMARY KEY,
        pr_number INTEGER NOT NULL,
        repo_name VARCHAR(255) NOT NULL,
        severity VARCHAR(50) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        file VARCHAR(500),
        line INTEGER,
        created_at TIMESTAMP DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_detections_created_at ON detections(created_at);
      CREATE INDEX IF NOT EXISTS idx_detections_severity ON detections(severity);
    `);

        console.log('✅ Database initialized');
    } finally {
        client.release();
    }
}
