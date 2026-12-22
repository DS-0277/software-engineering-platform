// Chapter 21 · labs: the app lifecycle in 3D, a camera permission in a simulated Xcode, the store release train
// as a workflow, and two pictures (the ways to build mobile apps, a phone's lifecycle)
(function () {
  var C = FW3D.C, E = FWIDE.esc;

  FWPICS.push({ lesson: 'mobileapproaches', file: 'ch21-mobile-approaches.jpg', title: 'Four ways to build for phones',
    alt: 'A warm infographic titled "FOUR WAYS TO BUILD A MOBILE APP" showing a horizontal spectrum from "most native" to "most shared". Four titled cards with icons: "Native" (two phones, Swift + SwiftUI and Kotlin + Compose, "two codebases, full access"), "Shared logic" (Kotlin Multiplatform, a shared gear box under two different screens, "one core, two UIs"), "Cross-platform UI" (React Native, Flutter, Compose Multiplatform, one screen copied to two phones, "one codebase"), "Web app / PWA" (a browser window with an install arrow, "no store, fewer features"). A strip below compares "Device access" and "Code shared" with arrows going in opposite directions. Takeaway banner: "More sharing, less native access: pick the balance your app needs."',
    caption: 'From two native codebases to one web app: the more code you share, the fewer platform features you get for free. Kotlin Multiplatform sits in the middle by sharing only the logic.' });

  FWPICS.push({ lesson: 'applifecycle', file: 'ch21-app-lifecycle.jpg', title: 'A day in the life of an app',
    alt: 'A cosy isometric diorama of a wooden desk with a large phone standing like a little house. Around it, labelled stations: "Launch" (a starting gate), "Active" (a lit workbench where a small figure types "2 croissants"), "Inactive" (a ringing phone call bubble), "Background" (a dimmed back room with a notebook labelled "draft saved"), "Suspended" (a sleeping cat on a shelf, frozen clock), and "Terminated" (a closed door with a sign "memory reclaimed"). Arrows show the path round the desk and back to "Resume". Warm oak, cream, terracotta and moss colours.',
    caption: 'Launch, active, a phone call, the background, suspended, and sometimes silently terminated: the app\'s job is to save what matters on the way to the background so that resuming feels seamless.' });

  /* --------------------------------------------------------------- 3D: lifecycle */
  FW3D.labs.push({
    id: 'app-lifecycle-3d', lesson: 'applifecycle', kicker: '3D lab · the app lifecycle', title: 'Launch, background, killed, resumed',
    brief: 'Follow a bakery app through a phone call, a trip to the camera, a silent termination and a resume. Then see what happens when the draft lives only in memory, and when the app asks for the camera without saying why.',
    stats: ['App state', 'Now at', 'Draft'],
    stations: [
      { id: 'launch', name: 'LAUNCH', sub: 'not running → active', color: C.lake, model: 'gate', x: -13, z: 0 },
      { id: 'active', name: 'ACTIVE', sub: 'foreground, interactive', color: C.moss, model: 'phone', x: -7, z: -4 },
      { id: 'inactive', name: 'INACTIVE', sub: 'phone call on top', color: C.mustard, model: 'lamp', x: -1, z: -6 },
      { id: 'bg', name: 'BACKGROUND', sub: 'a few seconds to save', color: C.plum, model: 'desk', x: 5, z: -3 },
      { id: 'disk', name: 'DISK', sub: 'SwiftData / Room / files', color: C.walnut, model: 'drum', x: 7, z: 4 },
      { id: 'susp', name: 'SUSPENDED', sub: 'frozen in memory', color: C.teal, model: 'box', x: 11, z: -1 },
      { id: 'killed', name: 'TERMINATED', sub: 'memory reclaimed', color: C.red, model: 'lock', x: 13, z: 6 },
      { id: 'perm', name: 'CAMERA', sub: 'protected feature', color: C.rose, model: 'monitor', x: -6, z: 6 }
    ],
    tracks: [['launch', 'active'], ['active', 'inactive'], ['inactive', 'active'], ['active', 'bg'], ['bg', 'disk'], ['bg', 'susp'], ['susp', 'killed'], ['killed', 'launch'], ['disk', 'launch'], ['active', 'perm'], ['susp', 'active']],
    code: [
      { f: 'OrderView.swift + Info.plist' },
      { id: 'l1', t: '@Environment(\\.scenePhase) private var phase' },
      { id: 'l2', t: '.onChange(of: phase) { _, p in if p == .background { draft.save() } }' },
      { id: 'l3', t: 'init() { draft = OrderDraft.load() }   // restore on launch' },
      { id: 'l4', t: '@State private var draft = OrderDraft()   // memory only, never saved' },
      { id: 'l5', t: '<key>NSCameraUsageDescription</key><string>Scan a barcode…</string>' },
      { id: 'l6', t: 'await AVCaptureDevice.requestAccess(for: .video)' }
    ],
    scenarios: [
      { key: 'ok', label: 'Save on background', tone: 'ok', item: 'Bakery app', steps: [
        { at: 'launch', pk: 'req', tag: 'tap icon', result: 'empty', title: 'Launch', text: 'The user taps the icon; the app starts and restores any saved draft.', lines: ['l3'] },
        { at: 'active', pk: 'req', tag: 'typing', result: '"2 croissants"', title: 'Active', text: 'The user types an order note. The draft is in memory.' },
        { at: 'inactive', pk: 'warn', tag: '.inactive', result: '"2 croissants"', title: 'A phone call', text: 'The call covers the app: still in memory, not interactive. scenePhase is .inactive.', lines: ['l1'] },
        { at: 'bg', pk: 'req', tag: '.background', result: '"2 croissants"', title: 'The user goes home after the call', text: 'scenePhase becomes .background: the moment to save.', lines: ['l2'] },
        { at: 'disk', pk: 'res', tag: 'save()', result: 'saved', title: 'Draft written to disk', text: 'A few milliseconds of work, well inside the time iOS allows.' },
        { at: 'susp', pk: 'req', tag: 'frozen', result: 'saved', title: 'Suspended', text: 'No code runs. The app is kept in memory for a quick return.' },
        { at: 'killed', pk: 'warn', tag: 'memory needed', result: 'saved', title: 'Terminated silently', text: 'The user opens a game; iOS needs memory and removes the app without calling any code.' },
        { at: 'launch', pk: 'res', tag: 'load()', result: '"2 croissants"', title: 'Back where they left off', text: 'Next launch restores the draft from disk. To the user, nothing was lost.', lines: ['l3'] }
      ] },
      { key: 'lost', label: 'Draft only in memory', tone: 'bad', item: 'Bakery app', bad: ['l4'], steps: [
        { at: 'active', pk: 'req', tag: 'typing', result: '"2 croissants"', title: 'Typing', text: 'The draft lives only in a @State property.', lines: ['l4'] },
        { at: 'bg', pk: 'req', tag: '.background', result: '"2 croissants"', title: 'To the background', text: 'Nothing listens for the phase change, so nothing is saved.' },
        { at: 'susp', pk: 'req', tag: 'frozen', result: '"2 croissants"', title: 'Suspended', text: 'Still fine while the app stays in memory.' },
        { at: 'killed', pk: 'stuck', tag: 'memory reclaimed', result: 'lost',
          title: 'Terminated: the draft is gone',
          text: 'There is no "app will quit" moment for a suspended app. Memory is simply reclaimed.',
          pop: { kind: 'red', t: 'Flow broken: state kept only in memory', p: 'A suspended app can be terminated without running any code, so anything not saved before reaching the background is lost. Save when scenePhase becomes .background (onStop on Android) and restore on launch.', fix: 'ok', fixStep: 3 } }
      ] },
      { key: 'perm', label: 'Camera without a usage description', tone: 'bad', item: 'Scan barcode', bad: ['l6'], steps: [
        { at: 'active', pk: 'req', tag: 'tap Scan', result: '…', title: 'The user taps "Scan barcode"', text: 'The app asks for camera access.', lines: ['l6'] },
        { at: 'perm', pk: 'stuck', tag: 'SIGABRT', result: 'crashed',
          title: 'Crash on first camera access',
          text: 'Info.plist has no NSCameraUsageDescription, so iOS stops the app before any dialog appears.',
          pop: { kind: 'red', t: 'Flow broken: missing usage description', p: 'iOS requires a purpose string for every protected feature (camera, location, photos, contacts, microphone…). Add NSCameraUsageDescription to Info.plist with a sentence the user will see in the permission alert.', fix: 'permok', fixStep: 0 } }
      ] },
      { key: 'permok', label: 'Camera with a description', tone: 'ok', item: 'Scan barcode', steps: [
        { at: 'perm', pk: 'req', tag: 'Info.plist ✓', result: '…', title: 'The purpose string is there', text: '"Scan a barcode to add it to your basket."', lines: ['l5'] },
        { at: 'active', pk: 'warn', tag: 'system alert', result: 'asking', title: 'iOS shows the alert once', text: 'Allow / Don\'t Allow, with your sentence underneath.', lines: ['l6'] },
        { at: 'active', pk: 'res', tag: 'allowed', result: 'scanning', title: 'Scanning', text: 'Access granted: the camera preview opens. If denied, the app explains how to turn it on in Settings.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- IDE: camera permission in Xcode */
  var GOOD_MSG = 'Camera is off. Turn it on in Settings › Bakery.';
  FWIDE.labs.push({
    id: 'xcode-camera', lesson: 'devicefeatures', kicker: 'Simulated Xcode · permissions', title: 'Ask for the camera the right way',
    brief: 'A "Scan barcode" button in a SwiftUI app. Run it, trigger the classic privacy crash, add the usage description in Info.plist, then handle the user saying no. Click a file in the navigator to switch files.',
    ide: 'xcode', project: 'Bakery', device: 'iPhone 16',
    files: [
      { name: 'ScannerView.swift', code: [
        'import SwiftUI',
        'import AVFoundation',
        '',
        'struct ScannerView: View {',
        '    @State private var message = "Scan a product to add it"',
        '    @State private var scanning = false',
        '',
        '    var body: some View {',
        '        VStack(spacing: 16) {',
        '            Image(systemName: "barcode.viewfinder").font(.largeTitle)',
        '            Text(message)',
        '            Button("Scan barcode") {',
        '                Task { await {{action}}() }',
        '            }',
        '            .buttonStyle(.borderedProminent)',
        '        }',
        '    }',
        '',
        '    // opens the camera straight away',
        '    func startScanning() async { scanning = true }',
        '',
        '    // checks the status first and handles every answer',
        '    func askThenScan() async {',
        '        switch AVCaptureDevice.authorizationStatus(for: .video) {',
        '        case .authorized: scanning = true',
        '        case .notDetermined: scanning = await AVCaptureDevice.requestAccess(for: .video)',
        '        default: message = "{{deniedText}}"',
        '        }',
        '    }',
        '}'].join('\n') },
      { name: 'Info.plist', code: [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<plist version="1.0">',
        '<dict>',
        '    <key>CFBundleDisplayName</key>',
        '    <string>Bakery</string>',
        '    {{usageKey}}',
        '    <string>Scan a product barcode to add it to your basket.</string>',
        '</dict>',
        '</plist>'].join('\n') },
      { name: 'BakeryApp.swift' }, { name: 'Assets.xcassets' }
    ],
    slots: {
      action: { options: ['startScanning', 'askThenScan', 'scanTapped'], value: 'startScanning' },
      deniedText: { options: ['Error', GOOD_MSG], value: 'Error' },
      usageKey: { options: ['<!-- no camera description yet -->', '<key>NSCameraUsage</key>', '<key>NSCameraUsageDescription</key>'], value: '<!-- no camera description yet -->' }
    },
    init: function () { return { perm: 'notDetermined', crashed: false, crashedSeen: false, alert: false, scanning: false, prompted: false, helpful: false, blank: false, msg: '' }; },
    onRun: function (s) { s.crashed = false; s.alert = false; s.scanning = false; s.blank = false; s.msg = ''; },
    onChange: function (s) { s.crashed = false; s.alert = false; s.scanning = false; s.blank = false; s.msg = ''; },
    build: function (s) { return s.v.action === 'scanTapped' ? [{ line: 13, msg: 'Cannot find \'scanTapped\' in scope' }] : []; },
    tap: function (s, a) {
      var keyOk = s.v.usageKey === '<key>NSCameraUsageDescription</key>';
      if (a === 'resetperm') { s.perm = 'notDetermined'; s.msg = ''; s.scanning = false; s.blank = false; return; }
      if (a === 'scan') {
        if (!keyOk) { s.crashed = true; s.crashedSeen = true; s.running = false; return; }
        if (s.perm === 'notDetermined') { s.alert = true; s.prompted = true; return; }
        if (s.perm === 'granted') { s.scanning = true; return; }
        if (s.v.action === 'askThenScan') { s.msg = s.v.deniedText; if (s.v.deniedText === GOOD_MSG) s.helpful = true; } else s.blank = true;
        return;
      }
      if (a === 'allow' || a === 'deny') {
        s.alert = false; s.perm = a === 'allow' ? 'granted' : 'denied';
        if (a === 'allow') s.scanning = true; else if (s.v.action === 'askThenScan') { s.msg = s.v.deniedText; if (s.v.deniedText === GOOD_MSG) s.helpful = true; } else s.blank = true;
      }
      if (a === 'close') { s.scanning = false; s.blank = false; }
    },
    screen: function (s) {
      if (s.crashed) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center;text-align:center"><div class="ph-big" style="font-size:30px">✕</div><b>Bakery quit</b><span class="ph-muted">The app crashed. Look at the console in Xcode.</span></div>';
      if (s.scanning) return '<div class="ph-status"></div><div class="ph-body" style="background:#1d1713;color:#f6eee2;margin:-4px -10px -18px;padding:16px"><div style="border:2px solid #d99a12;border-radius:12px;height:150px;display:grid;place-items:center">▮▯▮▮▯▮▯▮▮</div><div class="ph-card" style="color:#2b2219">Scanned: Oak bowl · £18</div><button class="ph-btn" data-tap="close">Done</button></div>';
      if (s.blank) return '<div class="ph-status"></div><div class="ph-body" style="background:#000;margin:-4px -10px -18px;display:grid;place-items:center;color:#6d5d4b">(black camera view, no explanation)<button class="ph-btn alt" data-tap="close" style="width:auto">Close</button></div>';
      var h = '<div class="ph-status"></div><div class="ph-nav">Scan</div><div class="ph-body" style="align-items:center;text-align:center;gap:14px;padding-top:30px"><div style="font-size:42px">▥</div><div class="ph-text">' + E(s.msg || 'Scan a product to add it') + '</div><button class="ph-btn" data-tap="scan">Scan barcode</button>' + (s.perm !== 'notDetermined' ? '<button class="ph-btn text" data-tap="resetperm">Simulator: reset camera permission</button>' : '') + '</div>';
      if (s.alert) h += '<div class="ph-alert"><div><p><b>"Bakery" Would Like to Access the Camera</b>Scan a product barcode to add it to your basket.</p><button data-tap="deny">Don\'t Allow</button><button data-tap="allow">Allow</button></div></div>';
      return h;
    },
    log: function (s) {
      if (s.crashedSeen && s.crashed) return ['Thread 1: signal SIGABRT', 'This app has crashed because it attempted to access privacy-sensitive data without a usage description. The app\'s Info.plist must contain an NSCameraUsageDescription key with a string value explaining to the user how the app uses this data.'];
      if (s.blank) return ['AVCaptureSession: camera access denied. The session runs but delivers no frames.'];
      return s.running ? ['Camera permission: ' + s.perm] : [];
    },
    missions: [
      { text: 'Run and tap Scan: see the privacy crash', done: function (s) { return s.crashedSeen; } },
      { text: 'Add the right Info.plist key and get the permission alert', done: function (s) { return s.prompted; } },
      { text: 'Deny access and show a helpful message instead of a black screen', done: function (s) { return s.helpful; } }
    ],
    solution: [{ run: true }, { tap: 'scan' }, { set: { usageKey: '<key>NSCameraUsageDescription</key>' } }, { run: true }, { tap: 'scan' }, { tap: 'deny' }, { set: { action: 'askThenScan', deniedText: GOOD_MSG } }, { run: true }, { tap: 'scan' }]
  });

  /* --------------------------------------------------------------- workflow: release train */
  FWFLOW.labs.push({
    id: 'store-release-flow', lesson: 'shipping', kicker: 'Workflow · from merge to every phone', title: 'The mobile release train',
    brief: 'Follow version 2.3.1 from a merged pull request to 100% of users on both stores, including a halt when crashes rise.',
    w: 940, h: 360,
    nodes: [
      { id: 'ci', x: 20, y: 30, w: 170, h: 64, label: 'CI build', sub: 'tests · build 231', color: '#3f7fb3' },
      { id: 'sign', x: 230, y: 30, w: 180, h: 64, label: 'Sign', sub: 'certificate · upload key', color: '#7a4a8c' },
      { id: 'ipa', x: 450, y: 30, w: 190, h: 64, label: 'App Store Connect', sub: 'archive → TestFlight', color: '#17807a' },
      { id: 'aab', x: 450, y: 140, w: 190, h: 64, label: 'Play Console', sub: '.aab → internal track', color: '#5f8a2e' },
      { id: 'review', x: 690, y: 85, w: 230, h: 64, label: 'App Review / Play review', sub: 'hours to a couple of days', color: '#d99a12' },
      { id: 'roll', x: 690, y: 260, w: 230, h: 64, label: 'Staged rollout', sub: '1% → 10% → 50% → 100%', color: '#d9622b', shape: 'pill' },
      { id: 'mon', x: 380, y: 260, w: 260, h: 64, label: 'Crash monitoring', sub: 'Crashlytics / Sentry', color: '#c8372d', shape: 'doc' },
      { id: 'users', x: 20, y: 260, w: 300, h: 64, label: 'Users\' phones', sub: 'update over days, not seconds', color: '#8a7560' }
    ],
    edges: [{ from: 'ci', to: 'sign' }, { from: 'sign', to: 'ipa' }, { from: 'sign', to: 'aab' }, { from: 'ipa', to: 'review' }, { from: 'aab', to: 'review' }, { from: 'review', to: 'roll' }, { from: 'roll', to: 'mon' }, { from: 'mon', to: 'users' }],
    steps: [
      { title: 'Build in CI', text: 'A merge to the release branch runs tests and builds in release mode with the next build number (231) and version 2.3.1.', on: ['ci'] },
      { title: 'Sign', text: 'iOS: the distribution certificate and provisioning profile (with push and Apple Pay capabilities). Android: the upload key. Secrets come from the CI secret store, never from Git.', on: ['ci', 'sign'], go: [['ci', 'sign']] },
      { title: 'Upload to both stores', text: 'The archive goes to App Store Connect and TestFlight testers; the Android App Bundle to the Play internal testing track.', on: ['sign', 'ipa', 'aab'], go: [['sign', 'ipa'], ['sign', 'aab']] },
      { title: 'Review', text: 'Apple and Google check the build against their rules: privacy details, working login for reviewers, no placeholder content.', on: ['ipa', 'aab', 'review'], go: [['ipa', 'review'], ['aab', 'review']] },
      { title: 'Staged rollout starts', text: 'Phased release on iOS and a staged rollout on Android begin with a small share of users.', on: ['review', 'roll'], go: [['review', 'roll']] },
      { title: 'Crashes rise at 10%: halt', text: 'Crash-free users drop to 98.9%. The rollout is paused; most users never get the bad build. A fix ships as build 232.', on: ['roll', 'mon'], go: [['roll', 'mon']], bad: ['mon'] },
      { title: 'Healthy build reaches everyone', text: 'Build 232 rolls out to 100%. Phones update over the following days; old versions stay in use for months, so the backend must keep supporting them.', on: ['mon', 'users'], go: [['mon', 'users']] }
    ]
  });
})();
