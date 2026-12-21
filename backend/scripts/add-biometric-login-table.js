const pool = require('../config/database');

async function addBiometricLoginTable() {
  try {
    console.log('Creating login_logs table for biometric authentication...');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS login_logs (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        email VARCHAR(255) NOT NULL,
        selfie_data LONGTEXT,
        login_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        device_info VARCHAR(500),
        ip_address VARCHAR(45),
        verification_status VARCHAR(50) DEFAULT 'verified',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_login_timestamp (login_timestamp)
      )
    `);

    console.log('✅ login_logs table created successfully');

    // Update users table to add biometric_verified column
    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS last_selfie_path VARCHAR(500),
      ADD COLUMN IF NOT EXISTS biometric_verified BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS last_login_timestamp TIMESTAMP
    `);

    console.log('✅ Users table updated with biometric columns');
    console.log('✅ Biometric authentication setup complete!');

    process.exit(0);
  } catch (error) {
    console.error('Error setting up biometric login:', error);
    process.exit(1);
  }
}

addBiometricLoginTable();
