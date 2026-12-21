// Email Account Configuration - Maps companies, accounts, and user access
// This is the source of truth for which emails belong to which company/user

module.exports = {
  // Email account configuration with IMAP details
  accounts: [
    // ===== Namibia Technology Solutions (namtech.com.na) =====
    {
      id: 'info-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'info@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: [1, 2, 3, 4, 5, 6]  // All users
    },
    {
      id: 'fanuel-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'fanuel@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: [1, 2, 5]  // john, amara, david
    },
    {
      id: 'gisbert-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'gisbert@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: [1, 3, 5, 6]  // john, thabiso, david, admin
    },
    {
      id: 'erica-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'erica@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: [1, 4, 6]  // john, leah, admin
    },
    {
      id: 'support-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'support@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: [1, 2, 3, 5, 6]  // john, amara, thabiso, david, admin
    },
    {
      id: 'sales-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'sales@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['fabianus', 'gisbert']
    },
    {
      id: 'jeremy-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'jeremy@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['jeremy']
    },
    {
      id: 'julius-namtech',
      company: 'Namibia Technology Solutions',
      domain: 'namtech.com.na',
      email: 'julius@namtech.com.na',
      imapServer: 'mail.namtech.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david']
    },

    // ===== Effective Media Group (effectivemedia.com.na) =====
    {
      id: 'info-effectivemedia',
      company: 'Effective Media Group',
      domain: 'effectivemedia.com.na',
      email: 'info@effectivemedia.com.na',
      imapServer: 'mail.effectivemedia.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david', 'erica']
    },
    {
      id: 'david-effectivemedia',
      company: 'Effective Media Group',
      domain: 'effectivemedia.com.na',
      email: 'david@effectivemedia.com.na',
      imapServer: 'mail.effectivemedia.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david']
    },
    {
      id: 'erica-effectivemedia',
      company: 'Effective Media Group',
      domain: 'effectivemedia.com.na',
      email: 'erica@effectivemedia.com.na',
      imapServer: 'mail.effectivemedia.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['erica']
    },
    {
      id: 'shimwe-effectivemedia',
      company: 'Effective Media Group',
      domain: 'effectivemedia.com.na',
      email: 'shimwe@effectivemedia.com.na',
      imapServer: 'mail.effectivemedia.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david']
    },

    // ===== Efficiente Investment Group (efficientegroup.com) =====
    {
      id: 'info-efficientegroup',
      company: 'Efficiente Investment Group',
      domain: 'efficientegroup.com',
      email: 'info@efficientegroup.com',
      imapServer: 'mail.efficientegroup.com',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david', 'erica', 'absai']
    },
    {
      id: 'david-efficientegroup',
      company: 'Efficiente Investment Group',
      domain: 'efficientegroup.com',
      email: 'david@efficientegroup.com',
      imapServer: 'mail.efficientegroup.com',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david']
    },
    {
      id: 'erica-efficientegroup',
      company: 'Efficiente Investment Group',
      domain: 'efficientegroup.com',
      email: 'erica@efficientegroup.com',
      imapServer: 'mail.efficientegroup.com',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['erica']
    },
    {
      id: 'absai-efficientegroup',
      company: 'Efficiente Investment Group',
      domain: 'efficientegroup.com',
      email: 'absai@efficientegroup.com',
      imapServer: 'mail.efficientegroup.com',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['absai']
    },
    {
      id: 'shimwe-efficientegroup',
      company: 'Efficiente Investment Group',
      domain: 'efficientegroup.com',
      email: 'shimwe@efficientegroup.com',
      imapServer: 'mail.efficientegroup.com',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['david']
    },

    // ===== Agility Logistics Group (agilitylogistics.com.na) =====
    {
      id: 'info-agilitylogistics',
      company: 'Agility Logistics Group',
      domain: 'agilitylogistics.com.na',
      email: 'info@agilitylogistics.com.na',
      imapServer: 'mail.agilitylogistics.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['fabianus']
    },
    {
      id: 'fanuel-agilitylogistics',
      company: 'Agility Logistics Group',
      domain: 'agilitylogistics.com.na',
      email: 'fanuel@agilitylogistics.com.na',
      imapServer: 'mail.agilitylogistics.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['fabianus']
    },

    // ===== Windhoek Stationery & Stamps (rubberstamps.com.na) =====
    {
      id: 'info-rubberstamps',
      company: 'Windhoek Stationery & Stamps',
      domain: 'rubberstamps.com.na',
      email: 'info@rubberstamps.com.na',
      imapServer: 'mail.rubberstamps.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['fabianus', 'erica', 'gisbert']
    },
    {
      id: 'fanuel-rubberstamps',
      company: 'Windhoek Stationery & Stamps',
      domain: 'rubberstamps.com.na',
      email: 'fanuel@rubberstamps.com.na',
      imapServer: 'mail.rubberstamps.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['fabianus']
    },
    {
      id: 'erica-rubberstamps',
      company: 'Windhoek Stationery & Stamps',
      domain: 'rubberstamps.com.na',
      email: 'erica@rubberstamps.com.na',
      imapServer: 'mail.rubberstamps.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['erica']
    },
    {
      id: 'gisbert-rubberstamps',
      company: 'Windhoek Stationery & Stamps',
      domain: 'rubberstamps.com.na',
      email: 'gisbert@rubberstamps.com.na',
      imapServer: 'mail.rubberstamps.com.na',
      imapPort: 993,
      imapSecure: true,
      allowedUsers: ['gisbert']
    }
  ],

  // Team member configurations with usernames and email credentials mapping
  teamMembers: {
    fabianus: {
      name: 'Fabianus Fanuel',
      email: 'fanuel@namtech.com.na',
      role: 'admin',
      imapUsername: 'fanuel@namtech.com.na'
    },
    gisbert: {
      name: 'Gisbert Itenge',
      email: 'gisbert@namtech.com.na',
      role: 'admin',
      imapUsername: 'gisbert@namtech.com.na'
    },
    erica: {
      name: 'Erica Nghaalukako',
      email: 'erica@namtech.com.na',
      role: 'admin',
      imapUsername: 'erica@namtech.com.na'
    },
    jeremy: {
      name: 'Jeremy Akwenye',
      email: 'jeremy@namtech.com.na',
      role: 'user',
      imapUsername: 'jeremy@namtech.com.na'
    },
    david: {
      name: 'David Julius',
      email: 'julius@namtech.com.na',
      role: 'admin',
      imapUsername: 'julius@namtech.com.na'
    },
    absai: {
      name: 'Absai Shimali',
      email: 'absai@efficientegroup.com',
      role: 'user',
      imapUsername: 'absai@efficientegroup.com'
    }
  }
};
