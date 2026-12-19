(function () {
  window.LESSONS.push({
    id: 'backups',
    title: 'Backups and Recovery',
    summary: 'Every drive eventually fails, and people delete things by mistake. This lesson covers the 3-2-1 backup rule, full, incremental and differential backups, versions and snapshots, why sync (iCloud, OneDrive, Dropbox) is not a backup, the built-in tools (Time Machine, File History, Linux snapshots), protecting against ransomware, and testing a restore before you need it.',
    sections: [
      {
        heading: 'Why back up',
        html: `
          <p>Data is lost far more often than people expect. The main causes:</p>
          <ul>
            <li><b>Hardware failure</b>: around 1 to 2% of hard disks die each year; SSDs fail less often but more suddenly.</li>
            <li><b>Human error</b>: deleting the wrong folder, saving over a file, formatting the wrong drive.</li>
            <li><b>Malware</b>: <b>ransomware</b> encrypts your files and demands payment.</li>
            <li><b>Theft, loss and disasters</b>: a laptop left on a train, a fire, a flood, coffee.</li>
          </ul>
          <p>A useful test: if this computer vanished right now, what would you lose? Anything that answers "something I care about" needs a backup.</p>`
      },
      {
        heading: 'The 3-2-1 rule',
        html: `
          <p>The classic guideline:</p>
          <ul>
            <li><b>3</b> copies of your data (the original plus two backups),</li>
            <li>on <b>2</b> different kinds of storage (say, the laptop SSD and an external drive),</li>
            <li>with <b>1</b> copy <b>off-site</b> (a cloud backup service, or a drive kept at another house or the office).</li>
          </ul>
          <p>Many people now add "<b>1</b> copy offline or immutable" (3-2-1-1): a copy that ransomware cannot reach, such as a drive that is unplugged after each backup, or a cloud backup that keeps old versions locked for a set time.</p>`
      },
      {
        heading: 'Full, incremental and differential',
        html: `
          <table class="tbl">
            <tr><th>Type</th><th>What it copies</th><th>Restore needs</th></tr>
            <tr><td><b>Full</b></td><td>Everything, every time</td><td>Just that one backup</td></tr>
            <tr><td><b>Incremental</b></td><td>Only what changed since the <i>last backup of any kind</i></td><td>The last full plus every incremental since</td></tr>
            <tr><td><b>Differential</b></td><td>Everything changed since the <i>last full</i></td><td>The last full plus the newest differential</td></tr>
          </table>
          <p>Incrementals are small and fast; differentials grow each day but restore with only two pieces. Modern tools such as Time Machine look incremental (only changes are copied) but present every backup as a complete snapshot you can browse, by sharing unchanged files between them.</p>`,
        examples: [
          {
            code: `// one week of backups: a full on Sunday, 2 GB of changes per day
const full = 100, perDay = 2;
let inc = full, diff = full;
for (let day = 1; day <= 6; day++) {
  inc += perDay;          // each incremental: today's changes
  diff += perDay * day;   // each differential: all changes since Sunday
}
console.log('Incremental total:', inc, 'GB  (restore Saturday = 7 pieces)');
console.log('Differential total:', diff, 'GB  (restore Saturday = 2 pieces)');`
          }
        ]
      },
      {
        heading: 'Sync is not backup',
        html: `
          <p>iCloud Drive, OneDrive, Google Drive and Dropbox <b>sync</b> a folder across devices. That is very useful, but sync copies <b>mistakes</b> too: delete a file on your laptop and it vanishes from every device; ransomware encrypts the folder and the encrypted versions are uploaded everywhere.</p>
          <p>Most of these services keep deleted files and old versions for a while (often 30 days), which helps, but a <b>backup</b> keeps its own separate history that your everyday actions cannot change. RAID (last lesson) has the same weakness: it protects against a drive dying, not against you.</p>`
      },
      {
        heading: 'Built-in tools and snapshots',
        html: `
          <ul>
            <li><b>macOS Time Machine</b>: backs up hourly to an external drive or NAS, keeping hourly backups for 24 hours, daily for a month, and weekly until the drive fills.</li>
            <li><b>Windows File History</b> backs up your user folders; <b>Windows Backup</b> also saves settings and app lists to OneDrive. A <b>system image</b> or third-party tool can copy the whole drive.</li>
            <li><b>Linux</b>: tools like Timeshift, Déjà Dup or rsync; Btrfs and ZFS file systems can take instant <b>snapshots</b>.</li>
            <li><b>Phones</b>: iCloud backup for iPhone, Google One backup for Android.</li>
          </ul>
          <p>A <b>snapshot</b> freezes the state of a volume at a moment using copy-on-write: new writes go to new blocks, so the old blocks stay as they were. Snapshots are instant and great for undoing mistakes, but they live on the same drive, so they are not a backup on their own.</p>`
      },
      {
        heading: 'Test your restore',
        html: `
          <p>A backup you have never restored from is only a hope. Common surprises: the backup stopped months ago, it skipped the folder that mattered, the password for the encrypted backup is lost, or restoring takes three days over the internet.</p>
          <p>Every few months, pick a file and restore it. Know your two numbers:</p>
          <ul>
            <li><b>RPO</b> (recovery point objective): how much recent work you can afford to lose. Daily backups mean up to a day.</li>
            <li><b>RTO</b> (recovery time objective): how long you can wait to be working again.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Thinking iCloud, OneDrive or Dropbox sync is a backup: deletions and ransomware sync too.',
      'Keeping the only backup drive plugged in next to the computer: one fire, theft or ransomware attack takes both.',
      'Never testing a restore until the day it is needed.',
      'Losing the password to an encrypted backup, which makes it useless.'
    ],
    recap: [
      'Data is lost to failures, mistakes, ransomware and accidents.',
      '3-2-1: three copies, two kinds of storage, one off-site; add one offline copy against ransomware.',
      'Incremental = changes since the last backup; differential = changes since the last full.',
      'Sync and RAID copy mistakes; a backup keeps its own history.',
      'Use Time Machine, File History or snapshots, and test a restore regularly (know your RPO and RTO).'
    ],
    exercises: [
      {
        id: 'bak-est',
        kind: 'estimate',
        title: 'Restoring over the internet',
        instructions: '<p>Your 1 TB cloud backup must be downloaded over a 200 Mbit/s connection. About how many <b>hours</b> will the full restore take?</p>',
        answer: 11.1,
        range: [10, 12.5],
        unit: 'hours',
        steps: '1 TB = 8,000,000 Mbit. 8,000,000 ÷ 200 = 40,000 s ≈ <b>11 hours</b>, longer in practice. This is why an RTO matters.',
        hint: 'Convert terabytes to megabits (× 8 for bits), then divide by the speed.'
      },
      {
        id: 'bak-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Is this a backup?',
        instructions: '<p>Sam keeps all their photos in OneDrive, which syncs to their laptop and phone. Ransomware encrypts the laptop\'s OneDrive folder. What happens?</p>',
        options: [
          { text: 'The encrypted files sync to the cloud and phone; Sam must rely on OneDrive\'s version history or a separate backup', why: 'Sync copies every change, including bad ones. Version history may rescue them if it is recent enough.' },
          { text: 'Nothing: the cloud copy is always safe', why: 'The cloud copy is synced, so it changes too.' },
          { text: 'The phone keeps the old copies forever', why: 'The phone syncs the same changes.' },
          { text: 'OneDrive refuses to sync encrypted files', why: 'It cannot tell encryption from a normal edit (though it may warn about mass changes).' }
        ],
        answer: 0,
        hint: 'What does sync do with every change?'
      },
      {
        id: 'bak-code',
        title: 'Which backups to restore',
        instructions: `<p>Backups are listed oldest first as <code>{ day, type }</code> where type is <code>'full'</code>, <code>'inc'</code> (incremental) or <code>'diff'</code> (differential). Write <code>restoreChain(backups, day)</code> that returns the days of the backups needed to restore the state at the end of <code>day</code>, in the order they must be applied:</p>
          <ul><li>Start from the latest full on or before <code>day</code>.</li>
          <li>Then the latest differential after that full (on or before <code>day</code>), if any.</li>
          <li>Then every incremental after that (on or before <code>day</code>).</li></ul>
          <p>Return an empty array if there is no full backup yet.</p>`,
        starter: `function restoreChain(backups, day) {
}

const week = [
  { day: 0, type: 'full' }, { day: 1, type: 'inc' }, { day: 2, type: 'inc' },
  { day: 3, type: 'diff' }, { day: 4, type: 'inc' }, { day: 5, type: 'inc' }
];
console.log(restoreChain(week, 5), restoreChain(week, 2));`,
        solution: `function restoreChain(backups, day) {
  const upTo = backups.filter((b) => b.day <= day);
  const fulls = upTo.filter((b) => b.type === 'full');
  if (!fulls.length) return [];
  const full = fulls[fulls.length - 1];
  const chain = [full.day];
  let from = full.day;
  const diffs = upTo.filter((b) => b.type === 'diff' && b.day > full.day);
  if (diffs.length) { from = diffs[diffs.length - 1].day; chain.push(from); }
  upTo.filter((b) => b.type === 'inc' && b.day > from).forEach((b) => chain.push(b.day));
  return chain;
}

const week = [
  { day: 0, type: 'full' }, { day: 1, type: 'inc' }, { day: 2, type: 'inc' },
  { day: 3, type: 'diff' }, { day: 4, type: 'inc' }, { day: 5, type: 'inc' }
];
console.log(restoreChain(week, 5), restoreChain(week, 2));`,
        tests: `
          const week = [{ day: 0, type: 'full' }, { day: 1, type: 'inc' }, { day: 2, type: 'inc' }, { day: 3, type: 'diff' }, { day: 4, type: 'inc' }, { day: 5, type: 'inc' }];
          test('full + diff + incs', () => assertEqual(restoreChain(week, 5).join(), '0,3,4,5'));
          test('full + incs', () => assertEqual(restoreChain(week, 2).join(), '0,1,2'));
          test('just the full', () => assertEqual(restoreChain(week, 0).join(), '0'));
          test('newer full wins', () => assertEqual(restoreChain(week.concat([{ day: 6, type: 'full' }, { day: 7, type: 'inc' }]), 7).join(), '6,7'));
          test('no full yet', () => assertEqual(restoreChain([{ day: 1, type: 'inc' }], 1).length, 0));
        `,
        hint: 'Filter to backups on or before the day, find the last full, then the last diff after it, then the incs after whichever came last.'
      }
    ],
    quiz: [
      { q: 'The "1" in the 3-2-1 rule means…', options: ['One copy off-site', 'One backup a day', 'One drive', 'One password'], answer: 0, explain: 'So a fire or theft cannot take every copy.' },
      { q: 'An incremental backup copies…', options: ['Changes since the last backup of any kind', 'Everything', 'Changes since the last full', 'Only the operating system'], answer: 0, explain: 'Differential = since the last full.' },
      { q: 'Why is cloud sync not a backup?', options: ['Deletions and encryption are synced everywhere', 'It is too slow', 'It only works on phones', 'It deletes files after a day'], answer: 0, explain: 'A backup keeps its own history.' },
      { q: 'A snapshot on the same drive protects against…', options: ['Accidental changes, but not the drive dying', 'Fire', 'Theft', 'Every kind of loss'], answer: 0, explain: 'It lives on the same drive.' },
      { q: 'RPO means…', options: ['How much recent work you can afford to lose', 'How fast the drive is', 'How long a restore takes', 'The backup password'], answer: 0, explain: 'RTO is how long a restore takes.' },
      { q: 'The best defence against ransomware reaching your backups is…', options: ['An offline or immutable copy', 'RAID 1', 'A faster SSD', 'Syncing more often'], answer: 0, explain: 'If the malware cannot reach it, it cannot encrypt it.' }
    ],
    project: {
      id: 'bak-project',
      kind: 'decision',
      title: 'Design a backup plan',
      instructions: '<p>A freelance designer has a 2 TB MacBook (1.2 TB used), a 500 Mbit/s home connection, and client work they cannot lose. They currently rely on iCloud Drive. Design their backup plan.</p>',
      prompts: [
        { label: 'What could go wrong (the risks to cover)', rows: 3 },
        { label: 'The plan: tools, where each copy lives, how often (3-2-1-1)', rows: 5 },
        { label: 'RPO, RTO and how long a full restore would take', rows: 3 },
        { label: 'How and how often to test a restore', rows: 2 }
      ],
      checklist: [
        'Covers hardware failure, mistakes, ransomware and theft or fire',
        'Has an off-site copy and an offline or immutable copy',
        'Explains why iCloud sync alone is not enough',
        'Gives a realistic restore time from the cloud copy',
        'Includes regular restore tests'
      ],
      model: '<p><b>Copy 1</b>: the MacBook itself. <b>Copy 2</b>: Time Machine to a 4 TB external SSD or NAS at home, hourly (RPO about 1 hour, and it is the fast restore: a few hours for 1.2 TB). <b>Copy 3, off-site</b>: a cloud backup service (Backblaze, Arq to cloud storage) with versioning and 30-day locked versions (immutable against ransomware). Full cloud restore of 1.2 TB at 500 Mbit/s is about 5½ hours of pure transfer, more in practice, or order a drive by post. <b>Offline</b>: a second external drive updated weekly and kept unplugged, ideally at a friend\'s or the studio. iCloud Drive stays for convenience but is not counted, because deletions and encryption sync. <b>Testing</b>: monthly, restore a random client file from Time Machine and the cloud; once a year, do a full restore to a spare drive and time it.</p>',
      hint: 'Think about each risk in turn and make sure at least one copy survives it.'
    }
  });
})();
