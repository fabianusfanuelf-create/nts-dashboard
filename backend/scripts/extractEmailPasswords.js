// Extract Email Passwords from WHM API
// Uses WHM credentials to fetch email account passwords
// Stores them in .env format for secure configuration

const https = require('https');
const fs = require('fs');
const path = require('path');

// WHM Configuration - from the credentials provided
const WHM_CONFIG = {
  host: 'host.namtech.com.na',
  port: 2087,
  username: 'root',
  password: 'RP5p8R@j6m@D!n6h',
  rejectUnauthorized: false
};

// Email account mappings from emailAccounts.js
const emailMappings = {
  'namtech.com.na': [
    'info@namtech.com.na',
    'fanuel@namtech.com.na',
    'gisbert@namtech.com.na',
    'erica@namtech.com.na',
    'support@namtech.com.na',
    'sales@namtech.com.na',
    'jeremy@namtech.com.na',
    'julius@namtech.com.na'
  ],
  'effectivemedia.com.na': [
    'info@effectivemedia.com.na',
    'david@effectivemedia.com.na',
    'erica@effectivemedia.com.na',
    'shimwe@effectivemedia.com.na'
  ],
  'efficientegroup.com': [
    'info@efficientegroup.com',
    'david@efficientegroup.com',
    'erica@efficientegroup.com',
    'absai@efficientegroup.com',
    'shimwe@efficientegroup.com'
  ],
  'agilitylogistics.com.na': [
    'info@agilitylogistics.com.na',
    'fanuel@agilitylogistics.com.na'
  ],
  'rubberstamps.com.na': [
    'info@rubberstamps.com.na',
    'fanuel@rubberstamps.com.na',
    'erica@rubberstamps.com.na',
    'gisbert@rubberstamps.com.na'
  ]
};

/**
 * Make HTTPS request to WHM API
 */
function makeWHMRequest(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const auth = Buffer.from(`${WHM_CONFIG.username}:${WHM_CONFIG.password}`).toString('base64');

    const options = {
      hostname: WHM_CONFIG.host,
      port: WHM_CONFIG.port,
      path: path,
      method: method,
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      rejectUnauthorized: WHM_CONFIG.rejectUnauthorized
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

/**
 * Get email account password from cPanel
 */
async function getEmailPassword(domain, email) {
  try {
    // WHM API endpoint to get email account info
    const response = await makeWHMRequest(
      `/json-api/cpanel?cpanel_jsonapi_version=2&cpanel_jsonapi_module=Email&cpanel_jsonapi_func=listpops&domain=${domain}`,
      'GET'
    );

    if (response.cpanelresult && response.cpanelresult.data) {
      const account = response.cpanelresult.data.find(acc => acc.email === email);
      if (account) {
        return account.password || account.plaintext_password || null;
      }
    }
  } catch (error) {
    console.error(`Error fetching password for ${email}:`, error.message);
  }
  return null;
}

/**
 * Extract all email passwords and create .env file
 */
async function extractAllPasswords() {
  console.log('🔐 Extracting email passwords from WHM...\n');

  const envContent = [
    '# Auto-generated email configuration',
    '# Generated from WHM API extraction',
    '# DO NOT COMMIT THIS FILE - add to .gitignore\n',
    '# Database Configuration',
    'DB_HOST=localhost',
    'DB_USER=nts_user',
    'DB_PASSWORD=your_db_password',
    'DB_NAME=nts_dashboard\n',
    '# Email Sync Configuration',
    'EMAIL_IMAP_PORT=993',
    'EMAIL_SYNC_SCHEDULE="*/15 * * * *"\n',
    '# Email Account Passwords\n'
  ];

  let totalAccounts = 0;
  let successfulAccounts = 0;

  // Extract passwords for all domains
  for (const [domain, emails] of Object.entries(emailMappings)) {
    console.log(`📧 Processing domain: ${domain}`);

    for (const email of emails) {
      totalAccounts++;
      const localPart = email.split('@')[0];
      const accountId = `${localPart}-${domain.split('.')[0]}`.toUpperCase();
      const envKey = `EMAIL_PASSWORD_${accountId}`;

      try {
        console.log(`  ⏳ Fetching password for ${email}...`);
        const password = await getEmailPassword(domain, email);

        if (password) {
          envContent.push(`${envKey}=${password}`);
          console.log(`  ✅ ${email}`);
          successfulAccounts++;
        } else {
          envContent.push(`${envKey}=FAILED_TO_EXTRACT`);
          console.log(`  ⚠️  ${email} - could not extract password`);
        }
      } catch (error) {
        envContent.push(`${envKey}=ERROR_${error.message}`);
        console.log(`  ❌ ${email} - ${error.message}`);
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log('');
  }

  // Write .env file
  const envPath = path.join(__dirname, '../.env');
  fs.writeFileSync(envPath, envContent.join('\n') + '\n');

  console.log(`\n✅ Email password extraction complete!`);
  console.log(`📊 Results: ${successfulAccounts}/${totalAccounts} accounts succeeded`);
  console.log(`📝 .env file created at: ${envPath}`);

  if (successfulAccounts < totalAccounts) {
    console.log(`\n⚠️  Some passwords failed to extract. You may need to manually add them to .env`);
  }

  return {
    total: totalAccounts,
    successful: successfulAccounts,
    failed: totalAccounts - successfulAccounts,
    envPath: envPath
  };
}

// Run if executed directly
if (require.main === module) {
  extractAllPasswords()
    .then(result => {
      console.log(`\n🎉 Process complete`);
      process.exit(result.successful === result.total ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { extractAllPasswords, getEmailPassword };
