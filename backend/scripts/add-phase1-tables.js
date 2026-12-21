const pool = require('../config/database');

async function createPhase1Tables() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Check-ins table (for geolocation tracking)
    await client.query(`
      CREATE TABLE IF NOT EXISTS check_ins (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        user_id INTEGER NOT NULL REFERENCES users(id),
        check_in_type VARCHAR(50) NOT NULL CHECK (check_in_type IN ('office', 'field', 'home')),
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        location_verified BOOLEAN DEFAULT FALSE,
        verification_distance_meters DECIMAL(10, 2),
        photo_url TEXT,
        check_in_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_check_ins_user_id ON check_ins(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_check_ins_created_at ON check_ins(created_at)`);

    // Failed check-in attempts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS check_in_attempts (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        user_id INTEGER NOT NULL REFERENCES users(id),
        attempted_check_in_type VARCHAR(50) NOT NULL,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        distance_from_office DECIMAL(10, 2),
        reason_failed VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_check_in_attempts_user_id ON check_in_attempts(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_check_in_attempts_created_at ON check_in_attempts(created_at)`);

    // Tasks table (for task management)
    await client.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        user_id INTEGER NOT NULL REFERENCES users(id),
        assigned_by INTEGER REFERENCES users(id),
        title VARCHAR(500) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'overdue', 'completed')),
        category VARCHAR(100) NOT NULL,
        priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
        due_date TIMESTAMP NOT NULL,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category)`);

    // Approvals table (for approval workflows)
    await client.query(`
      CREATE TABLE IF NOT EXISTS approvals (
        id SERIAL PRIMARY KEY,
        uuid UUID DEFAULT gen_random_uuid(),
        requester_id INTEGER NOT NULL REFERENCES users(id),
        approver_id INTEGER NOT NULL REFERENCES users(id),
        title VARCHAR(500) NOT NULL,
        description TEXT,
        related_entity_type VARCHAR(100),
        related_entity_id INTEGER,
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'in_review')),
        priority VARCHAR(20) DEFAULT 'medium',
        due_date TIMESTAMP,
        approved_at TIMESTAMP,
        rejected_at TIMESTAMP,
        approval_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_approvals_approver_id ON approvals(approver_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_approvals_requester_id ON approvals(requester_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_approvals_status ON approvals(status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_approvals_created_at ON approvals(created_at)`);

    // Work modes table (for user preferences)
    await client.query(`
      CREATE TABLE IF NOT EXISTS work_modes (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
        office_latitude DECIMAL(10, 8),
        office_longitude DECIMAL(11, 8),
        office_verification_radius_meters DECIMAL(10, 2) DEFAULT 200,
        is_scheduled_workday BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_work_modes_user_id ON work_modes(user_id)`);

    // Task assignments table (for team oversight)
    await client.query(`
      CREATE TABLE IF NOT EXISTS task_assignments (
        id SERIAL PRIMARY KEY,
        task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        assigned_to_user_id INTEGER NOT NULL REFERENCES users(id),
        assigned_by_user_id INTEGER NOT NULL REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_task_assignments_task_id ON task_assignments(task_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_task_assignments_assigned_to ON task_assignments(assigned_to_user_id)`);

    await client.query('COMMIT');
    console.log('✅ Phase 1 database tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating Phase 1 tables:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run if called directly
if (require.main === module) {
  createPhase1Tables()
    .then(() => {
      console.log('✅ Database migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    });
}

module.exports = createPhase1Tables;
