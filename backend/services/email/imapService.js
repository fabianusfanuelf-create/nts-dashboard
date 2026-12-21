// IMAP Service - Handles connections to email accounts and email pulling
// Supports IMAP protocol for syncing emails from mail servers

const Imap = require('imap');
const { simpleParser } = require('mailparser');
const db = require('../../config/database');
const emailAccounts = require('../../config/emailAccounts');

class ImapService {
  constructor() {
    this.connections = {};
    this.syncInProgress = {};
  }

  /**
   * Create IMAP connection for an email account
   * @param {string} accountId - Account ID from config
   * @param {string} password - Email account password from cPanel
   */
  async createConnection(accountId, password) {
    const account = emailAccounts.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error(`Account not found: ${accountId}`);
    }

    const imap = new Imap({
      user: account.email,
      password: password,
      host: account.imapServer,
      port: account.imapPort,
      tls: account.imapSecure,
      tlsOptions: { rejectUnauthorized: false },
      autotls: 'always',
      keepalive: { interval: 30000, idleInterval: 30000 },
      debug: process.env.DEBUG_IMAP ? console.log : undefined
    });

    return new Promise((resolve, reject) => {
      imap.openBox('INBOX', false, (err, box) => {
        if (err) reject(err);
        else resolve({ imap, box });
      });
    });
  }

  /**
   * Sync emails from an account
   */
  async syncAccount(accountId, password, lastSyncDate = null) {
    const account = emailAccounts.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error(`Account not found: ${accountId}`);
    }

    if (this.syncInProgress[accountId]) {
      console.log(`⏭️  Sync already in progress for ${account.email}`);
      return { skipped: true };
    }

    this.syncInProgress[accountId] = true;
    const startTime = new Date();

    try {
      console.log(`🔄 Syncing emails from ${account.email}...`);

      // Get or create email account record
      let [emailAccountRecord] = await db.query(
        'SELECT id FROM email_accounts WHERE account_id = ?',
        [accountId]
      );

      if (!emailAccountRecord) {
        const result = await db.query(
          `INSERT INTO email_accounts
           (account_id, company, domain, email_address, imap_server, imap_port, imap_secure, sync_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            accountId,
            account.company,
            account.domain,
            account.email,
            account.imapServer,
            account.imapPort,
            account.imapSecure ? 1 : 0,
            'syncing'
          ]
        );
        emailAccountRecord = { id: result.insertId };
      } else {
        await db.query(
          'UPDATE email_accounts SET sync_status = ?, last_sync_time = NOW() WHERE id = ?',
          ['syncing', emailAccountRecord.id]
        );
      }

      const { imap, box } = await this.createConnection(accountId, password);

      // Build search criteria
      let criteria = ['ALL'];
      if (lastSyncDate) {
        const sinceDate = new Date(lastSyncDate);
        sinceDate.setDate(sinceDate.getDate() - 1); // Sync from 1 day before
        criteria = ['SINCE', sinceDate];
      }

      // Search for emails
      const emails = await new Promise((resolve, reject) => {
        imap.search(criteria, (err, results) => {
          if (err) reject(err);
          else resolve(results || []);
        });
      });

      console.log(`📨 Found ${emails.length} emails to process from ${account.email}`);

      let synced = 0;
      let failed = 0;

      // Process emails in batches
      const batchSize = 10;
      for (let i = 0; i < emails.length; i += batchSize) {
        const batch = emails.slice(i, i + batchSize);
        const f = imap.fetch(batch, { bodies: '' });

        await new Promise((resolve, reject) => {
          f.on('message', async (msg, seqno) => {
            try {
              const parsed = await simpleParser(msg);
              await this.storeEmail(emailAccountRecord.id, parsed, accountId, account);
              synced++;
            } catch (error) {
              console.error(`❌ Error parsing email ${seqno}:`, error.message);
              failed++;
            }
          });

          f.on('error', reject);
          f.on('end', resolve);
        });
      }

      // Log sync completion
      const endTime = new Date();
      const duration = Math.floor((endTime - startTime) / 1000);

      await db.query(
        `INSERT INTO email_sync_logs
         (email_account_id, sync_type, emails_synced, status, start_time, end_time, duration_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [emailAccountRecord.id, 'imap', synced, 'success', startTime, endTime, duration]
      );

      // Update account status
      await db.query(
        'UPDATE email_accounts SET sync_status = ?, last_sync_time = NOW() WHERE id = ?',
        ['synced', emailAccountRecord.id]
      );

      imap.end();

      console.log(`✅ Synced ${synced} emails from ${account.email} (${failed} failed)`);
      return { synced, failed, duration };

    } catch (error) {
      console.error(`❌ Sync failed for ${accountId}:`, error.message);

      // Log error
      const endTime = new Date();
      const duration = Math.floor((endTime - startTime) / 1000);

      const [emailAccountRecord] = await db.query(
        'SELECT id FROM email_accounts WHERE account_id = ?',
        [accountId]
      );

      if (emailAccountRecord) {
        await db.query(
          `INSERT INTO email_sync_logs
           (email_account_id, sync_type, status, error_message, start_time, end_time, duration_seconds)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [emailAccountRecord.id, 'imap', 'error', error.message, startTime, endTime, duration]
        );

        await db.query(
          'UPDATE email_accounts SET sync_status = ? WHERE id = ?',
          ['error', emailAccountRecord.id]
        );
      }

      throw error;

    } finally {
      delete this.syncInProgress[accountId];
    }
  }

  /**
   * Store parsed email in database
   */
  async storeEmail(emailAccountId, parsed, accountId, accountConfig) {
    try {
      // Check if email already exists
      const [existing] = await db.query(
        'SELECT id FROM emails WHERE email_account_id = ? AND message_id = ?',
        [emailAccountId, parsed.messageId || '']
      );

      if (existing) {
        return; // Email already synced
      }

      // Extract key email fields
      const from = parsed.from?.text || '';
      const subject = parsed.subject || '(No Subject)';
      const receivedAt = parsed.date || new Date();
      const messageId = parsed.messageId || `${Date.now()}-${Math.random()}`;
      const priority = parsed.priority || 'normal';

      // Get body content
      let body = parsed.text || '';
      let htmlBody = parsed.html || '';

      // Extract priority from headers if present
      const priorityHeader = parsed.headers?.get('x-priority');
      if (priorityHeader) {
        if (priorityHeader.includes('1') || priorityHeader.includes('high')) {
          priority = 'high';
        } else if (priorityHeader.includes('5') || priorityHeader.includes('low')) {
          priority = 'low';
        }
      }

      // Insert email
      const result = await db.query(
        `INSERT INTO emails
         (email_account_id, from_address, from_name, to_address, subject, body, html_body,
          received_at, priority, message_id, email_company, email_domain)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          emailAccountId,
          from,
          parsed.from?.name || '',
          parsed.to?.text || '',
          subject,
          body.substring(0, 65535), // MySQL TEXT limit
          htmlBody.substring(0, 16777215), // MySQL LONGTEXT limit
          receivedAt,
          priority,
          messageId,
          accountConfig.company,
          accountConfig.domain
        ]
      );

      // Store attachments if present
      if (parsed.attachments && parsed.attachments.length > 0) {
        for (const attachment of parsed.attachments) {
          await db.query(
            `INSERT INTO email_attachments
             (email_id, filename, mime_type, size)
             VALUES (?, ?, ?, ?)`,
            [
              result.insertId,
              attachment.filename || 'attachment',
              attachment.contentType || 'application/octet-stream',
              attachment.size || 0
            ]
          );
        }
      }

    } catch (error) {
      console.error('Error storing email:', error.message);
      // Don't throw - continue syncing other emails
    }
  }

  /**
   * Sync all configured email accounts
   */
  async syncAllAccounts(credentialsMap) {
    const results = {
      total: 0,
      synced: 0,
      failed: 0,
      skipped: 0,
      waiting: [],
      errors: []
    };

    // Check which accounts have passwords
    const accountsWithPasswords = emailAccounts.accounts.filter(a => credentialsMap[a.email]);
    const accountsWaiting = emailAccounts.accounts.filter(a => !credentialsMap[a.email]);

    if (accountsWaiting.length > 0) {
      results.waiting = accountsWaiting.map(a => a.email);
      console.log(`\n⏳ ${accountsWaiting.length} email accounts waiting for passwords:`);
      accountsWaiting.forEach(a => console.log(`   - ${a.email}`));
    }

    if (accountsWithPasswords.length === 0) {
      console.log('\n📝 No email passwords configured yet.');
      console.log('⏰ Add EMAIL_PASSWORD_* variables to .env to enable syncing.');
      console.log('🔄 Sync will begin automatically once passwords are added and server restarts.\n');
      return results;
    }

    console.log(`\n🔄 Starting email sync for ${accountsWithPasswords.length}/${emailAccounts.accounts.length} accounts...\n`);

    for (const account of accountsWithPasswords) {
      const password = credentialsMap[account.email];
      try {
        const syncResult = await this.syncAccount(account.id, password);
        results.total++;
        results.synced += syncResult.synced || 0;
      } catch (error) {
        results.total++;
        results.failed++;
        results.errors.push(`${account.email}: ${error.message}`);
      }
    }

    results.skipped = accountsWaiting.length;

    if (results.total > 0) {
      console.log(`\n✅ Sync complete: ${results.synced} emails synced, ${results.failed} failed`);
    }
    if (results.waiting.length > 0) {
      console.log(`⏳ Waiting for passwords: ${results.waiting.length} accounts`);
    }

    return results;
  }
}

module.exports = new ImapService();
