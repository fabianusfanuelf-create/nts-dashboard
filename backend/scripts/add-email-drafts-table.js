const pool = require('../config/database');

async function createEmailDraftsTable() {
  try {
    console.log('Creating email_drafts table...');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS email_drafts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_to VARCHAR(255) NOT NULL,
        recipient_cc VARCHAR(255),
        recipient_bcc VARCHAR(255),
        subject VARCHAR(500) NOT NULL,
        body TEXT NOT NULL,
        tender_id INTEGER REFERENCES tenders(id),
        invoice_id INTEGER REFERENCES invoices(id),
        status VARCHAR(50) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Creating indexes...');
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_email_drafts_user_id ON email_drafts(user_id);
      CREATE INDEX IF NOT EXISTS idx_email_drafts_status ON email_drafts(status);
      CREATE INDEX IF NOT EXISTS idx_email_drafts_created_at ON email_drafts(created_at);
    `);

    console.log('✓ email_drafts table created successfully!');
    console.log('✓ Email drafts can be created, read, and deleted');
    console.log('✓ NO EMAIL SENDING CAPABILITY - must be done manually');
    process.exit(0);
  } catch (error) {
    console.error('Error creating table:', error);
    process.exit(1);
  }
}

createEmailDraftsTable();
