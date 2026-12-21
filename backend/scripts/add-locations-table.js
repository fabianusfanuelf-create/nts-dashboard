const pool = require('../config/database');

async function createLocationsTable() {
  try {
    console.log('Creating user_locations table...');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_locations (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        accuracy DECIMAL(10, 2),
        in_office BOOLEAN DEFAULT false,
        location_type VARCHAR(50) DEFAULT 'login',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Creating indexes...');
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_user_locations_user_id ON user_locations(user_id);
      CREATE INDEX IF NOT EXISTS idx_user_locations_created_at ON user_locations(created_at);
      CREATE INDEX IF NOT EXISTS idx_user_locations_in_office ON user_locations(in_office);
    `);

    console.log('✓ user_locations table created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating table:', error);
    process.exit(1);
  }
}

createLocationsTable();
