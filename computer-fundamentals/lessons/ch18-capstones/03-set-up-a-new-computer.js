(function () {
  window.LESSONS.push({
    id: 'set-up-a-new-computer',
    title: 'Capstone: Set Up and Secure a New Computer',
    summary: 'Use the OS, storage, security and troubleshooting chapters together: set up a new computer from the first boot, with accounts, updates, encryption, backups, a password manager and MFA, sensible apps and a maintenance routine, and hand it over with notes.',
    sections: [
      {
        heading: 'First boot: accounts and updates',
        html: `
          <ol>
            <li><b>Connect to a trusted network</b> (not café Wi-Fi) and install <b>all updates</b> before anything else (Chapter 16).</li>
            <li><b>Accounts</b>: one administrator account for maintenance and a <b>standard</b> account for daily use (least privilege, Chapters 10 and 16). Separate accounts for each person.</li>
            <li>Use a strong, unique password or passkey and set a short screen-lock timeout.</li>
            <li>Remove pre-installed trial software ("bloatware") you will never use: less attack surface, faster start-up (Chapter 17).</li>
          </ol>`
      },
      {
        heading: 'Protect the data',
        html: `
          <ul>
            <li><b>Turn on disk encryption</b>: BitLocker or Device Encryption (Windows), FileVault (macOS), LUKS (Linux). A stolen laptop then gives away nothing (Chapter 16). Save the recovery key somewhere safe, not on the same laptop.</li>
            <li><b>Backups from day one</b> with the 3-2-1 rule (Chapter 7): File History or Time Machine to an external drive, plus a versioned cloud backup.</li>
            <li><b>Test a restore</b> of one file so you know it works.</li>
            <li>Turn on "Find my device" so it can be located or wiped if lost.</li>
          </ul>`
      },
      {
        heading: 'Protect the accounts',
        html: `
          <ul>
            <li>Install a <b>password manager</b> and move important logins into it with new unique passwords (Chapter 16).</li>
            <li>Turn on <b>MFA</b> (an authenticator app or passkeys) for email first, then banking, cloud storage and social accounts. Email is the key to resetting everything else.</li>
            <li>Keep the built-in antivirus and firewall on (Defender, XProtect, the OS firewall).</li>
            <li>Install apps from official stores or the maker\'s own site, and only what is needed.</li>
            <li>Set the browser up properly: updates on, unnecessary extensions off, sleeping tabs on (Chapters 14 and 17).</li>
          </ul>`
      },
      {
        heading: 'A maintenance routine and handover notes',
        html: `
          <table class="tbl">
            <tr><th>How often</th><th>What</th></tr>
            <tr><td>Automatic</td><td>OS, browser and app updates; backups</td></tr>
            <tr><td>Weekly</td><td>Restart (Chapter 17)</td></tr>
            <tr><td>Monthly</td><td>Check backups ran; check free space stays above 15%</td></tr>
            <tr><td>Twice a year</td><td>Test a restore; review start-up apps and extensions; clean dust from vents</td></tr>
          </table>
          <p>Finish with a one-page <b>handover note</b>: who the admin is, where the recovery keys and backups are, which accounts have MFA, and what to do if something goes wrong (Chapter 17\'s troubleshooting steps). Never write passwords on that note; they live in the password manager.</p>`
      }
    ],
    mistakes: [
      'Using the administrator account every day.',
      'Skipping disk encryption, or storing the recovery key on the same laptop.',
      'Setting up backups "later".',
      'Turning on MFA everywhere except email.',
      'Writing passwords on the handover note.'
    ],
    recap: [
      'Update first, then separate admin and standard accounts.',
      'Encrypt the disk and keep the recovery key elsewhere.',
      'Back up from day one and test a restore.',
      'Password manager plus MFA, starting with email.',
      'Automate maintenance and leave a handover note without passwords.'
    ],
    exercises: [
      {
        id: 'csetup-order',
        kind: 'scenario',
        type: 'order',
        title: 'Set-up order',
        instructions: '<p>Put the set-up steps in a sensible order.</p>',
        items: [
          'Connect to a trusted network and install all updates',
          'Create an admin account and a standard daily account',
          'Turn on disk encryption and store the recovery key safely',
          'Set up backups and test a restore',
          'Install the password manager and turn on MFA for email',
          'Install the apps the person needs',
          'Write the handover note'
        ],
        hint: 'Secure and update the base before adding apps; document last.'
      },
      {
        id: 'csetup-code',
        title: 'A set-up audit',
        instructions: `<p>A computer\'s state is an object like <code>{ updates: true, standardAccount: false, encryption: true, backup: false, mfaEmail: true, firewall: true }</code>. Write <code>audit(state)</code> returning <code>{ score, missing }</code>: <code>score</code> is the percentage of checks that are true (rounded to a whole number) and <code>missing</code> is the list of false check names in the order they appear.</p>`,
        starter: `function audit(state) {
}

console.log(audit({ updates: true, standardAccount: false, encryption: true, backup: false, mfaEmail: true, firewall: true }));`,
        solution: `function audit(state) {
  const keys = Object.keys(state);
  const missing = keys.filter((k) => !state[k]);
  const score = keys.length ? Math.round((keys.length - missing.length) / keys.length * 100) : 100;
  return { score: score, missing: missing };
}

console.log(audit({ updates: true, standardAccount: false, encryption: true, backup: false, mfaEmail: true, firewall: true }));`,
        tests: `
          test('example', () => assertEqual(audit({ updates: true, standardAccount: false, encryption: true, backup: false, mfaEmail: true, firewall: true }), { score: 67, missing: ['standardAccount', 'backup'] }));
          test('all good', () => assertEqual(audit({ a: true, b: true }), { score: 100, missing: [] }));
          test('none', () => assertEqual(audit({ a: false, b: false, c: false }).score, 0));
          test('one of three', () => assertEqual(audit({ a: true, b: false, c: false }).score, 33));
        `,
        hint: 'Object.keys, filter the false ones, then compute the percentage.'
      }
    ],
    quiz: [
      { q: 'What should you do first on a new computer?', options: ['Install games', 'Install all updates on a trusted network', 'Disable the firewall', 'Write down passwords'], answer: 1, explain: 'Patch before anything else.' },
      { q: 'Why use a standard account for daily work?', options: ['It is faster', 'Malware and mistakes can do less damage (least privilege)', 'It has more storage', 'Admins cannot browse'], answer: 1, explain: 'Keep admin for maintenance.' },
      { q: 'Where should the disk encryption recovery key be kept?', options: ['On the desktop of the same laptop', 'Somewhere safe and separate (password manager, printed in a safe place, account)', 'In an email to everyone', 'Nowhere'], answer: 1, explain: 'If it is only on the laptop, it is lost with it.' },
      { q: 'Which account should get MFA first?', options: ['A games forum', 'Email', 'A weather app', 'None'], answer: 1, explain: 'Email resets every other password.' },
      { q: 'What belongs on the handover note?', options: ['All passwords', 'Where backups and recovery keys are, who the admin is, what to do if something breaks', 'Nothing', 'The serial numbers only'], answer: 1, explain: 'Passwords stay in the password manager.' }
    ],
    project: {
      id: 'csetup-project',
      kind: 'decision',
      title: 'Set up a laptop for a small charity',
      instructions: '<p>A small charity has bought a Windows laptop shared by two volunteers to manage donor records (names, emails, donation amounts). Write the complete set-up plan and the handover note.</p>',
      prompts: [
        { label: 'Accounts and updates', rows: 3 },
        { label: 'Protecting the donor data (encryption, backups, access)', rows: 4 },
        { label: 'Protecting the accounts (passwords, MFA, apps)', rows: 3 },
        { label: 'Maintenance routine', rows: 2 },
        { label: 'Handover note', rows: 4 }
      ],
      checklist: [
        'Separate standard accounts per volunteer plus an admin',
        'BitLocker on, recovery key stored separately',
        'Versioned backups, one off-site, restore tested',
        'Password manager and MFA (email first)',
        'Weekly/monthly/twice-yearly routine',
        'Handover note without passwords'
      ],
      model: '<p><b>Accounts:</b> update fully first; an admin account held by the charity manager; a standard account per volunteer; 5-minute screen lock.</p><p><b>Data:</b> BitLocker on, recovery key in the charity\'s password manager and printed in the office safe; donor files in one folder backed up by File History to an external drive and to versioned cloud storage; test restoring a file.</p><p><b>Accounts:</b> shared password manager vault; MFA with an authenticator app on the charity email and cloud storage; only office apps and the donor tool installed; Defender and firewall on.</p><p><b>Routine:</b> automatic updates and backups; weekly restart; monthly backup check; twice-yearly restore test and app review.</p><p><b>Handover:</b> admin is the manager; recovery key location; backup locations; MFA devices; "if something looks wrong: disconnect, don\'t pay, call the manager".</p>',
      hint: 'Donor data is personal data: encryption and backups come first.'
    }
  });
})();
