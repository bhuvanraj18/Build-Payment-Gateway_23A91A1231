const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const initDb = async () => {
  try {
    const schemaPath = path.join(__dirname, '../../schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schemaSql);
    console.log('Database initialized and seeded successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
    // Don't exit process here, maybe DB isn't ready yet, let docker restart handling it or retry
  }
};

// Auto-initialize on start (simple approach for this task)
// In production, might use migrations tool
setTimeout(initDb, 2000); 

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
