// Email Sync Scheduler
// Runs periodic email syncs from all configured accounts

const imapService = require('./imapService');
const cron = require('node-cron');

class EmailSyncScheduler {
  constructor() {
    this.task = null;
    this.isRunning = false;
  }

  /**
   * Start the scheduler with email account credentials
   * @param {Object} credentialsMap - Map of email -> password from WHM
   * @param {string} schedule - Cron schedule (default: every 15 minutes)
   */
  start(credentialsMap, schedule = '*/15 * * * *') {
    if (this.isRunning) {
      console.log('⚠️  Email sync scheduler already running');
      return;
    }

    this.credentialsMap = credentialsMap;

    // Schedule the sync task
    this.task = cron.schedule(schedule, () => {
      console.log(`\n⏰ [${new Date().toISOString()}] Starting scheduled email sync...`);
      this.runSync()
        .then(result => {
          console.log(`✅ Sync completed: ${result.synced} emails synced, ${result.failed} failed`);
        })
        .catch(error => {
          console.error('❌ Sync failed:', error.message);
        });
    });

    this.isRunning = true;
    console.log(`✅ Email sync scheduler started (schedule: "${schedule}")`);
    console.log('📧 Sync will run automatically every 15 minutes');
  }

  /**
   * Run a sync immediately
   */
  async runSync() {
    if (!this.credentialsMap) {
      console.log('⏳ Email sync: waiting for credentials...');
      return { synced: 0, skipped: 0, waiting: 'credentials not configured' };
    }
    return await imapService.syncAllAccounts(this.credentialsMap);
  }

  /**
   * Stop the scheduler
   */
  stop() {
    if (this.task) {
      this.task.stop();
      this.task = null;
      this.isRunning = false;
      console.log('⏹️  Email sync scheduler stopped');
    }
  }
}

module.exports = new EmailSyncScheduler();
