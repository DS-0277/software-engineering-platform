(function () {
  window.LESSONS.push({
    id: 'mobile-os',
    title: 'Android and iOS',
    summary: 'How phone operating systems differ from desktop ones: Android\'s layers on the Linux kernel and iOS on Darwin, app sandboxes, runtime permissions, app stores and sideloading, strict background limits for battery life, updates and support periods, and the hardware security chips that protect your data.',
    sections: [
      {
        heading: 'Phones are different computers',
        html: `
          <p>A phone is a full computer (CPU, GPU, NPU, RAM, flash storage, Chapter 5) with three big constraints a desktop does not have: a small <b>battery</b>, a <b>touch screen</b> instead of a keyboard and mouse, and a device that is easily <b>lost or stolen</b> and full of personal data. Phone operating systems are designed around those three facts.</p>
          <ul>
            <li><b>Android</b> (Google): the Linux kernel, then native libraries, then the <b>Android Runtime</b> (ART), which runs apps written in Kotlin or Java, then the app framework and apps. Phone makers (Samsung, Google Pixel, Xiaomi and others) add their own changes.</li>
            <li><b>iOS</b> (Apple): Darwin and the XNU kernel, the same base as macOS, with frameworks such as UIKit and SwiftUI for apps written in Swift. Only Apple makes iPhones, so one company controls the hardware and software.</li>
          </ul>`
      },
      {
        heading: 'Sandboxes and permissions',
        html: `
          <p>On a desktop, an app you run can usually read all your files. On a phone, every app lives in its own <b>sandbox</b>: its own private folder and its own user ID (on Android each app is literally a separate Linux user). It cannot read other apps\' data or the system\'s files.</p>
          <p>To reach anything outside its sandbox, an app must ask for a <b>permission</b>, and the user decides at the moment it is needed:</p>
          <ul>
            <li>camera, microphone, location (<b>precise</b> or only <b>approximate</b>; <b>only while using the app</b> or always), contacts, photos (all or only <b>selected</b> photos), Bluetooth, notifications;</li>
            <li>permissions can be changed or removed later in Settings, and both systems remove permissions from apps you have not used for months;</li>
            <li>indicators (a green or orange dot) show when the camera or microphone is in use.</li>
          </ul>
          <p>The rule of thumb: give the smallest permission that lets the app do its job. A torch app has no reason to see your contacts.</p>`
      },
      {
        heading: 'App stores and sideloading',
        html: `
          <ul>
            <li><b>iOS</b>: apps come from Apple\'s <b>App Store</b>, where they are reviewed. In the European Union, the law now also allows alternative app marketplaces, with Apple still checking apps for malware (notarization).</li>
            <li><b>Android</b>: <b>Google Play</b> is the main store, with automatic scanning by Play Protect. Android also allows <b>sideloading</b>: installing an <code>.apk</code> file from elsewhere after turning on "install unknown apps". Alternative stores exist, such as F-Droid for open-source apps.</li>
          </ul>
          <p>Sideloading gives freedom but removes a safety net: most Android malware arrives through apps installed from outside Google Play, often sent as links in messages.</p>`
      },
      {
        heading: 'Battery and background limits',
        html: `
          <p>A desktop lets programs run in the background as long as they like. A phone cannot afford that. Both systems <b>pause</b> apps soon after you leave them, keeping them in memory so they reopen instantly, and end them if memory runs low (Chapter 6\'s OOM, but routine on phones).</p>
          <ul>
            <li>Background work is <b>scheduled</b> by the OS, grouped together, and done when it is cheap (while charging, on Wi-Fi).</li>
            <li><b>Push notifications</b> arrive through one shared connection to Apple\'s or Google\'s servers, so every app does not need to stay awake checking for messages.</li>
            <li>When the screen is off, the phone drops into deep sleep states (Android\'s <b>Doze</b>), waking briefly in batches.</li>
            <li>The scheduler uses the chip\'s <b>big and little cores</b> (Chapter 4): small, efficient cores for background work, fast cores only when you are touching the screen.</li>
          </ul>
          <p>"Swiping away" apps to save battery usually does not help: reopening an app from scratch costs more energy than unpausing it.</p>`
      },
      {
        heading: 'Updates and hardware security',
        html: `
          <ul>
            <li><b>Updates</b>: Apple ships iOS updates to all supported iPhones on the same day and supports models for many years. On Android, Google releases updates, but each phone maker must adapt them, so speed and length of support vary: recent Pixel and Samsung flagships promise seven years, some cheap phones far less. An unsupported phone stops getting security fixes.</li>
            <li><b>Secure hardware</b>: a separate security chip or zone (Apple\'s <b>Secure Enclave</b>, Android\'s <b>Titan M</b> or <b>TrustZone</b>) stores fingerprint and face data and encryption keys. Even the main OS cannot read them out.</li>
            <li><b>Encryption</b>: both systems encrypt all storage by default. Your passcode unlocks the keys, so a stolen phone\'s data is unreadable without it.</li>
            <li><b>Find My</b> / <b>Find My Device</b> can locate, lock or erase a lost phone.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Granting every permission an app asks for, such as "always" location for a weather app.',
      'Sideloading apps from links in messages.',
      'Swiping away all apps constantly to "save battery".',
      'Keeping a phone that no longer gets security updates for banking and email.',
      'Using a short, easy-to-guess passcode: it protects the encryption keys.'
    ],
    recap: [
      'Phones are full computers built around battery, touch and theft.',
      'Android = Linux kernel + ART runtime + framework; iOS = Darwin/XNU + Swift frameworks.',
      'Every app is sandboxed; permissions are asked at runtime and can be limited (while using, approximate, selected photos).',
      'App stores review apps; Android allows sideloading, the EU allows alternative iOS stores.',
      'The OS pauses and schedules background work; push notifications share one connection; secure chips protect keys and biometrics.'
    ],
    exercises: [
      {
        id: 'mob-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Reasonable permission?',
        instructions: '<p>Is each permission request reasonable for the app?</p>',
        buckets: ['Reasonable', 'Suspicious'],
        items: [
          { text: 'A map app asks for precise location while using the app', bucket: 'Reasonable', why: 'It needs to know where you are to navigate.' },
          { text: 'A torch app asks for your contacts', bucket: 'Suspicious', why: 'No reason to need them.' },
          { text: 'A video-call app asks for the camera and microphone', bucket: 'Reasonable', why: 'That is the whole point.' },
          { text: 'A calculator asks for location "always"', bucket: 'Suspicious', why: 'Likely tracking for advertising.' },
          { text: 'A photo editor asks for access to selected photos', bucket: 'Reasonable', why: 'And "selected" is the safest choice.' },
          { text: 'A game asks to read your text messages', bucket: 'Suspicious', why: 'A classic sign of a scam app.' }
        ],
        hint: 'Does the app need it to do what it says it does?'
      },
      {
        id: 'mob-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'A message with a link',
        instructions: '<p>Ada gets a text: "Your parcel is delayed. Install our tracking app: <code>parcel-track.apk</code>". Her Android phone says she must allow installing unknown apps. What should she do?</p>',
        options: [
          { text: 'Do not install it; check the delivery on the courier\'s official website or app from Google Play', why: 'This is a common way malware spreads.' },
          { text: 'Allow unknown apps just this once', why: 'That is exactly what the attacker wants.' },
          { text: 'Install it, then uninstall it after checking the parcel', why: 'Malware can do its damage in seconds.' },
          { text: 'Forward it to friends to ask', why: 'Spreads the scam.' }
        ],
        answer: 0,
        hint: 'Where do safe apps come from?'
      },
      {
        id: 'mob-code',
        title: 'A permission checker',
        instructions: `<p>Write <code>makePhone()</code> with <code>grant(app, perm, mode)</code> where mode is <code>'always'</code>, <code>'while-using'</code> or <code>'once'</code>; <code>revoke(app, perm)</code>; and <code>canUse(app, perm, inForeground)</code>. Rules: with no grant, false; <code>'always'</code> is true anywhere; <code>'while-using'</code> is true only in the foreground; <code>'once'</code> is true for the first foreground use only, then the grant disappears.</p>`,
        starter: `function makePhone() {
}

const p = makePhone();
p.grant('maps', 'location', 'while-using');
console.log(p.canUse('maps', 'location', true), p.canUse('maps', 'location', false));`,
        solution: `function makePhone() {
  const grants = new Map();
  const key = (app, perm) => app + '|' + perm;
  return {
    grant(app, perm, mode) { grants.set(key(app, perm), mode); },
    revoke(app, perm) { grants.delete(key(app, perm)); },
    canUse(app, perm, inForeground) {
      const mode = grants.get(key(app, perm));
      if (mode === 'always') return true;
      if (mode === 'while-using') return inForeground;
      if (mode === 'once' && inForeground) { grants.delete(key(app, perm)); return true; }
      return false;
    }
  };
}

const p = makePhone();
p.grant('maps', 'location', 'while-using');
console.log(p.canUse('maps', 'location', true), p.canUse('maps', 'location', false));`,
        tests: `
          test('no grant', () => assertEqual(makePhone().canUse('a', 'camera', true), false));
          test('while-using', () => { const p = makePhone(); p.grant('maps', 'location', 'while-using'); assertEqual(p.canUse('maps', 'location', true), true); assertEqual(p.canUse('maps', 'location', false), false); });
          test('always', () => { const p = makePhone(); p.grant('fit', 'motion', 'always'); assertEqual(p.canUse('fit', 'motion', false), true); });
          test('once', () => { const p = makePhone(); p.grant('scan', 'camera', 'once'); assertEqual(p.canUse('scan', 'camera', false), false); assertEqual(p.canUse('scan', 'camera', true), true); assertEqual(p.canUse('scan', 'camera', true), false); });
          test('revoke', () => { const p = makePhone(); p.grant('a', 'mic', 'always'); p.revoke('a', 'mic'); assertEqual(p.canUse('a', 'mic', true), false); });
          test('per app', () => { const p = makePhone(); p.grant('a', 'mic', 'always'); assertEqual(p.canUse('b', 'mic', true), false); });
        `,
        hint: 'Keep a Map keyed by app and permission together, such as "maps|location".'
      }
    ],
    quiz: [
      { q: 'What does an app sandbox do?', options: ['Makes the app run faster', 'Keeps each app\'s data private from other apps and the system', 'Stores games', 'Charges the phone'], answer: 1, explain: 'On Android each app is even a separate Linux user.' },
      { q: 'Android apps run on…', options: ['The Android Runtime (ART) on top of the Linux kernel', 'Windows NT', 'Darwin', 'A web browser only'], answer: 0, explain: 'Written in Kotlin or Java.' },
      { q: '"Sideloading" means…', options: ['Charging from the side port', 'Installing an app from outside the official store', 'Running two apps side by side', 'Rotating the screen'], answer: 1, explain: 'Possible on Android; risky.' },
      { q: 'Why do phones pause apps you are not using?', options: ['To save battery and memory', 'To show ads', 'Because apps are illegal in the background', 'To update them'], answer: 0, explain: 'Background work is scheduled by the OS.' },
      { q: 'Where are fingerprint data and encryption keys kept?', options: ['In a normal app folder', 'In a separate secure chip or zone the main OS cannot read', 'In the cloud only', 'On the SIM card'], answer: 1, explain: 'Secure Enclave, Titan M, TrustZone.' },
      { q: 'Which location permission is the most private choice for a weather app?', options: ['Precise, always', 'Approximate, while using the app', 'Precise, while using the app', 'Always, in the background'], answer: 1, explain: 'A city-level location is enough for weather.' }
    ],
    project: {
      id: 'mob-project',
      kind: 'decision',
      title: 'Lock down a phone',
      instructions: `<p>A relative is getting their first smartphone. They will use it for messages, photos, banking and maps, and they worry about scams and losing the phone.</p>`,
      prompts: [
        { label: 'Five settings you would set up on day one', rows: 4 },
        { label: 'Three simple rules you would teach them about apps', rows: 3 },
        { label: 'What should they check when choosing the phone itself?', rows: 2 }
      ],
      checklist: [
        'A strong passcode plus fingerprint or face unlock; storage encryption is on by default',
        'Find My / Find My Device on; automatic updates on; cloud backup of photos',
        'Apps only from the official store; never install from links in messages',
        'Grant the smallest permission (while using, approximate, selected photos); review permissions now and then',
        'Choose a phone with many years of guaranteed security updates'
      ],
      model: `<p><b>Day one</b>: a six-digit (or longer) passcode with fingerprint or face unlock; Find My (iPhone) or Find My Device (Android) on; automatic system and app updates on; photos backing up to the cloud; and the bank\'s official app installed from the store with its own login protection turned on.</p>
        <p><b>Rules</b>: (1) only install apps from the App Store or Google Play, never from a link in a message; (2) when an app asks for a permission, choose the smallest option, such as "while using" and "approximate", and say no if the app has no reason to need it; (3) banks and couriers never ask you to install an app or type a code from a text: call them using the number on their website.</p>
        <p><b>The phone</b>: check how many years of security updates are promised. An iPhone or a recent Pixel or Samsung flagship gets many years; some cheap phones get only two or three.</p>`,
      hint: 'Locking, finding, updating, then the human habits.'
    }
  });
})();
