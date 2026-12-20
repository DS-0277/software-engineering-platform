(function () {
  window.LESSONS.push({
    id: 'phishing-and-scams',
    title: 'Phishing and Social Engineering',
    summary: 'How attackers trick people rather than machines: phishing emails and texts, look-alike web addresses, fake tech-support and "CEO" scams, the warning signs to watch for, reading a URL properly, and what to do if you have already clicked.',
    sections: [
      {
        heading: 'Tricking people, not computers',
        html: `
          <p><b>Phishing</b> is a message pretending to be from someone you trust (your bank, a delivery company, your boss, Microsoft) to make you click a link, open a file, type a password or send money. It comes as email, text messages (<b>smishing</b>), phone calls (<b>vishing</b>), social media messages and even QR codes.</p>
          <ul>
            <li><b>Mass phishing</b> sends the same "your parcel is held" text to millions, hoping a few bite.</li>
            <li><b>Spear phishing</b> targets one person using details from social media: names, job titles, recent events.</li>
            <li><b>Business email compromise</b>: a fake message from "the CEO" or a supplier asking for an urgent payment to a new bank account.</li>
          </ul>
          <p>AI tools now write fluent, personal messages and even clone voices, so bad spelling is no longer a reliable clue. The pressure tactics are.</p>`
      },
      {
        heading: 'The warning signs',
        html: `
          <table class="tbl">
            <tr><th>Sign</th><th>Example</th></tr>
            <tr><td><b>Urgency or fear</b></td><td>"Your account will be closed in 24 hours"</td></tr>
            <tr><td><b>Too good to be true</b></td><td>"You have won an iPhone, pay £1.99 shipping"</td></tr>
            <tr><td><b>Unusual request</b></td><td>Gift cards, a new bank account, a password, a code you were just sent</td></tr>
            <tr><td><b>Secrecy</b></td><td>"Don\'t tell anyone, I\'m in a meeting"</td></tr>
            <tr><td><b>Mismatched sender or link</b></td><td>"PayPal" from paypal-support@outlook.com; a link that goes somewhere else</td></tr>
            <tr><td><b>Unexpected attachment</b></td><td>"Invoice.pdf.exe", a zipped "document", a file asking to "enable macros"</td></tr>
          </table>
          <p>No real bank, government or tech company will ever ask for your password or a one-time code. If someone asks for the code that was just sent to your phone, it is always a scam.</p>`
      },
      {
        heading: 'Reading a web address',
        html: `
          <p>The only part of a URL (Chapter 15) that says who you are dealing with is the <b>registered domain</b>: the part just before the top-level domain, read from the right.</p>
          <table class="tbl">
            <tr><th>Address</th><th>Who it really is</th></tr>
            <tr><td><code>https://www.paypal.com/signin</code></td><td>paypal.com ✓</td></tr>
            <tr><td><code>https://paypal.com.secure-login.net/</code></td><td><b>secure-login.net</b>: "paypal.com" is just a sub-name</td></tr>
            <tr><td><code>https://paypa1.com/</code></td><td><b>paypa1.com</b>: a digit 1, not an l</td></tr>
            <tr><td><code>https://www.paypal-help.com/</code></td><td><b>paypal-help.com</b>: a different domain</td></tr>
            <tr><td><code>https://login.paypal.com/</code></td><td>paypal.com ✓ (login is a name inside it)</td></tr>
          </table>
          <p>Hover over (or long-press) a link to see where it really goes. Better still, do not log in from links in messages at all: type the address yourself or use a bookmark or the official app. A password manager or passkey (Lesson 2) will refuse to work on the fake.</p>`
      },
      {
        heading: 'Other common scams',
        html: `
          <ul>
            <li><b>Fake tech support</b>: a pop-up or call says your computer is infected and asks you to call a number or install remote-access software. Microsoft and Apple do not call you.</li>
            <li><b>Console paste</b> ("self-XSS", Chapter 14): "paste this into your browser console to unlock a feature".</li>
            <li><b>MFA fatigue</b>: a flood of login approval prompts, hoping you tap "Approve" to make them stop. Never approve a login you did not start.</li>
            <li><b>QR code swaps</b>: a sticker over a parking meter\'s code leading to a fake payment page.</li>
            <li><b>Romance and investment scams</b>: long, friendly conversations that end in a "can\'t-miss" crypto opportunity.</li>
          </ul>`
      },
      {
        heading: 'If you clicked',
        html: `
          <p>Everyone gets fooled sometimes; speed matters more than embarrassment.</p>
          <ol>
            <li>If you typed a password, <b>change it now</b> from the real site, and anywhere else you used it.</li>
            <li>Turn on MFA and check for unknown devices or forwarding rules in the account.</li>
            <li>If you shared card or bank details, <b>call your bank</b> on the number on your card.</li>
            <li>If you ran a file or installed something, disconnect and run a full scan, or get help.</li>
            <li><b>Report it</b>: to your IT team at work, the "report phishing" button in your email, or your national reporting service. It helps protect others.</li>
          </ol>`
      }
    ],
    mistakes: [
      'Judging a message by its logo and good spelling.',
      'Reading a URL from the left and stopping at the familiar brand name.',
      'Logging in from a link in an email or text.',
      'Reading a one-time code out to a "bank" or "support" caller.',
      'Approving an MFA prompt you did not start.',
      'Staying quiet after clicking, out of embarrassment.'
    ],
    recap: [
      'Phishing impersonates trusted senders by email, text, call or QR code.',
      'Watch for urgency, secrecy, unusual requests and mismatched senders or links.',
      'Only the registered domain (read from the right) tells you who a site is.',
      'Never share passwords or one-time codes; never approve unexpected MFA prompts.',
      'If you clicked: change passwords, call your bank, scan, and report quickly.'
    ],
    exercises: [
      {
        id: 'phish-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Scam or genuine?',
        instructions: '<p>Sort each message. Assume nothing else is known.</p>',
        buckets: ['Likely scam', 'Probably fine'],
        items: [
          { text: '"Your parcel is held. Pay £1.45 at royal-mail-redelivery.info within 12 hours"', bucket: 'Likely scam', why: 'Urgency, small payment, odd domain.' },
          { text: 'A receipt from the app store for an app you just bought', bucket: 'Probably fine', why: 'Expected, no request.' },
          { text: '"Hi, it\'s your manager. I\'m in a meeting, buy 5 gift cards and send me the codes"', bucket: 'Likely scam', why: 'Gift cards and secrecy.' },
          { text: '"Bank fraud team: read me the code we just texted you to stop a payment"', bucket: 'Likely scam', why: 'Never share one-time codes.' },
          { text: 'A calendar invite from a colleague for the meeting you discussed this morning', bucket: 'Probably fine', why: 'Expected and consistent.' },
          { text: 'Pop-up: "VIRUS DETECTED! Call Microsoft on 0800…"', bucket: 'Likely scam', why: 'Fake tech support.' }
        ],
        hint: 'Urgency, unusual requests, and whether you expected it.'
      },
      {
        id: 'phish-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Read the address',
        instructions: '<p>Which of these addresses really belongs to <b>amazon.co.uk</b>?</p>',
        options: [
          { text: 'https://www.amazon.co.uk/your-orders', why: 'Correct. The registered domain is amazon.co.uk.' },
          { text: 'https://amazon.co.uk.order-check.com/', why: 'The real domain is order-check.com.' },
          { text: 'https://amaz0n.co.uk/', why: 'A zero instead of an o.' },
          { text: 'https://amazon-co-uk.help/', why: 'The domain is amazon-co-uk.help.' }
        ],
        answer: 0,
        hint: 'Read from the right: what comes just before the ending?'
      },
      {
        id: 'phish-code',
        title: 'Find the real domain',
        instructions: `<p>Write <code>realDomain(url)</code> returning the registered domain of an address: take the host (after <code>://</code>, before the first <code>/</code>, <code>:</code>, <code>?</code> or <code>#</code>), lower-case it, and keep the last two labels, or the last <b>three</b> when the last two are one of <code>co.uk</code>, <code>com.au</code>, <code>co.jp</code>. Then write <code>looksSafe(url, expected)</code> returning true only if <code>realDomain(url) === expected</code>.</p>`,
        starter: `function realDomain(url) {
}

function looksSafe(url, expected) {
}

console.log(realDomain('https://paypal.com.secure-login.net/x'), looksSafe('https://login.PayPal.com/', 'paypal.com'));`,
        solution: `function realDomain(url) {
  let host = url.includes('://') ? url.split('://')[1] : url;
  host = host.split(/[\\/:?#]/)[0].toLowerCase();
  const parts = host.split('.');
  const lastTwo = parts.slice(-2).join('.');
  const n = ['co.uk', 'com.au', 'co.jp'].includes(lastTwo) ? 3 : 2;
  return parts.slice(-n).join('.');
}

function looksSafe(url, expected) {
  return realDomain(url) === expected;
}

console.log(realDomain('https://paypal.com.secure-login.net/x'), looksSafe('https://login.PayPal.com/', 'paypal.com'));`,
        tests: `
          test('sub-name trick', () => assertEqual(realDomain('https://paypal.com.secure-login.net/x'), 'secure-login.net'));
          test('real', () => assertEqual(looksSafe('https://login.PayPal.com/', 'paypal.com'), true));
          test('co.uk', () => assertEqual(realDomain('https://www.amazon.co.uk/orders'), 'amazon.co.uk'));
          test('fake co.uk', () => assertEqual(looksSafe('https://amazon.co.uk.order-check.com/', 'amazon.co.uk'), false));
          test('port and query', () => assertEqual(realDomain('http://shop.example.org:8080?x=1'), 'example.org'));
          test('look-alike', () => assertEqual(looksSafe('https://paypa1.com', 'paypal.com'), false));
        `,
        hint: 'Cut out the host, split on dots and keep the right-most labels.'
      }
    ],
    quiz: [
      { q: 'Which is the strongest sign of phishing?', options: ['A company logo', 'Urgent pressure to act or pay, or a request for a code or password', 'Good spelling', 'An HTTPS padlock'], answer: 1, explain: 'Pressure is the attacker\'s main tool.' },
      { q: 'In https://apple.com.id-verify.net/login, the real domain is…', options: ['apple.com', 'id-verify.net', 'login', 'apple.com.id'], answer: 1, explain: 'Read from the right.' },
      { q: 'Someone calls "from your bank" and asks for the code just texted to you. You should…', options: ['Read it out', 'Hang up and call the number on your card', 'Text it back', 'Email it'], answer: 1, explain: 'Real banks never ask for these codes.' },
      { q: 'You get ten MFA approval prompts you did not start. You should…', options: ['Approve one to stop them', 'Deny them and change your password: someone has it', 'Turn off MFA', 'Ignore it forever'], answer: 1, explain: 'MFA fatigue attack.' },
      { q: 'You typed your password into a phishing page. First step?', options: ['Wait and see', 'Change it on the real site (and anywhere you reused it)', 'Delete the email only', 'Buy antivirus'], answer: 1, explain: 'Then turn on MFA and report it.' }
    ],
    project: {
      id: 'phish-project',
      kind: 'decision',
      title: 'Dissect a phishing email',
      instructions: '<p>Here is an email:<br><i>From: "Netflix Billing" &lt;billing@netflix-accounts-support.com&gt;<br>Subject: Payment declined, account suspended in 24 hours<br>Hi customer, we couldn\'t process your last payment. To avoid losing access, update your card now: https://netflix.com.account-update.io/billing<br>Netflix Team</i><br>Explain every warning sign and what the reader should do.</p>',
      prompts: [
        { label: 'Every warning sign you can find', rows: 5 },
        { label: 'What the reader should do instead', rows: 3 },
        { label: 'How to help others avoid it', rows: 2 }
      ],
      checklist: [
        'Sender domain is not netflix.com',
        'Link\'s real domain is account-update.io',
        'Urgency (24 hours) and fear (losing access)',
        'Generic greeting ("Hi customer")',
        'Asks for card details',
        'Safe action: open the Netflix app or type netflix.com directly; report the email'
      ],
      model: '<p><b>Signs:</b> sender domain netflix-accounts-support.com, not netflix.com; link goes to account-update.io (netflix.com is only a sub-name); 24-hour deadline and threat of suspension; "Hi customer" rather than your name; asks for card details by link.</p><p><b>Instead:</b> do not click. Open the Netflix app or type netflix.com and check the account page; if there is a real problem it will show there.</p><p><b>Help others:</b> use "Report phishing" in the email app, and tell family members about this specific scam.</p>',
      hint: 'Check the sender, the real link domain, the tone and the request.'
    }
  });
})();
