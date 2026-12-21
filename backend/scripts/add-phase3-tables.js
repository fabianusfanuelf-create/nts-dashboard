const pool = require('../config/database');

async function createPhase3Tables() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Clients & Suppliers (create first - referenced by other tables)
    await client.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        company_name VARCHAR(255) NOT NULL,
        contact_person VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(20),
        address TEXT,
        city VARCHAR(100),
        country VARCHAR(100),
        website VARCHAR(255),
        industry VARCHAR(100),
        client_type VARCHAR(50) NOT NULL DEFAULT 'client' CHECK (client_type IN ('client', 'supplier', 'partner')),
        status VARCHAR(50) DEFAULT 'active',
        annual_spend DECIMAL(15, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_type ON clients(client_type)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_clients_company ON clients(company_name)`);

    // Client contacts
    await client.query(`
      CREATE TABLE IF NOT EXISTS client_contacts (
        id SERIAL PRIMARY KEY,
        client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
        contact_name VARCHAR(255) NOT NULL,
        contact_title VARCHAR(100),
        email VARCHAR(255),
        phone VARCHAR(20),
        is_primary BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_contacts_client ON client_contacts(client_id)`);

    // Projects table
    await client.query(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'paused', 'completed', 'archived')),
        project_manager_id INTEGER NOT NULL REFERENCES users(id),
        client_id INTEGER REFERENCES clients(id),
        start_date TIMESTAMP,
        end_date TIMESTAMP,
        budget DECIMAL(15, 2),
        progress_percentage INTEGER DEFAULT 0,
        priority VARCHAR(20) DEFAULT 'medium',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_projects_project_manager ON projects(project_manager_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_projects_client ON projects(client_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)`);

    // Project milestones
    await client.query(`
      CREATE TABLE IF NOT EXISTS project_milestones (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        due_date TIMESTAMP NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_milestones_project ON project_milestones(project_id)`);

    // Enhanced Tenders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tenders (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        company_name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'awarded', 'lost', 'withdrawn')),
        complexity VARCHAR(50),
        due_date TIMESTAMP NOT NULL,
        bid_amount DECIMAL(15, 2),
        bid_decision VARCHAR(20) CHECK (bid_decision IN ('bid', 'no_bid', 'pending')),
        assigned_to_id INTEGER REFERENCES users(id),
        client_id INTEGER REFERENCES clients(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_tenders_status ON tenders(status)`);

    // Business Development pipeline
    await client.query(`
      CREATE TABLE IF NOT EXISTS bd_opportunities (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        opportunity_type VARCHAR(100),
        stage VARCHAR(50) NOT NULL DEFAULT 'lead' CHECK (stage IN ('lead', 'prospect', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost')),
        estimated_value DECIMAL(15, 2),
        close_date TIMESTAMP,
        assigned_to_id INTEGER NOT NULL REFERENCES users(id),
        client_id INTEGER REFERENCES clients(id),
        probability_percent INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_bd_stage ON bd_opportunities(stage)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_bd_assigned ON bd_opportunities(assigned_to_id)`);

    // Finance Book (invoices and payments)
    await client.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        invoice_number VARCHAR(50) UNIQUE NOT NULL,
        client_id INTEGER NOT NULL REFERENCES clients(id),
        project_id INTEGER REFERENCES projects(id),
        amount DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'NAD',
        status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
        issued_date TIMESTAMP NOT NULL,
        due_date TIMESTAMP NOT NULL,
        paid_date TIMESTAMP,
        description TEXT,
        created_by_id INTEGER NOT NULL REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status)`);

    // Finance transactions/payments
    await client.query(`
      CREATE TABLE IF NOT EXISTS financial_transactions (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        invoice_id INTEGER REFERENCES invoices(id),
        transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN ('payment', 'refund', 'adjustment')),
        amount DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'NAD',
        transaction_date TIMESTAMP NOT NULL,
        description TEXT,
        recorded_by_id INTEGER NOT NULL REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_invoice ON financial_transactions(invoice_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_date ON financial_transactions(transaction_date)`);

    // Documents
    await client.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        file_path VARCHAR(500) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_size INTEGER,
        file_type VARCHAR(50),
        document_type VARCHAR(100),
        related_entity_type VARCHAR(100),
        related_entity_id INTEGER,
        uploaded_by_id INTEGER NOT NULL REFERENCES users(id),
        is_confidential BOOLEAN DEFAULT FALSE,
        version INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_documents_entity ON documents(related_entity_type, related_entity_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_documents_uploader ON documents(uploaded_by_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(document_type)`);

    // Team members/People
    await client.query(`
      CREATE TABLE IF NOT EXISTS team_members (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
        department VARCHAR(100),
        job_title VARCHAR(100),
        manager_id INTEGER REFERENCES users(id),
        team VARCHAR(100),
        skills TEXT,
        bio TEXT,
        avatar_url TEXT,
        phone_internal VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_team_members_dept ON team_members(department)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_team_members_manager ON team_members(manager_id)`);

    // Team assignments (for projects)
    await client.query(`
      CREATE TABLE IF NOT EXISTS project_team_assignments (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id),
        role VARCHAR(100),
        assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        removed_date TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_project_team_project ON project_team_assignments(project_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_project_team_user ON project_team_assignments(user_id)`);

    await client.query('COMMIT');
    console.log('✅ Phase 3 database tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating Phase 3 tables:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run if called directly
if (require.main === module) {
  createPhase3Tables()
    .then(() => {
      console.log('✅ Phase 3 database migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    });
}

module.exports = createPhase3Tables;
