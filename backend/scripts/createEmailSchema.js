// Create email storage schema in PostgreSQL
// This adds tables for storing synced emails and tracking sync history

const db = require('../config/database');

async function createEmailSchema() {
  try {
    console.log('🔄 Creating email schema...');

    // Create all tables first
    console.log('📋 Creating email_accounts table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS email_accounts (
        id SERIAL PRIMARY KEY,
        account_id VARCHAR(100) UNIQUE NOT NULL,
        company VARCHAR(255) NOT NULL,
        domain VARCHAR(255) NOT NULL,
        email_address VARCHAR(255) UNIQUE NOT NULL,
        imap_server VARCHAR(255) NOT NULL,
        imap_port INTEGER NOT NULL,
        imap_secure BOOLEAN DEFAULT TRUE,
        last_sync_time TIMESTAMP,
        sync_status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS emails (
        id SERIAL PRIMARY KEY,
        email_account_id INTEGER NOT NULL REFERENCES email_accounts(id),
        from_address VARCHAR(255) NOT NULL,
        from_name VARCHAR(255),
        to_address VARCHAR(255),
        subject VARCHAR(255),
        body TEXT,
        html_body TEXT,
        received_at TIMESTAMP,
        sent_at TIMESTAMP,
        is_read BOOLEAN DEFAULT FALSE,
        is_flagged BOOLEAN DEFAULT FALSE,
        message_id VARCHAR(500),
        in_reply_to VARCHAR(500),
        priority VARCHAR(50),
        uid INTEGER,
        email_company VARCHAR(255) NOT NULL,
        email_domain VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(email_account_id, message_id)
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS email_attachments (
        id SERIAL PRIMARY KEY,
        email_id INTEGER NOT NULL REFERENCES emails(id),
        filename VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100),
        size INTEGER,
        attachment_data BYTEA,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS email_sync_logs (
        id SERIAL PRIMARY KEY,
        email_account_id INTEGER REFERENCES email_accounts(id),
        sync_type VARCHAR(50),
        emails_synced INTEGER DEFAULT 0,
        status VARCHAR(50),
        error_message TEXT,
        start_time TIMESTAMP,
        end_time TIMESTAMP,
        duration_seconds INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS email_access_control (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(100) NOT NULL,
        email_account_id INTEGER NOT NULL REFERENCES email_accounts(id),
        access_level VARCHAR(50) DEFAULT 'read',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, email_account_id)
      );
    `);

    // Create indexes
    await db.query(`CREATE INDEX IF NOT EXISTS idx_email_accounts_company ON email_accounts(company);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_email_accounts_email ON email_accounts(email_address);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_email_accounts_status ON email_accounts(sync_status);`);

    await db.query(`CREATE INDEX IF NOT EXISTS idx_emails_account ON emails(email_account_id);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_emails_from ON emails(from_address);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_emails_subject ON emails(subject);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_emails_received ON emails(received_at);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_emails_company ON emails(email_company);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_emails_message_id ON emails(message_id);`);

    await db.query(`CREATE INDEX IF NOT EXISTS idx_attachments_email ON email_attachments(email_id);`);

    await db.query(`CREATE INDEX IF NOT EXISTS idx_sync_logs_account ON email_sync_logs(email_account_id);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_sync_logs_status ON email_sync_logs(status);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_sync_logs_created ON email_sync_logs(created_at);`);

    await db.query(`CREATE INDEX IF NOT EXISTS idx_access_control_user ON email_access_control(user_id);`);
    await db.query(`CREATE INDEX IF NOT EXISTS idx_access_control_account ON email_access_control(email_account_id);`);

    console.log('✅ Email schema created successfully!');
    console.log('📊 Tables created:');
    console.log('   - email_accounts (24 companies/domains)');
    console.log('   - emails (synced email messages)');
    console.log('   - email_attachments (email attachments)');
    console.log('   - email_sync_logs (sync history)');
    console.log('   - email_access_control (user permissions)');

  } catch (error) {
    console.error('❌ Error creating email schema:', error.message);
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  createEmailSchema()
    .then(() => {
      console.log('\n✅ Schema creation complete');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Failed to create schema:', error);
      process.exit(1);
    });
}

module.exports = createEmailSchema;
