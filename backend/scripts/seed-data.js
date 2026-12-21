const pool = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { hashPassword } = require('../middleware/auth');

async function seedDatabase() {
  try {
    console.log('Seeding sample data...');

    // Hash test passwords
    const johnPasswordHash = await hashPassword('password123');
    const adminPasswordHash = await hashPassword('admin123');

    // Insert users
    const users = [
      { uuid: uuidv4(), email: 'admin@nts.com', first_name: 'Admin', last_name: 'User', department: 'Admin', role: 'admin', password: adminPasswordHash },
      { uuid: uuidv4(), email: 'john@nts.com', first_name: 'John', last_name: 'Kazembe', department: 'Sales', role: 'employee', password: johnPasswordHash },
      { uuid: uuidv4(), email: 'amara@nts.com', first_name: 'Amara', last_name: 'Ndiaye', department: 'Operations', role: 'employee', password: johnPasswordHash },
      { uuid: uuidv4(), email: 'thabiso@nts.com', first_name: 'Thabiso', last_name: 'Mokoena', department: 'Procurement', role: 'employee', password: johnPasswordHash },
      { uuid: uuidv4(), email: 'leah@nts.com', first_name: 'Leah', last_name: 'Mukupa', department: 'Finance', role: 'employee', password: johnPasswordHash },
      { uuid: uuidv4(), email: 'david@nts.com', first_name: 'David', last_name: 'Nyoni', department: 'IT', role: 'employee', password: johnPasswordHash },
    ];

    const userIds = [];
    for (const user of users) {
      const result = await pool.query(
        'INSERT INTO users (uuid, email, first_name, last_name, department, role, password_hash) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        [user.uuid, user.email, user.first_name, user.last_name, user.department, user.role, user.password]
      );
      userIds.push(result.rows[0].id);
    }
    console.log('✓ Inserted 1 admin user and 5 employees');

    // Insert emails
    const emails = [
      { from_email: 'client1@company.com', to_email: 'john@nts.com', subject: 'URGENT: Tender RFQ - Namibia Water Corp', priority: 'high', status: 'unread', category: 'tender', user_id: userIds[1] },
      { from_email: 'client2@company.com', to_email: 'john@nts.com', subject: 'Quote Request - 50x Industrial Pumps', priority: 'high', status: 'pending', category: 'sales', user_id: userIds[1] },
      { from_email: 'finance@nts.com', to_email: 'leah@nts.com', subject: 'Invoice #NTS-2024-089 - Payment Received', priority: 'normal', status: 'read', category: 'finance', user_id: userIds[4] },
      { from_email: 'supplier@electrical.com', to_email: 'thabiso@nts.com', subject: 'Delivery Confirmation - Order #123', priority: 'normal', status: 'read', category: 'purchase', user_id: userIds[3] },
      { from_email: 'prospect@newclient.com', to_email: 'john@nts.com', subject: 'Interested in Your Services', priority: 'high', status: 'unread', category: 'new-sales', user_id: userIds[1] },
      { from_email: 'follow-up@company.com', to_email: 'john@nts.com', subject: 'Follow-up: Previous Discussion', priority: 'medium', status: 'pending', category: 'follow-up', user_id: userIds[1] },
      { from_email: 'tender@govt.na', to_email: 'thabiso@nts.com', subject: 'Tender Notification - Infrastructure Project', priority: 'high', status: 'unread', category: 'tender', user_id: userIds[3] },
      { from_email: 'feedback@client.com', to_email: 'john@nts.com', subject: 'Project Feedback and Next Steps', priority: 'medium', status: 'read', category: 'follow-up', user_id: userIds[1] },
    ];

    for (const email of emails) {
      await pool.query(
        'INSERT INTO emails (uuid, from_email, to_email, subject, priority, status, category, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [uuidv4(), email.from_email, email.to_email, email.subject, email.priority, email.status, email.category, email.user_id]
      );
    }
    console.log('✓ Inserted 8 emails');

    // Insert tenders
    const tenders = [
      { uuid: uuidv4(), title: 'Electrical Supplies Tender', company_name: 'Namibia Water Corporation', due_date: '2024-11-05', complexity: 'medium', needs_samples: false, status: 'active' },
      { uuid: uuidv4(), title: 'Steel & Fabrication Services', company_name: 'Ministry of Works', due_date: '2024-11-12', complexity: 'high', needs_samples: true, status: 'active' },
      { uuid: uuidv4(), title: 'IT Equipment Supply', company_name: 'Namibia University', due_date: '2024-11-20', complexity: 'low', needs_samples: false, status: 'active' },
    ];

    const tenderIds = [];
    for (const tender of tenders) {
      const result = await pool.query(
        'INSERT INTO tenders (uuid, title, company_name, due_date, complexity, needs_samples, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        [tender.uuid, tender.title, tender.company_name, tender.due_date, tender.complexity, tender.needs_samples, tender.status]
      );
      tenderIds.push(result.rows[0].id);
    }
    console.log('✓ Inserted 3 tenders');

    // Insert invoices
    const invoices = [
      { uuid: uuidv4(), invoice_number: 'NTS-2024-095', client_name: 'Namibia Water Corp', amount: 45000, status: 'unpaid', due_date: '2024-11-15', issued_date: '2024-10-30', user_id: userIds[4] },
      { uuid: uuidv4(), invoice_number: 'NTS-2024-094', client_name: 'Nictus Electronics', amount: 32500, status: 'paid', due_date: '2024-11-10', issued_date: '2024-10-28', user_id: userIds[4] },
      { uuid: uuidv4(), invoice_number: 'NTS-2024-093', client_name: 'Power Systems Ltd', amount: 67800, status: 'unpaid', due_date: '2024-11-12', issued_date: '2024-10-25', user_id: userIds[4] },
      { uuid: uuidv4(), invoice_number: 'NTS-2024-092', client_name: 'Ministry of Works', amount: 125000, status: 'paid', due_date: '2024-11-05', issued_date: '2024-10-20', user_id: userIds[4] },
      { uuid: uuidv4(), invoice_number: 'NTS-2024-091', client_name: 'Namibia University', amount: 55200, status: 'pending', due_date: '2024-11-20', issued_date: '2024-10-18', user_id: userIds[4] },
    ];

    for (const invoice of invoices) {
      await pool.query(
        'INSERT INTO invoices (uuid, invoice_number, client_name, amount, status, due_date, issued_date, user_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [invoice.uuid, invoice.invoice_number, invoice.client_name, invoice.amount, invoice.status, invoice.due_date, invoice.issued_date, invoice.user_id]
      );
    }
    console.log('✓ Inserted 5 invoices');

    // Insert performance metrics
    const metrics = [
      { user_id: userIds[1], metric_name: 'Targets Met', value: 92, period: 'october' },
      { user_id: userIds[1], metric_name: 'Email Response Time', value: 88, period: 'october' },
      { user_id: userIds[1], metric_name: 'Client Satisfaction', value: 98, period: 'october' },
      { user_id: userIds[2], metric_name: 'Operations Efficiency', value: 89, period: 'october' },
      { user_id: userIds[2], metric_name: 'Team Productivity', value: 95, period: 'october' },
      { user_id: userIds[3], metric_name: 'Tender Submissions', value: 75, period: 'october' },
      { user_id: userIds[3], metric_name: 'Cost Efficiency', value: 82, period: 'october' },
      { user_id: userIds[3], metric_name: 'Supplier Management', value: 78, period: 'october' },
      { user_id: userIds[4], metric_name: 'Invoice Accuracy', value: 99, period: 'october' },
      { user_id: userIds[4], metric_name: 'Collection Rate', value: 85, period: 'october' },
    ];

    for (const metric of metrics) {
      await pool.query(
        'INSERT INTO performance_metrics (user_id, metric_name, value, period) VALUES ($1, $2, $3, $4)',
        [metric.user_id, metric.metric_name, metric.value, metric.period]
      );
    }
    console.log('✓ Inserted 10 performance metrics');

    console.log('\n✅ Sample data seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedDatabase();
