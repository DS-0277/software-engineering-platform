(function () {
  window.LESSONS.push({
    id: 'security-basics',
    title: 'Thinking About Security',
    summary: 'The ideas behind all computer security: confidentiality, integrity and availability, threats, vulnerabilities and risk, attack surface, least privilege, defence in depth, and why people are both the weakest link and the best defence.',
    sections: [
      {
        heading: 'What are we protecting?',
        html: `
          <p>Security people sum up the goals with three letters, the <b>CIA triad</b>:</p>
          <table class="tbl">
            <tr><th>Goal</th><th>Means</th><th>Broken when…</th></tr>
            <tr><td><b>Confidentiality</b></td><td>Only the right people can read it</td><td>Your messages or medical records leak</td></tr>
            <tr><td><b>Integrity</b></td><td>Nobody can change it without being noticed</td><td>A payment amount or exam grade is altered</td></tr>
            <tr><td><b>Availability</b></td><td>It works when you need it</td><td>Ransomware locks your files; a site is knocked offline</td></tr>
          </table>
          <p>Most security tools protect one or more of these: encryption (Lesson 3) for confidentiality, hashes and signatures for integrity, backups (Chapter 7) for availability.</p>`
      },
      {
        heading: 'Threats, vulnerabilities and risk',
        html: `
          <ul>
            <li>A <b>threat</b> is someone or something that could cause harm: a scammer, a thief, a disgruntled insider, a flood.</li>
            <li>A <b>vulnerability</b> is a weakness they could use: an unpatched bug, a reused password, an unlocked laptop.</li>
            <li>An <b>exploit</b> is the actual technique that uses the weakness.</li>
            <li><b>Risk</b> is roughly <b>how likely × how bad</b>. A bug that is easy to exploit and exposes everyone\'s passwords is high risk; an obscure bug that leaks a page title is low.</li>
          </ul>
          <p>Nobody can make anything perfectly secure. Security is about spending effort where the risk is biggest, and asking: who would attack this, what do they want, and what is the easiest way in? That exercise is called <b>threat modelling</b>.</p>`
      },
      {
        heading: 'Attack surface and least privilege',
        html: `
          <p>The <b>attack surface</b> is every way in: each open port (Chapter 15), each installed app, each account, each USB socket. Smaller is safer: uninstall what you do not use, close ports, delete old accounts.</p>
          <p>The principle of <b>least privilege</b> says every person and program should have only the access it needs, and no more (Chapter 10\'s users and permissions, and Chapter 11\'s app sandboxes):</p>
          <ul>
            <li>Use an ordinary account for daily work, not an administrator.</li>
            <li>A torch app does not need your contacts.</li>
            <li>A web server process should not be able to read everyone\'s home folders.</li>
          </ul>
          <p>Then when something does go wrong, the damage is contained.</p>`
      },
      {
        heading: 'Defence in depth',
        html: `
          <p>No single defence is perfect, so good security stacks several independent layers, like a castle with a moat, walls, guards and a locked keep. An attacker must get through all of them.</p>
          <p>For a laptop, the layers might be:</p>
          <ol>
            <li>A strong password and multi-factor authentication (Lesson 2).</li>
            <li>Automatic updates closing known holes (Lesson 4).</li>
            <li>The OS firewall and app sandboxes.</li>
            <li>Full-disk encryption in case it is stolen (Lesson 3).</li>
            <li>Backups in case everything else fails.</li>
          </ol>
          <p>The question is never "is this layer perfect?" but "what happens when it fails?"</p>`
      },
      {
        heading: 'People are part of the system',
        html: `
          <p>Most successful attacks do not break clever cryptography; they trick a person into opening the door: a convincing email, a fake support call, a QR code on a parking meter (Lesson 5). Attackers call this <b>social engineering</b>.</p>
          <p>That makes people the weakest link, but also the best defence. Habits beat gadgets:</p>
          <ul>
            <li>Slow down when a message is urgent, emotional or unexpected.</li>
            <li>Verify through a channel you already trust (call the number on the bank card, not the one in the email).</li>
            <li>Report mistakes quickly; a clicked link reported in five minutes is a small problem, hidden for five weeks it is a big one.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Thinking security is a product you buy once, rather than habits and layers.',
      'Using an administrator account for everyday work.',
      'Relying on a single defence, such as only antivirus.',
      'Ignoring availability: losing all your files to ransomware is a security failure too.',
      'Hiding a mistake instead of reporting it quickly.'
    ],
    recap: [
      'CIA: confidentiality, integrity, availability.',
      'Threat, vulnerability, exploit; risk ≈ likelihood × impact.',
      'Shrink the attack surface and give everything least privilege.',
      'Defence in depth: several independent layers.',
      'Most attacks target people; good habits are the best defence.'
    ],
    exercises: [
      {
        id: 'sec-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which goal was broken?',
        instructions: '<p>For each incident, which part of the CIA triad was broken?</p>',
        buckets: ['Confidentiality', 'Integrity', 'Availability'],
        items: [
          { text: 'A hacker downloads a clinic\'s patient records', bucket: 'Confidentiality', why: 'Private data was read by the wrong people.' },
          { text: 'Ransomware encrypts a school\'s files', bucket: 'Availability', why: 'Nobody can use the files.' },
          { text: 'Someone changes the bank account number on an invoice', bucket: 'Integrity', why: 'Data was altered.' },
          { text: 'A shop\'s site is flooded with traffic and goes down', bucket: 'Availability', why: 'A denial-of-service attack.' },
          { text: 'A student edits their grade in the school system', bucket: 'Integrity', why: 'Unauthorised change.' },
          { text: 'A laptop with unencrypted customer data is stolen', bucket: 'Confidentiality', why: 'The data can now be read.' }
        ],
        hint: 'Read, changed, or unavailable?'
      },
      {
        id: 'sec-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Least privilege',
        instructions: '<p>A new flashlight app asks for access to your contacts, location and microphone. What does the principle of least privilege suggest?</p>',
        options: [
          { text: 'Deny them: a flashlight only needs the camera light', why: 'Correct. Extra permissions only add risk.' },
          { text: 'Allow all, it is a popular app', why: 'Popularity is not a reason to over-share.' },
          { text: 'Allow contacts only', why: 'A flashlight has no use for contacts.' },
          { text: 'Uninstall your other apps', why: 'Unrelated.' }
        ],
        answer: 0,
        hint: 'What does it actually need?'
      },
      {
        id: 'sec-code',
        title: 'Rank the risks',
        instructions: `<p>Each risk is <code>{ name, likelihood, impact }</code> with scores from 1 to 5. Write <code>rankRisks(risks)</code> returning the names sorted by score (<code>likelihood × impact</code>), highest first; break ties by higher impact, then by name A to Z.</p>`,
        starter: `function rankRisks(risks) {
}

console.log(rankRisks([
  { name: 'Reused password', likelihood: 4, impact: 4 },
  { name: 'Laptop stolen', likelihood: 2, impact: 5 },
  { name: 'Coffee on keyboard', likelihood: 3, impact: 2 }
]));`,
        solution: `function rankRisks(risks) {
  return risks.slice().sort((a, b) => {
    const sa = a.likelihood * a.impact, sb = b.likelihood * b.impact;
    if (sb !== sa) return sb - sa;
    if (b.impact !== a.impact) return b.impact - a.impact;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  }).map((r) => r.name);
}

console.log(rankRisks([
  { name: 'Reused password', likelihood: 4, impact: 4 },
  { name: 'Laptop stolen', likelihood: 2, impact: 5 },
  { name: 'Coffee on keyboard', likelihood: 3, impact: 2 }
]));`,
        tests: `
          test('order', () => assertEqual(rankRisks([{ name: 'Reused password', likelihood: 4, impact: 4 }, { name: 'Laptop stolen', likelihood: 2, impact: 5 }, { name: 'Coffee on keyboard', likelihood: 3, impact: 2 }]).join('|'), 'Reused password|Laptop stolen|Coffee on keyboard'));
          test('tie by impact', () => assertEqual(rankRisks([{ name: 'A', likelihood: 4, impact: 2 }, { name: 'B', likelihood: 2, impact: 4 }]).join('|'), 'B|A'));
          test('tie by name', () => assertEqual(rankRisks([{ name: 'Z', likelihood: 2, impact: 2 }, { name: 'M', likelihood: 2, impact: 2 }]).join('|'), 'M|Z'));
          test('does not change input', () => { const r = [{ name: 'b', likelihood: 1, impact: 1 }, { name: 'a', likelihood: 5, impact: 5 }]; rankRisks(r); assertEqual(r[0].name, 'b'); });
        `,
        hint: 'Copy the array, sort with a comparator that checks score, then impact, then name.'
      }
    ],
    quiz: [
      { q: 'The C in the CIA triad stands for…', options: ['Cost', 'Confidentiality', 'Control', 'Cryptography'], answer: 1, explain: 'With integrity and availability.' },
      { q: 'Ransomware that locks your files mainly attacks…', options: ['Confidentiality', 'Integrity', 'Availability', 'None'], answer: 2, explain: 'Backups are the cure.' },
      { q: 'Risk is roughly…', options: ['Price × speed', 'Likelihood × impact', 'Number of users', 'Password length'], answer: 1, explain: 'Spend effort where risk is biggest.' },
      { q: 'Least privilege means…', options: ['Everyone is an administrator', 'Each person or program gets only the access it needs', 'No one has access', 'Passwords are short'], answer: 1, explain: 'Limits the damage when something goes wrong.' },
      { q: 'Defence in depth means…', options: ['One very strong wall', 'Several independent layers, so one failure is not fatal', 'Hiding the server underground', 'Deep packet inspection only'], answer: 1, explain: 'Ask what happens when each layer fails.' }
    ],
    project: {
      id: 'sec-project',
      kind: 'decision',
      title: 'Threat-model your own laptop',
      instructions: '<p>Think about your own (or a family member\'s) laptop. Who might want to attack it, what would they want, and what layers protect it?</p>',
      prompts: [
        { label: 'Three likely threats and what each wants', rows: 3 },
        { label: 'Your current layers of defence', rows: 3 },
        { label: 'The two cheapest improvements with the biggest effect', rows: 2 }
      ],
      checklist: [
        'Realistic threats (thieves, scammers, malware), not only movie hackers',
        'Each CIA goal considered',
        'Several independent layers listed',
        'Backups included',
        'Improvements are concrete and cheap (MFA, updates, encryption on)'
      ],
      model: '<p><b>Threats:</b> a thief who wants the hardware (and may read my files); a phishing scammer who wants my email and bank logins; ransomware that wants money to unlock my files.</p><p><b>Layers:</b> login password, automatic updates, built-in firewall, browser blocks known bad sites.</p><p><b>Improvements:</b> turn on full-disk encryption (FileVault or BitLocker) and set up automatic cloud plus external-drive backups; add MFA to email, since email resets every other password.</p>',
      hint: 'Think thief, scammer and malware first.'
    }
  });
})();
