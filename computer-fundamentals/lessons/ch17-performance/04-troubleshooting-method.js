(function () {
  window.LESSONS.push({
    id: 'troubleshooting-method',
    title: 'A Method for Troubleshooting',
    summary: 'How professionals fix problems they have never seen: describe the problem precisely, reproduce it, check the simple things, ask what changed, form a guess and test it, split the problem in half, change one thing at a time, and write down what worked.',
    sections: [
      {
        heading: 'Describe the problem precisely',
        html: `
          <p>"The internet is broken" is not something anyone can fix. A good description answers:</p>
          <ul>
            <li><b>What</b> exactly happens, and what did you expect? Copy any error message word for word.</li>
            <li><b>When</b> did it start, and does it happen every time or sometimes?</li>
            <li><b>Where</b>: one app or all? One device or all devices? One website or every website?</li>
            <li><b>What changed</b> just before: an update, a new app, a new cable, a move, a spilled drink?</li>
          </ul>
          <p>Half of all problems are solved while answering these questions properly.</p>`
      },
      {
        heading: 'Reproduce it and check the simple things',
        html: `
          <p>If you can make the problem happen on purpose, you can test whether a fix works. Then rule out the boring causes first, because they are the most common:</p>
          <ul>
            <li>Is it plugged in, switched on, charged, connected? Is the cable firmly in?</li>
            <li>Is Wi-Fi or Bluetooth on? Is aeroplane mode off? Is the volume up and not muted?</li>
            <li>Have you restarted the app, then the device?</li>
            <li>Is it a known outage? (Check the service\'s status page from another device.)</li>
          </ul>
          <p>Experts check these too. It is not embarrassing; skipping them is.</p>`
      },
      {
        heading: 'Divide and conquer',
        html: `
          <p>When a problem could be in many places, test something that splits the possibilities in <b>half</b>, then repeat. It is binary search (Chapter 2) applied to faults.</p>
          <p>Example: a website will not load on your laptop.</p>
          <ol>
            <li>Does it load on your phone using the same Wi-Fi? <b>Yes</b> → the network and site are fine; the problem is the laptop.</li>
            <li>Do other websites load on the laptop? <b>Yes</b> → the laptop\'s connection is fine; the problem is this site on this laptop.</li>
            <li>Does it load in a private window or another browser? <b>Yes</b> → it is this browser\'s cache, cookies or an extension.</li>
          </ol>
          <p>Three questions narrowed "anything between you and the server" to one browser\'s data.</p>`
      },
      {
        heading: 'Guess, test, one change at a time',
        html: `
          <ul>
            <li>Form a <b>hypothesis</b>: "I think the new extension broke it."</li>
            <li>Design a test that would prove it wrong: disable only that extension and try again.</li>
            <li>Change <b>one thing</b> at a time. If you clear the cache, update drivers and reset the router all at once, you will never know which one worked (or which one caused the next problem).</li>
            <li>If a change did not help, <b>undo it</b> before trying the next.</li>
            <li>Use <b>known-good</b> parts to compare: another cable, another charger, another user account, another device.</li>
          </ul>`
      },
      {
        heading: 'Search well, write it down, know when to stop',
        html: `
          <ul>
            <li>Search the <b>exact error message</b> in quotes, plus the app and OS: <i>"0x80070005" Windows Update</i>. Prefer official support pages and well-known forums. Never run commands or install "fix tools" from a random page without understanding them (Chapter 16).</li>
            <li>Keep notes: what you tried and what happened. It stops you repeating yourself and helps anyone you ask for help.</li>
            <li>Know when to stop: if data might be lost (a clicking drive, a water-damaged laptop), stop and get professional help rather than experimenting.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Describing the problem vaguely ("it doesn\'t work").',
      'Skipping the obvious checks.',
      'Changing several things at once.',
      'Not undoing changes that did not help.',
      'Running random commands or "fix" downloads from search results.',
      'Experimenting on a failing drive that holds the only copy of your files.'
    ],
    recap: [
      'Describe what, when, where and what changed.',
      'Reproduce it, then check the simple things.',
      'Split the possibilities in half with each test.',
      'One change at a time; undo what did not help; compare with known-good parts.',
      'Search exact error messages, keep notes, stop if data is at risk.'
    ],
    exercises: [
      {
        id: 'trbl-order',
        kind: 'scenario',
        type: 'order',
        title: 'No sound from the laptop',
        instructions: '<p>Put these checks in the most sensible order, simplest first.</p>',
        items: [
          'Check the volume is up and not muted',
          'Check which output device is selected (headphones? Bluetooth speaker?)',
          'Try sound in a different app or website',
          'Restart the laptop',
          'Update or reinstall the audio driver'
        ],
        hint: 'Cheapest and most likely first; drivers last.'
      },
      {
        id: 'trbl-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'The best next test',
        instructions: '<p>Your laptop cannot load any website. Your phone, on the same Wi-Fi, loads everything fine. What is the most useful next test?</p>',
        options: [
          { text: 'Check whether the laptop is actually connected to the Wi-Fi (and try forgetting and rejoining it)', why: 'Correct. The network works, so focus on the laptop\'s connection.' },
          { text: 'Restart the router', why: 'The phone shows the router and internet are fine.' },
          { text: 'Call the internet provider', why: 'The internet works on the phone.' },
          { text: 'Reinstall the browser', why: 'No website loads, so it is more likely the connection than one browser.' }
        ],
        answer: 0,
        hint: 'What has the phone test already ruled out?'
      },
      {
        id: 'trbl-code',
        title: 'Find the bad change by halving',
        instructions: `<p>An app broke after a series of updates <code>changes[0..n-1]</code> (applied in order). <code>works(k)</code> returns true if the app works with only the first <code>k</code> changes applied (<code>works(0)</code> is true, <code>works(n)</code> is false). Write <code>findBad(n, works)</code> returning the index of the first bad change, testing as few times as possible (binary search). Also return how many tests you ran: <code>{ index, tests }</code>.</p>`,
        starter: `function findBad(n, works) {
}

const bad = 5;
console.log(findBad(16, (k) => k <= bad));`,
        solution: `function findBad(n, works) {
  let lo = 0, hi = n, tests = 0;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    tests++;
    if (works(mid)) lo = mid; else hi = mid;
  }
  return { index: lo, tests: tests };
}

const bad = 5;
console.log(findBad(16, (k) => k <= bad));`,
        tests: `
          test('16 changes', () => assertEqual(findBad(16, (k) => k <= 5), { index: 5, tests: 4 }));
          test('first change', () => assertEqual(findBad(8, (k) => k <= 0).index, 0));
          test('last change', () => assertEqual(findBad(8, (k) => k <= 7).index, 7));
          test('few tests', () => assertEqual(findBad(1024, (k) => k <= 700).tests, 10));
        `,
        hint: 'Keep lo as a known-good count and hi as a known-bad count; test the middle.'
      }
    ],
    quiz: [
      { q: 'Which is the most useful problem description?', options: ['"It\'s broken"', '"Since this morning\'s update, Excel shows error 0x1 when opening any file from OneDrive, but local files open fine"', '"Computer bad"', '"Help!!"'], answer: 1, explain: 'What, when, where and what changed.' },
      { q: 'Why change only one thing at a time?', options: ['It is faster', 'So you know which change fixed (or broke) it', 'Computers need rest', 'It is the law'], answer: 1, explain: 'And undo changes that did not help.' },
      { q: 'Testing whether a website works on another device on the same network mainly tells you…', options: ['Whether the problem is the device or the network/site', 'The CPU speed', 'Nothing', 'Your password'], answer: 0, explain: 'Divide and conquer.' },
      { q: 'Searching an error message works best when you…', options: ['Paraphrase it', 'Search the exact text in quotes plus the app and OS', 'Only use the first word', 'Leave it out'], answer: 1, explain: 'Exact codes find exact matches.' },
      { q: 'Your laptop\'s drive is clicking and holds your only copy of important files. You should…', options: ['Run repair tools repeatedly', 'Stop using it and get professional help', 'Defragment it', 'Shake it'], answer: 1, explain: 'Experimenting can destroy the data.' }
    ],
    project: {
      id: 'trbl-project',
      kind: 'decision',
      title: 'A troubleshooting log',
      instructions: '<p>Your printer has stopped printing from your laptop, but your partner\'s laptop prints fine. Write a troubleshooting log: the problem description, then at least five steps, each with a hypothesis, the test, the result (make it up) and what it ruled out, ending with the fix.</p>',
      prompts: [
        { label: 'Problem description (what, when, where, what changed)', rows: 3 },
        { label: 'Steps: hypothesis, test, result, conclusion', rows: 8 },
        { label: 'The fix and how you confirmed it', rows: 2 }
      ],
      checklist: [
        'Precise description, including that another laptop works',
        'Uses the other laptop to rule out the printer',
        'Simple checks before drivers',
        'One change per step',
        'Confirms the fix by printing again'
      ],
      model: '<p><b>Problem:</b> since Monday (after a macOS update) my laptop\'s print jobs sit in the queue; my partner\'s laptop prints fine over the same Wi-Fi.</p><p><b>1.</b> Printer broken? Partner prints fine → printer and Wi-Fi OK. <b>2.</b> Laptop on a different network? Checked Wi-Fi name → same. <b>3.</b> Queue stuck? Cancelled all jobs, restarted laptop → still stuck. <b>4.</b> Printer paused in settings? Not paused. <b>5.</b> Driver broken by the update? Removed the printer and added it again → test page prints.</p><p><b>Fix:</b> re-adding the printer refreshed its driver; confirmed by printing a document and a PDF.</p>',
      hint: 'Use the working laptop to cut the problem in half early.'
    }
  });
})();
