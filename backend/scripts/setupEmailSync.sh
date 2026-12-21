#!/bin/bash

# Email Sync System Setup Script
# This script helps set up the email sync system with all dependencies

set -e

echo "🚀 NTS Dashboard Email Sync Setup"
echo "=================================="
echo ""

# Check Node.js installation
echo "✓ Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi
echo "✓ Node.js $(node -v) found"

# Install dependencies
echo ""
echo "📦 Installing email sync dependencies..."
npm install imap mailparser node-cron

# Create email schema
echo ""
echo "🗄️  Creating database schema..."
node scripts/createEmailSchema.js

# Create .env template
echo ""
echo "📝 Creating .env configuration template..."

ENV_FILE=".env"

if [ ! -f "$ENV_FILE" ]; then
    cat > "$ENV_FILE" << 'EOF'
# Database Configuration
DB_HOST=localhost
DB_USER=nts_user
DB_PASSWORD=your_db_password
DB_NAME=nts_dashboard

# Email Sync Configuration
EMAIL_IMAP_PORT=993
EMAIL_SYNC_SCHEDULE="*/15 * * * *"

# Email Account Passwords
# Add one line per email account: EMAIL_PASSWORD_<ACCOUNT_ID>=password
# Account IDs can be found in config/emailAccounts.js

# Namibia Technology Solutions (namtech.com.na)
EMAIL_PASSWORD_INFO_NAMTECH=
EMAIL_PASSWORD_FANUEL_NAMTECH=
EMAIL_PASSWORD_GISBERT_NAMTECH=
EMAIL_PASSWORD_ERICA_NAMTECH=
EMAIL_PASSWORD_SUPPORT_NAMTECH=
EMAIL_PASSWORD_SALES_NAMTECH=
EMAIL_PASSWORD_JEREMY_NAMTECH=
EMAIL_PASSWORD_JULIUS_NAMTECH=

# Effective Media Group (effectivemedia.com.na)
EMAIL_PASSWORD_INFO_EFFECTIVEMEDIA=
EMAIL_PASSWORD_DAVID_EFFECTIVEMEDIA=
EMAIL_PASSWORD_ERICA_EFFECTIVEMEDIA=
EMAIL_PASSWORD_SHIMWE_EFFECTIVEMEDIA=

# Efficiente Investment Group (efficientegroup.com)
EMAIL_PASSWORD_INFO_EFFICIENTEGROUP=
EMAIL_PASSWORD_DAVID_EFFICIENTEGROUP=
EMAIL_PASSWORD_ERICA_EFFICIENTEGROUP=
EMAIL_PASSWORD_ABSAI_EFFICIENTEGROUP=
EMAIL_PASSWORD_SHIMWE_EFFICIENTEGROUP=

# Agility Logistics Group (agilitylogistics.com.na)
EMAIL_PASSWORD_INFO_AGILITYLOGISTICS=
EMAIL_PASSWORD_FANUEL_AGILITYLOGISTICS=

# Windhoek Stationery & Stamps (rubberstamps.com.na)
EMAIL_PASSWORD_INFO_RUBBERSTAMPS=
EMAIL_PASSWORD_FANUEL_RUBBERSTAMPS=
EMAIL_PASSWORD_ERICA_RUBBERSTAMPS=
EMAIL_PASSWORD_GISBERT_RUBBERSTAMPS=
EOF
    echo "✓ .env template created: $ENV_FILE"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and add email passwords from cPanel!"
else
    echo "⚠️  .env already exists, skipping creation"
fi

echo ""
echo "✅ Email sync setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Edit .env and add email account passwords from cPanel"
echo "2. Update backend/server.js to include email routes"
echo "3. Restart the backend server"
echo ""
echo "📚 For detailed setup instructions, see EMAIL_SYNC_SETUP.md"
