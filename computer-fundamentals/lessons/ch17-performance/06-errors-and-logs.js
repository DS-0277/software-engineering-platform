(function () {
  window.LESSONS.push({
    id: 'errors-and-logs',
    title: 'Error Messages and Logs',
    summary: 'How to read what computers tell you when things go wrong: the parts of an error message, error codes and exit codes, logs and log levels, where the system keeps its logs (Event Viewer, Console, journalctl), crash reports, and how to write a bug report someone can act on.',
    sections: [
      {
        heading: 'Read the whole message',
        html: `
          <p>Error messages look scary, so people click them away. But they usually contain exactly the clue you need. A typical message has:</p>
          <ul>
            <li><b>What failed</b>: "Could not save document.docx"</li>
            <li><b>Why</b>: "Access is denied" or "The disk is full"</li>
            <li>A <b>code</b>: <code>0x80070005</code>, <code>ENOENT</code>, <code>404</code></li>
            <li>Sometimes a <b>where</b>: a file path, a line number, a server name</li>
          </ul>
          <p>Take a screenshot or copy the text <b>before</b> closing it. "Access denied" points to permissions (Chapter 10), "not found" to a wrong path or a missing file, "timed out" to a network or a busy server.</p>`
      },
      {
        heading: 'Error codes',
        html: `
          <table class="tbl">
            <tr><th>Code style</th><th>Example</th><th>Meaning</th></tr>
            <tr><td>HTTP status (Chapter 15)</td><td><code>404</code>, <code>503</code></td><td>4xx: your request was wrong; 5xx: the server failed</td></tr>
            <tr><td>Windows hex codes</td><td><code>0x80070005</code></td><td>Ends in 5: access denied. Search the full code.</td></tr>
            <tr><td>Unix error names</td><td><code>ENOENT</code>, <code>EACCES</code>, <code>ENOSPC</code></td><td>No such file, permission denied, no space left</td></tr>
            <tr><td>Exit codes</td><td><code>0</code>, <code>1</code>, <code>127</code></td><td>A program\'s result: 0 = success, anything else = failure (127 = command not found)</td></tr>
          </table>
          <p>Codes are made for searching: the same code means the same thing for everyone, in every language.</p>`
      },
      {
        heading: 'Logs and log levels',
        html: `
          <p>Programs and the OS write a running diary called a <b>log</b>. Each line usually has a timestamp, a level, a source and a message:</p>
          <pre><code>2026-12-20 09:14:03 WARN  backup   Disk 91% full
2026-12-20 09:14:05 ERROR backup   Write failed: ENOSPC (no space left on device)
2026-12-20 09:14:05 INFO  backup   Retrying in 60 s</code></pre>
          <ul>
            <li>Levels, from chatty to serious: <b>DEBUG</b>, <b>INFO</b>, <b>WARN</b>, <b>ERROR</b>, <b>FATAL/CRITICAL</b>.</li>
            <li>Filter to ERROR and WARN, then look at what happened just <b>before</b> the first error: the cause often appears a few lines earlier than the failure.</li>
            <li>Match the timestamp to when you saw the problem.</li>
          </ul>`
      },
      {
        heading: 'Where to find the logs',
        html: `
          <table class="tbl">
            <tr><th>System</th><th>Tool</th><th>Good for</th></tr>
            <tr><td>Windows</td><td><b>Event Viewer</b> → Windows Logs → System / Application; <b>Reliability Monitor</b> (search "reliability")</td><td>Crashes, driver failures, a timeline of problems</td></tr>
            <tr><td>macOS</td><td><b>Console</b> app (Log Reports, Crash Reports)</td><td>App crashes, system messages</td></tr>
            <tr><td>Linux</td><td><code>journalctl -p err -b</code> (errors since this boot), files in <code>/var/log</code>, <code>dmesg</code> for hardware</td><td>Services, drivers, boot problems</td></tr>
            <tr><td>Browser</td><td>DevTools Console and Network tabs (Chapter 14)</td><td>Web page errors, failed requests</td></tr>
          </table>
          <p>Logs are full of harmless warnings; do not panic at every red line. Focus on entries that match the time and the program of your problem.</p>`
      },
      {
        heading: 'Writing a useful bug report',
        html: `
          <p>Whether you ask IT, a forum or a software maker, a good report gets a fix much faster:</p>
          <ol>
            <li><b>Summary</b>: one line. "Exporting PDF crashes when the document has images."</li>
            <li><b>Steps to reproduce</b>: numbered, from a fresh start.</li>
            <li><b>Expected</b> vs <b>actual</b> result.</li>
            <li><b>Environment</b>: device, OS and version, app version.</li>
            <li><b>Evidence</b>: exact error text, screenshot, relevant log lines.</li>
            <li><b>What you already tried</b>.</li>
          </ol>
          <p>Remove passwords, personal data and API keys from logs and screenshots before sharing (Chapter 16).</p>`
      }
    ],
    mistakes: [
      'Clicking an error away without reading or copying it.',
      'Searching a paraphrase instead of the exact code.',
      'Reading only the last log line instead of what came before.',
      'Panicking at harmless warnings in system logs.',
      'Posting logs that contain passwords or personal data.'
    ],
    recap: [
      'Error messages say what failed, why, and give a searchable code.',
      'HTTP, Windows hex, Unix names and exit codes each have meanings.',
      'Logs have timestamps and levels; look just before the first error.',
      'Event Viewer, Console, journalctl and DevTools hold the logs.',
      'Bug reports: summary, steps, expected vs actual, environment, evidence.'
    ],
    exercises: [
      {
        id: 'err-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'What does the error point to?',
        instructions: '<p>Sort each error by its most likely cause.</p>',
        buckets: ['Permissions', 'Missing file or wrong path', 'Out of space', 'Network or server'],
        items: [
          { text: 'EACCES: permission denied, open \'/etc/hosts\'', bucket: 'Permissions', why: 'EACCES = access denied.' },
          { text: 'ENOENT: no such file or directory, \'report.csv\'', bucket: 'Missing file or wrong path', why: 'ENOENT = not found.' },
          { text: 'ENOSPC: no space left on device', bucket: 'Out of space', why: 'Disk full.' },
          { text: '503 Service Unavailable', bucket: 'Network or server', why: '5xx: the server failed.' },
          { text: 'Error 0x80070005 while installing an update', bucket: 'Permissions', why: 'Ends in 5: access denied.' },
          { text: 'Connection timed out after 30 s', bucket: 'Network or server', why: 'No reply in time.' },
          { text: 'bash: pyhton: command not found (exit code 127)', bucket: 'Missing file or wrong path', why: 'A typo: the program does not exist.' }
        ],
        hint: 'Look for the key word or code in each.'
      },
      {
        id: 'err-code',
        title: 'Filter a log',
        instructions: `<p>Log lines look like <code>'09:14:05 ERROR backup Write failed'</code>: time, level, source, then the message. Write <code>parseLine(line)</code> returning <code>{ time, level, source, message }</code>. Then write <code>firstError(lines)</code> returning <code>{ error, before }</code>: the first ERROR or FATAL entry, and the line just before it (<code>null</code> if none). Return <code>null</code> if there is no error.</p>`,
        starter: `function parseLine(line) {
}

function firstError(lines) {
}

const log = [
  '09:14:01 INFO backup Started',
  '09:14:03 WARN backup Disk 91% full',
  '09:14:05 ERROR backup Write failed: ENOSPC',
  '09:14:05 INFO backup Retrying in 60 s'
];
console.log(parseLine(log[2]), firstError(log));`,
        solution: `function parseLine(line) {
  const parts = line.split(' ');
  return { time: parts[0], level: parts[1], source: parts[2], message: parts.slice(3).join(' ') };
}

function firstError(lines) {
  for (let i = 0; i < lines.length; i++) {
    const e = parseLine(lines[i]);
    if (e.level === 'ERROR' || e.level === 'FATAL') {
      return { error: e, before: i > 0 ? parseLine(lines[i - 1]) : null };
    }
  }
  return null;
}

const log = [
  '09:14:01 INFO backup Started',
  '09:14:03 WARN backup Disk 91% full',
  '09:14:05 ERROR backup Write failed: ENOSPC',
  '09:14:05 INFO backup Retrying in 60 s'
];
console.log(parseLine(log[2]), firstError(log));`,
        tests: `
          const log = ['09:14:01 INFO backup Started', '09:14:03 WARN backup Disk 91% full', '09:14:05 ERROR backup Write failed: ENOSPC', '09:14:05 INFO backup Retrying in 60 s'];
          test('parse', () => assertEqual(parseLine(log[2]), { time: '09:14:05', level: 'ERROR', source: 'backup', message: 'Write failed: ENOSPC' }));
          test('first error', () => assertEqual(firstError(log).error.message, 'Write failed: ENOSPC'));
          test('cause before', () => assertEqual(firstError(log).before.message, 'Disk 91% full'));
          test('first line', () => assertEqual(firstError(['01:00:00 FATAL kernel Panic']).before, null));
          test('no error', () => assertEqual(firstError(['01:00:00 INFO app ok']), null));
        `,
        hint: 'Split on spaces; the message is everything after the third part.'
      }
    ],
    quiz: [
      { q: 'What should you do before closing an error message?', options: ['Nothing', 'Copy or screenshot the full text and code', 'Restart', 'Close it faster'], answer: 1, explain: 'The code is what you will search for.' },
      { q: 'A program exits with code 0. That means…', options: ['It failed', 'It succeeded', 'It crashed', 'It is still running'], answer: 1, explain: 'Non-zero means failure.' },
      { q: 'ENOENT means…', options: ['No permission', 'No such file or directory', 'No network', 'No memory'], answer: 1, explain: 'Check the path and spelling.' },
      { q: 'Where would you look for app crashes on a Mac?', options: ['Event Viewer', 'The Console app', 'journalctl', 'Paint'], answer: 1, explain: 'Crash Reports section.' },
      { q: 'In a log, the cause of an error is often…', options: ['Never shown', 'A few lines before the first error', 'Only in the last line', 'In a different language'], answer: 1, explain: 'Look just before the failure.' }
    ],
    project: {
      id: 'err-project',
      kind: 'decision',
      title: 'Write the bug report',
      instructions: '<p>Your photo app crashes whenever you export an album containing a HEIC photo; JPEG-only albums export fine. Console shows: <code>EXC_BAD_ACCESS in ImageCodec.decode</code> at the time of the crash. Write a bug report for the app\'s developers.</p>',
      prompts: [
        { label: 'Summary', rows: 1 },
        { label: 'Steps to reproduce', rows: 4 },
        { label: 'Expected and actual result', rows: 2 },
        { label: 'Environment and evidence', rows: 3 },
        { label: 'What you already tried', rows: 2 }
      ],
      checklist: [
        'One-line summary naming HEIC and export',
        'Numbered steps from a fresh start',
        'Expected vs actual',
        'OS and app versions',
        'Exact log line, no personal data',
        'Notes that JPEG-only albums work'
      ],
      model: '<p><b>Summary:</b> App crashes when exporting an album that contains a HEIC photo.</p><p><b>Steps:</b> 1) Open the app. 2) Create an album with one HEIC photo (sample attached). 3) Choose Export → JPEG. 4) Click Save.</p><p><b>Expected:</b> album exports. <b>Actual:</b> app quits immediately.</p><p><b>Environment:</b> macOS 16.2, app 4.3.1, MacBook Air M3. <b>Evidence:</b> Console crash report: "EXC_BAD_ACCESS in ImageCodec.decode" at 14:02:11 (attached, personal paths removed).</p><p><b>Tried:</b> restarted, reinstalled the app; JPEG-only albums export fine, so it is specific to HEIC.</p>',
      hint: 'Someone who has never seen your computer should be able to make it crash.'
    }
  });
})();
