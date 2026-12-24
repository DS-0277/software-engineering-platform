/*
 * rndevice.js: the parts of the drawn phone that need a real device. rnengine.js copies window.RN_DEVICE as text into the
 * frame, and rnframe.js calls it with a kit of helpers. It returns { modules, phone, does, reset, home }:
 *   modules  look-alikes with the names and types of the real packages: expo-camera, expo-location, react-native-maps,
 *            expo-notifications, expo-task-manager, expo-background-task, expo-widgets with @expo/ui/swift-ui,
 *            expo-image-picker, expo-ai, react-native-purchases, expo-updates
 *   phone    helpers for checks: phone.allow, show, walk, push, tapPush, lock, task, publish
 *   does     what the switches next to the phone send: push, lock, walk, task, ai, publish
 */
window.RN_DEVICE = function (k) {
  'use strict';
  var React = k.React, h = React.createElement, RN = k.RN, RNmod = k.RNmod, ios = k.ios, env = k.env, later = k.later, store = k.store, use = k.use;
  var V = RN.View, T = RNmod.Text, P = RN.Pressable, quick = k.checking;
  function el(tag, props, parent) { return (parent || document.body).appendChild(Object.assign(document.createElement(tag), props)); }
  function emitter() { var s = store(); return { tell: s.tell, add: function (f) { var off = s.on(f); return { remove: off }; } }; }
  var css = document.head.appendChild(document.createElement('style'));
  css.textContent = '.push{position:absolute;z-index:59;left:10px;right:10px;top:54px;display:grid;grid-template-columns:38px 1fr;gap:2px 11px;padding:12px 14px;border:0;border-radius:20px;background:#f6eee2;color:#2b2219;text-align:left;font:14px/1.35 system-ui;box-shadow:0 8px 26px #0005;cursor:pointer}.push i{grid-row:1/3;font-style:normal;font-size:26px;width:38px;height:38px;display:grid;place-items:center;border-radius:9px;background:#e2c79c}.push b{font-weight:650}#lock .push{position:static;width:100%;box-shadow:none;background:#f6eee2e8}' +
    '#lock{position:absolute;inset:0;z-index:61;box-sizing:border-box;padding:76px 12px 26px;background:linear-gradient(165deg,#43533f,#6e5a41 60%,#8d6c49);color:#fff8ea;display:flex;flex-direction:column;gap:10px;text-align:center;font:15px system-ui;overflow:hidden}#lock h1{font:600 68px/1 system-ui;margin:0}#lock .day{font-size:17px}#lock .sp{flex:1}#lock .open{align-self:center;border:1px solid #fff8;border-radius:20px;background:none;color:inherit;font:14px system-ui;padding:8px 18px;cursor:pointer}' +
    '.live{border-radius:22px;background:#f6eee2;color:#2b2219;text-align:left;overflow:hidden;cursor:pointer;display:flex}.live>.in{flex:1}#home>.wid{position:absolute;left:22px;top:64px;width:148px;height:148px;border-radius:24px;overflow:hidden;background:#f6eee2;color:#2b2219;display:flex}.wid>.in{flex:1;display:flex}#isle .in{display:contents}#isle{position:absolute;z-index:62;left:50%;top:10px;transform:translateX(-50%);min-width:210px;height:32px;border-radius:18px;background:#0b0b0b;color:#fff8ea;display:flex;justify-content:space-between;align-items:center;padding:0 12px;font:600 13px system-ui;box-sizing:border-box;cursor:pointer}' +
    '.sheet{position:absolute;inset:0;z-index:60;background:#0006;display:flex;flex-direction:column;justify-content:flex-end}.sheet>div{background:#f6eee2;color:#2b2219;border-radius:24px 24px 0 0;padding:20px 18px 34px;font:15px/1.45 system-ui;display:grid;gap:10px}.sheet b{font-size:18px}.sheet button{border:0;border-radius:13px;padding:13px;font:600 16px system-ui;cursor:pointer;background:#e2c79c;color:#2b2219}.sheet button.go{background:#1f5f9e;color:#fff6e8}.sheet .pics{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sheet .pics button{font-size:36px;padding:14px 0}';

  /* ---------------------------------------------------------------------------- permissions */
  var WORDS = { camera: ['Camera', 'The app would like to use your camera.'], location: ['Location', 'The app would like to use your location while you use it.'], push: ['Notifications', 'The app would like to send you notifications.'] };
  var permS = store();
  function known(n) { return k.saved()['permission.' + n] || 'undetermined'; }
  function answerOf(n) { var s = known(n); return { status: s, granted: s === 'granted', canAskAgain: s !== 'denied' || (!ios && !k.saved()['permission.' + n + '.twice']), expires: 'never' }; }
  function decide(n, s) { var sv = k.saved(); if (s === 'denied' && sv['permission.' + n] === 'denied') sv['permission.' + n + '.twice'] = '1'; sv['permission.' + n] = s; k.keep(); permS.tell(); }
  function request(n) {
    if (known(n) === 'granted' || !answerOf(n).canAskAgain) return later(answerOf(n));
    return new Promise(function (ok) {
      k.dialog('Allow "Little Oven" to use: ' + WORDS[n][0] + '?', WORDS[n][1], [{ text: ios ? 'Don’t Allow' : 'Don’t allow', onPress: function () { decide(n, 'denied'); ok(answerOf(n)); } }, { text: 'Allow', onPress: function () { decide(n, 'granted'); ok(answerOf(n)); } }]);
    });
  }
  function hook(n) {
    return function () {
      var s = use(permS, function () { return known(n); }), r = React.useState(false);
      React.useEffect(function () { var t = setTimeout(function () { r[1](true); }, 5); return function () { clearTimeout(t); }; }, []);
      var p = React.useMemo(function () { return r[0] ? answerOf(n) : null; }, [s, r[0]]);
      return [p, function () { return request(n); }, function () { return later(answerOf(n)); }];
    };
  }
  RNmod.Linking = Object.assign(Object.create(RN.Linking), RN.Linking, {
    openURL: function (u) { k.dialog('Leaving the app', String(u), [{ text: 'OK' }]); return later(true); }, canOpenURL: function () { return later(true); },
    openSettings: function () {
      k.dialog('Settings › Little Oven', 'What this app may use:', Object.keys(WORDS).filter(function (n) { return known(n) !== 'undetermined'; }).map(function (n) { var on = known(n) === 'granted'; return { text: WORDS[n][0] + ': ' + (on ? 'on ✓' : 'off, turn on'), onPress: function () { decide(n, on ? 'denied' : 'granted'); } }; }).concat({ text: 'Back to the app', style: 'cancel' }));
      return later();
    }
  });

  /* -------------------------------------------------------------------------------- camera */
  var THINGS = { croissant: ['🥐', 'a croissant'], rye: ['🍞', 'the bread tag', 'ean13', '5012345000022'], order: ['🧾', 'an order', 'qr', 'littleoven://orders/1042'], poster: ['📰', 'another code', 'qr', 'https://example.com/win-a-car'] };
  var showing = 'croissant', showS = store();
  function point(name) { showing = name; showS.tell(); }
  function match(want, type) { return !want || want.indexOf(type) >= 0; }
  var CameraView = React.forwardRef(function (p, ref) {
    var now = use(showS, function () { return showing; }), may = use(permS, function () { return known('camera'); }) === 'granted', last = React.useRef(p), on = p.active !== false, thing = p.facing === 'front' ? ['🧑‍🍳', 'you'] : THINGS[now], n = React.useRef(0);
    last.current = p;
    React.useImperativeHandle(ref, function () { return { takePictureAsync: function () { if (!may) return Promise.reject(new Error('Camera permission is not granted')); return later({ uri: 'file:///cache/Camera/' + (p.facing === 'front' ? 'person' : now) + '-' + (++n.current) + '.jpg', width: 3024, height: 4032, format: 'jpg' }, 120); } }; });
    React.useEffect(function () { if (!may) return; var t = setTimeout(function () { if (last.current.onCameraReady) last.current.onCameraReady(); }, 60); return function () { clearTimeout(t); }; }, [may]);
    // a real camera reports a code again and again, as long as it sees it
    React.useEffect(function () {
      if (!may || !on || !thing[2]) return;
      var left = 12, t = setInterval(function () { var q = last.current; if (left-- <= 0) return clearInterval(t); if (q.onBarcodeScanned && match(q.barcodeScannerSettings && q.barcodeScannerSettings.barcodeTypes, thing[2])) q.onBarcodeScanned({ type: thing[2], data: thing[3], bounds: { origin: { x: 90, y: 120 }, size: { width: 140, height: 140 } }, cornerPoints: [] }); }, 90);
      return function () { clearInterval(t); };
    }, [may, on, now, p.facing]);
    return h(V, { testID: p.testID, style: [{ overflow: 'hidden', backgroundColor: '#17120d' }, p.style] },
      may ? h(V, { style: [RN.StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: on ? '#7b6248' : '#2a221a', paddingBottom: 46 }] },
        h(T, { allowFontScaling: false, 'aria-hidden': true, style: { fontSize: 110, opacity: on ? 1 : 0.3 } }, thing[0]), thing[2] && on ? h(T, { allowFontScaling: false, 'aria-hidden': true, style: { fontSize: 13, letterSpacing: 1, paddingHorizontal: 6, color: '#111', backgroundColor: '#fff8ea' } }, thing[2] === 'qr' ? '▚▞▚ QR ▞▚▞' : '║▌║█║▌│║▌█') : null) : null,
      p.children,
      may && p.facing !== 'front' ? h(V, { style: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5, padding: 7, backgroundColor: '#00000070' } }, h(T, { allowFontScaling: false, style: { color: '#fff8ea', fontSize: 11, alignSelf: 'center' } }, 'Point at'), Object.keys(THINGS).map(function (x) {
        return h(P, { key: x, accessibilityRole: 'button', accessibilityLabel: 'Point at ' + THINGS[x][1], onPress: function () { point(x); }, style: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 9, backgroundColor: x === now ? '#e2c79c' : '#fff8ea30' } }, h(T, { allowFontScaling: false, style: { fontSize: 15 } }, THINGS[x][0])); })) : null);
  });
  var camera = { CameraView: CameraView, useCameraPermissions: hook('camera'), Camera: { requestCameraPermissionsAsync: function () { return request('camera'); }, getCameraPermissionsAsync: function () { return later(answerOf('camera')); } } };

  function pickPhoto() {
    return new Promise(function (ok) {
      var o = el('div', { className: 'sheet' }), b = el('div', {}, o); el('b', { textContent: 'Photos' }, b); var g = el('div', { className: 'pics' }, b);
      [['🥐', 'croissant'], ['🍰', 'cake'], ['🧑‍🍳', 'person']].forEach(function (x) { var e = el('button', { type: 'button', textContent: x[0] }, g); e.setAttribute('aria-label', 'Photo of a ' + x[1]); e.onclick = function () { o.remove(); ok({ canceled: false, assets: [{ uri: 'file:///photos/' + x[1] + '.jpg', width: 3024, height: 4032, type: 'image', mimeType: 'image/jpeg', fileName: x[1] + '.jpg' }] }); }; });
      el('button', { type: 'button', textContent: 'Cancel' }, b).onclick = function () { o.remove(); ok({ canceled: true, assets: null }); };
    });
  }

  /* ------------------------------------------------------------------------ place and maps */
  var OVEN = [51.3811, -2.359], WAY = [[51.3777, -2.357], [51.3784, -2.3592], [51.3793, -2.3611], [51.3802, -2.3606], [51.3808, -2.3596], OVEN], at = 0, walkS = store();
  function place() { return { coords: { latitude: WAY[at][0], longitude: WAY[at][1], accuracy: 8, altitude: 25, altitudeAccuracy: 3, heading: 0, speed: 1.3 }, timestamp: Date.now() }; }
  function walk() { at = Math.min(at + 1, WAY.length - 1); walkS.tell(); }
  function needPlace() { return known('location') === 'granted' ? null : Promise.reject(new Error('Not authorized to use location services')); }
  var location_ = {
    Accuracy: { Lowest: 1, Low: 2, Balanced: 3, High: 4, Highest: 5, BestForNavigation: 6 }, useForegroundPermissions: hook('location'), requestForegroundPermissionsAsync: function () { return request('location'); }, getForegroundPermissionsAsync: function () { return later(answerOf('location')); }, hasServicesEnabledAsync: function () { return later(true); },
    getCurrentPositionAsync: function () { return needPlace() || later(place(), quick ? 20 : 500); }, getLastKnownPositionAsync: function () { return needPlace() || later(place()); },
    watchPositionAsync: function (o, f) { return needPlace() || later().then(function () { f(place()); var off = walkS.on(function () { f(place()); }); return { remove: off }; }); }
  };
  var MapS = React.createContext(null);
  var ROADS = [[[51.3757, -2.3668], [51.379, -2.3622], [51.3802, -2.3606], [51.3835, -2.353]], [[51.3764, -2.3545], [51.3777, -2.357], [51.3784, -2.3592], [51.379, -2.3622], [51.382, -2.366]], [[51.3802, -2.3606], [51.3811, -2.359], [51.3838, -2.3612]], [[51.3784, -2.3592], [51.3808, -2.3556]]];
  var MapView = React.forwardRef(function (p, ref) {
    var own = React.useState(p.initialRegion || p.region || { latitude: OVEN[0], longitude: OVEN[1], latitudeDelta: 0.01, longitudeDelta: 0.01 }), size = React.useState({ width: 1, height: 1 }), r = p.region || own[0], grab = React.useRef(null);
    use(walkS, function () { return at; }); var me = p.showsUserLocation && use(permS, function () { return known('location'); }) === 'granted';
    var w = size[0].width, t = size[0].height, dLat = r.latitudeDelta, dLon = r.longitudeDelta;
    var xy = function (c) { return { x: (c.longitude - r.longitude) / dLon * w + w / 2, y: (r.latitude - c.latitude) / dLat * t + t / 2 }; };
    function go(n) { own[1](n); if (p.onRegionChangeComplete) p.onRegionChangeComplete(n, { isGesture: true }); }
    React.useImperativeHandle(ref, function () { return { animateToRegion: function (n) { go(n); }, fitToCoordinates: function (cs) { var a = cs.map(function (c) { return c.latitude; }), o = cs.map(function (c) { return c.longitude; }), A = Math.max.apply(0, a), B = Math.min.apply(0, a), C = Math.max.apply(0, o), D = Math.min.apply(0, o); go({ latitude: (A + B) / 2, longitude: (C + D) / 2, latitudeDelta: (A - B) * 1.5 + 0.0005, longitudeDelta: (C - D) * 1.5 + 0.0005 }); } }; });
    function line(pts) { return pts.map(function (c) { var q = xy({ latitude: c[0], longitude: c[1] }); return q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' '); }
    var park = xy({ latitude: 51.3826, longitude: -2.3572 }), dot = me && xy(place().coords);
    return h(V, { testID: p.testID, accessibilityLabel: 'Map', onLayout: function (e) { size[1](e.nativeEvent.layout); }, style: [{ overflow: 'hidden', backgroundColor: '#e6d9bd' }, p.style] },
      h('svg', { width: w, height: t, style: { position: 'absolute', inset: 0, touchAction: 'none', cursor: 'grab' },
        onPointerDown: function (e) { grab.current = { x: e.clientX, y: e.clientY, r: r }; e.currentTarget.setPointerCapture(e.pointerId); }, onPointerMove: function (e) { var g = grab.current; if (g) own[1](Object.assign({}, g.r, { latitude: g.r.latitude + (e.clientY - g.y) / t * dLat, longitude: g.r.longitude - (e.clientX - g.x) / w * dLon })); }, onPointerUp: function () { if (grab.current) { grab.current = null; go(own[0]); } } },
        h('ellipse', { cx: park.x, cy: park.y, rx: 0.0016 / dLon * w, ry: 0.0009 / dLat * t, fill: '#b9c79a' }), h('polyline', { points: line([[51.3745, -2.3535], [51.3772, -2.3535], [51.3802, -2.3512], [51.385, -2.3508]]), fill: 'none', stroke: '#9dbcc4', strokeWidth: 0.0012 / dLon * w, strokeLinecap: 'round' }),
        ROADS.map(function (x, i) { return h('polyline', { key: i, points: line(x), fill: 'none', stroke: '#fbf4e6', strokeWidth: 9, strokeLinejoin: 'round', strokeLinecap: 'round' }); })),
      h(MapS.Provider, { value: xy }, p.children), dot ? h(V, { accessibilityLabel: 'You are here', style: { position: 'absolute', left: dot.x - 9, top: dot.y - 9, width: 18, height: 18, borderRadius: 9, borderWidth: 3, borderColor: '#fffaf0', backgroundColor: '#1f6fb8' } }) : null);
  });
  function Marker(p) {
    var xy = React.useContext(MapS)(p.coordinate), open = React.useState(false);
    return h(V, { pointerEvents: 'box-none', style: { position: 'absolute', left: xy.x - 70, top: xy.y - 90, width: 140, height: 90, alignItems: 'center', justifyContent: 'flex-end' } },
      open[0] && p.title ? h(V, { style: { paddingVertical: 5, paddingHorizontal: 10, marginBottom: 3, borderRadius: 9, backgroundColor: '#fbf4e8' } }, h(T, { style: { fontSize: 13, fontWeight: '600', color: '#2b2219' } }, p.title), p.description ? h(T, { style: { fontSize: 12, color: '#5c4a38' } }, p.description) : null) : null,
      h(P, { accessibilityRole: 'button', accessibilityLabel: p.accessibilityLabel || p.title || 'Marker', testID: p.testID, onPress: function () { open[1](!open[0]); if (p.onPress) p.onPress({ nativeEvent: { coordinate: p.coordinate } }); } }, p.children || h(T, { 'aria-hidden': true, style: { fontSize: 30, lineHeight: 34 } }, '📍')));
  }
  function Polyline(p) { var xy = React.useContext(MapS); return h('svg', { style: { position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' } }, h('polyline', { points: p.coordinates.map(function (c) { var q = xy(c); return q.x + ',' + q.y; }).join(' '), fill: 'none', stroke: p.strokeColor || '#1f6fb8', strokeWidth: p.strokeWidth || 3, strokeLinejoin: 'round', strokeLinecap: 'round' })); }
  var maps = { default: MapView, Marker: Marker, Polyline: Polyline, PROVIDER_GOOGLE: 'google', PROVIDER_DEFAULT: undefined, __esModule: true };

  /* ------------------------------------------------------------------------- notifications */
  var handler = null, got = emitter(), tapped = emitter(), lastTap = null, lastS = store(), plan = [], count = 0, hasToken = false, banner = null, waiting = [];
  function note(content, id, trigger) { return { date: Date.now(), request: { identifier: id, content: Object.assign({ title: null, body: null, data: {}, sound: null }, content), trigger: trigger || null } }; }
  function drawPush(n, into) {
    var b = el('button', { type: 'button', className: 'push' }, into); el('i', { textContent: '🥐' }, b); el('b', { textContent: n.request.content.title || 'Little Oven' }, b); el('span', { textContent: n.request.content.body || '' }, b);
    b.onclick = function () { b.remove(); waiting = waiting.filter(function (x) { return x !== n; }); if (banner === b) banner = null; k.open(); lastTap = { notification: n, actionIdentifier: 'expo.modules.notifications.actions.DEFAULT' }; k.flush(function () { lastS.tell(); tapped.tell(lastTap); }); };
    return b;
  }
  function deliver(n) {
    if (known('push') !== 'granted') return;
    if (lockEl) { waiting.push(n); drawPush(n, lockEl.querySelector('.list')); return; }
    if (k.appState() !== 'active') { waiting.push(n); swap(drawPush(n)); return; }
    k.flush(function () { got.tell(n); });
    Promise.resolve(handler && handler.handleNotification(n)).then(function (a) { if (a && (a.shouldShowBanner || a.shouldShowAlert)) { var b = drawPush(n); swap(b); if (!quick) setTimeout(function () { b.remove(); }, 6000); } });
  }
  function swap(b) { if (banner) banner.remove(); banner = b; }
  function schedule(r) {
    var id = r.identifier || 'n-' + (++count), t = r.trigger, ms = t == null ? 0 : t.seconds ? t.seconds * 1000 : t.date ? new Date(t.date) - Date.now() : null, e = { identifier: id, content: r.content, trigger: t };
    if (t != null) { plan.push(e); }
    if (ms !== null) e.timer = setTimeout(function () { plan = plan.filter(function (x) { return x !== e; }); deliver(note(r.content, id, t)); }, Math.max(0, ms));
    return later(id);
  }
  function cancel(id) { plan = plan.filter(function (x) { if (id && x.identifier !== id) return true; clearTimeout(x.timer); return false; }); return later(); }
  function push(c) {
    if (!hasToken) { k.send('log', { level: 'warn', text: 'The server has no push token of this phone yet, so it cannot send anything.' }); return; }
    deliver(note(c || { title: 'Order 1042 is ready', body: 'Come and collect it while it is warm.', data: { url: '/orders/1042' } }, 'push-' + (++count), { type: 'push' }));
  }
  var notifications = {
    setNotificationHandler: function (x) { handler = x; }, getPermissionsAsync: function () { return later(answerOf('push')); }, requestPermissionsAsync: function () { return request('push'); }, usePermissions: hook('push'), scheduleNotificationAsync: schedule, cancelScheduledNotificationAsync: cancel, cancelAllScheduledNotificationsAsync: function () { return cancel(); },
    getAllScheduledNotificationsAsync: function () { return later(plan.map(function (e) { return { identifier: e.identifier, content: e.content, trigger: e.trigger }; })); }, dismissAllNotificationsAsync: function () { swap(null); return later(); }, setNotificationChannelAsync: function (id, c) { return later(Object.assign({ id: id }, c)); }, setBadgeCountAsync: function () { return later(true); },
    getExpoPushTokenAsync: function () { if (known('push') !== 'granted') return Promise.reject(new Error('Notification permission is not granted')); hasToken = true; return later({ type: 'expo', data: 'ExponentPushToken[b7Kq2-little-oven]' }, 30); },
    addNotificationReceivedListener: got.add, addNotificationResponseReceivedListener: tapped.add, getLastNotificationResponse: function () { return lastTap; }, clearLastNotificationResponse: function () { lastTap = null; lastS.tell(); }, useLastNotificationResponse: function () { return use(lastS, function () { return lastTap; }); },
    AndroidImportance: { MIN: 1, LOW: 2, DEFAULT: 5, HIGH: 6, MAX: 7 }, SchedulableTriggerInputTypes: { CALENDAR: 'calendar', DAILY: 'daily', WEEKLY: 'weekly', MONTHLY: 'monthly', YEARLY: 'yearly', DATE: 'date', TIME_INTERVAL: 'timeInterval' }, DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT'
  };

  /* ----------------------------------------------------------------------- background work */
  var defined = {}, registered = {};
  async function runTasks() {
    var out = [], names = Object.keys(registered);
    if (!names.length) k.send('log', { level: 'warn', text: 'No background task is registered.' });
    for (var i = 0; i < names.length; i++) { if (!defined[names[i]]) throw new Error('Task "' + names[i] + '" is not defined. Call defineTask at the top of a file, not inside of a component.'); var r = await defined[names[i]]({ data: {}, error: null, executionInfo: { taskName: names[i] } }); out.push(r); k.send('log', { level: 'log', text: 'Background task "' + names[i] + '": ' + (r === 1 ? 'success' : r === 2 ? 'failed' : 'no result returned') }); }
    return out;
  }
  var tasks = { defineTask: function (n, f) { defined[n] = f; }, isTaskDefined: function (n) { return !!defined[n]; }, isTaskRegisteredAsync: function (n) { return later(!!registered[n]); }, getRegisteredTasksAsync: function () { return later(Object.keys(registered).map(function (n) { return { taskName: n, taskType: 'backgroundTask', options: registered[n] }; })); } };
  var background = { BackgroundTaskStatus: { Restricted: 1, Available: 2 }, BackgroundTaskResult: { Success: 1, Failed: 2 }, getStatusAsync: function () { return later(2); }, registerTaskAsync: function (n, o) { if (!defined[n]) return Promise.reject(new Error("Task '" + n + "' is not defined. You must define a task using TaskManager.defineTask before registering.")); registered[n] = o || {}; return later(); }, unregisterTaskAsync: function (n) { delete registered[n]; return later(); }, triggerTaskWorkerForTestingAsync: function () { return runTasks().then(function () { return true; }); } };

  /* ------------------------------------------------- widgets and live updates, drawn SwiftUI */
  var SYMBOLS = { 'birthday.cake': '🍰', 'birthday.cake.fill': '🍰', bag: '🛍️', 'bag.fill': '🛍️', 'flame.fill': '🔥', flame: '🔥', clock: '🕐', 'clock.fill': '🕐', 'checkmark.circle.fill': '✅', storefront: '🏡', 'storefront.fill': '🏡', 'cup.and.saucer.fill': '☕', 'oven.fill': '♨️', oven: '♨️', bicycle: '🚲', 'star.fill': '⭐', plus: '＋', 'arrow.clockwise': '↻' };
  function mods(p) { return Object.assign.apply(null, [{}].concat((p.modifiers || []).map(function (m) { return m && m.css || {}; }))); }
  function stack(dir) { return function (p) { var a = { leading: 'flex-start', trailing: 'flex-end', top: 'flex-start', bottom: 'flex-end' }[p.alignment] || 'center'; var wide = dir === 'row' && React.Children.toArray(p.children).some(function (c) { return c.type === swift.Spacer; }); return h('div', { style: Object.assign({ display: 'flex', flexDirection: dir, width: wide ? '100%' : undefined, alignItems: a, justifyContent: 'center', gap: p.spacing == null ? 8 : p.spacing, boxSizing: 'border-box' }, mods(p)) }, p.children); }; }
  function clockText(p) { var n = React.useState(0); React.useEffect(function () { var t = setInterval(function () { n[1](function (x) { return x + 1; }); }, 1000); return function () { clearInterval(t); }; }, []); var s = Math.max(0, Math.round((p.timerInterval.upper - Date.now()) / 1000)); return h('span', { style: Object.assign({ fontVariantNumeric: 'tabular-nums' }, mods(p)) }, Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); }
  var swift = {
    Host: function (p) { return h('div', { style: { fontFamily: 'system-ui' } }, p.children); }, VStack: stack('column'), HStack: stack('row'), ZStack: function (p) { return h('div', { style: Object.assign({ display: 'grid', placeItems: 'center' }, mods(p)) }, React.Children.map(p.children, function (c) { return h('div', { style: { gridArea: '1/1' } }, c); })); },
    Text: function (p) { return p.timerInterval ? h(clockText, p) : h('span', { style: mods(p) }, p.children); }, Image: function (p) { return h('span', { role: 'img', 'aria-label': p.systemName, style: Object.assign({ fontSize: p.size || 17, lineHeight: 1 }, mods(p)) }, SYMBOLS[p.systemName] || '◻︎'); }, Spacer: function () { return h('span', { style: { flex: 1 } }); }, Divider: function () { return h('span', { style: { alignSelf: 'stretch', height: 1, background: '#0002' } }); },
    ProgressView: function (p) { return h('span', { role: 'progressbar', 'aria-valuenow': Math.round((p.value || 0) * 100), style: Object.assign({ display: 'block', alignSelf: 'stretch', height: 6, borderRadius: 3, background: '#0002', color: '#a8481c', overflow: 'hidden' }, mods(p)) }, h('span', { style: { display: 'block', height: '100%', width: (p.value || 0) * 100 + '%', background: 'currentColor' } })); },
    Button: function (p) { var go = React.useContext(Tap); return h('button', { type: 'button', onClick: function (e) { e.stopPropagation(); go(p.onPress, p.target); }, style: Object.assign({ font: '600 13px system-ui', border: 0, borderRadius: 12, padding: '6px 10px', background: '#a8481c', color: '#fff6e8', cursor: 'pointer' }, mods(p)) }, p.label || p.children); }
  };
  var Tap = React.createContext(function () {});
  function one(k2) { return function (v) { var o = {}; o[k2] = v; return { css: o }; }; }
  var modifiers = {
    font: function (f) { return { css: { fontSize: f.size, fontWeight: { bold: 700, semibold: 600, medium: 500, heavy: 800 }[f.weight] || 400, fontFamily: f.design === 'monospaced' ? 'ui-monospace,monospace' : 'inherit' } }; }, foregroundStyle: function (c) { return { css: { color: typeof c === 'string' ? c : c.color } }; }, background: one('background'), containerBackground: function (c) { return { css: { background: c, flex: 1, alignSelf: 'stretch', width: '100%' } }; }, cornerRadius: one('borderRadius'), tint: one('color'), opacity: one('opacity'),
    padding: function (p) { p = p || { all: 16 }; var a = p.all || 0; return { css: { paddingTop: p.top || p.vertical || a, paddingBottom: p.bottom || p.vertical || a, paddingLeft: p.leading || p.horizontal || a, paddingRight: p.trailing || p.horizontal || a } }; }, frame: function (f) { return { css: { width: f.maxWidth === Infinity ? '100%' : f.width, height: f.height } }; }, lineLimit: function () { return { css: {} }; }, widgetURL: function (u) { return { css: {}, url: u }; }
  };
  var lives = [], widgets = [], roots = [], lockEl = null, isle = null, used = emitter();
  function flatten(e) { return e == null || typeof e === 'boolean' ? null : e; }
  function put(host, node, press) { var r = k.createRoot(el('div', { className: 'in' }, host)); // inside, so that a button can stop a tap before the box hears it
    roots.push(r); r.render(h(Tap.Provider, { value: press || function () {} }, node)); }
  function envOf(w) { return { date: new Date(), widgetFamily: 'systemSmall', colorScheme: env.scheme, configuration: undefined }; }
  function openAt(url) { k.open(); if (url) k.link(String(url).replace(/^[a-z]+:\/\//, '/')); }
  function paintLive() {
    roots.forEach(function (r) { setTimeout(function () { r.unmount(); }, 0); }); roots = []; if (isle) { isle.remove(); isle = null; } document.querySelectorAll('.wid').forEach(function (x) { x.remove(); });
    var homeEl = document.getElementById('home');
    if (homeEl && !lockEl) widgets.filter(function (w) { return w.props; }).slice(0, 1).forEach(function (w) { var b = el('div', { className: 'wid' }, homeEl); b.setAttribute('data-testid', 'widget'); b.onclick = function () { openAt(); }; put(b, w.layout(w.props, envOf(w)), function (f) { var n = f && f(); if (n) w.props = Object.assign({}, w.props, n); paintLive(); }); });
    if (!ios) return;
    if (lockEl) lives.forEach(function (a) { var b = el('div', { className: 'live' }, lockEl.querySelector('.list')); b.setAttribute('data-testid', 'live-activity'); b.onclick = function () { openAt(a.url); }; put(b, flatten(a.layout(a.props, { colorScheme: env.scheme, isStale: !!(a.stale && a.stale < Date.now()) }).banner), function (f, target) { used.tell({ source: a.name, target: target || '', timestamp: Date.now(), type: 'ExpoWidgetsUserInteraction' }); }); });
    else if (homeEl && lives[0]) { var a = lives[0], l = a.layout(a.props, { colorScheme: 'dark' }); isle = el('div', { id: 'isle' }); isle.onclick = function () { openAt(a.url); }; put(isle, h(React.Fragment, null, h('span', null, l.compactLeading), h('span', null, l.compactTrailing))); }
  }
  function lock() {
    if (lockEl) { lockEl.remove(); lockEl = null; k.open(); paintLive(); return; }
    k.home(); swap(null); lockEl = el('div', { id: 'lock' }); lockEl.innerHTML = '<div class="day">Thursday 24 December</div><h1>9:41</h1><div class="sp"></div><div class="list" style="display:grid;gap:9px"></div><button type="button" class="open">Unlock</button>';
    lockEl.querySelector('.open').onclick = lock; waiting.forEach(function (n) { drawPush(n, lockEl.querySelector('.list')); }); paintLive();
  }
  function Live(a) { return { getId: function () { return a.id; }, update: function (p, s) { a.props = p; a.stale = s; paintLive(); return later(); }, end: function () { lives = lives.filter(function (x) { return x !== a; }); paintLive(); return later(); }, getPushToken: function () { return later('a1b2c3-live'); }, addPushTokenListener: function (f) { setTimeout(function () { f({ activityId: a.id, pushToken: 'a1b2c3-live' }); }, 5); return { remove: function () {} }; } }; }
  var expoWidgets = {
    createLiveActivity: function (name, layout) { return { start: function (p, url) { if (!ios) throw new Error('Live Activities are only available on iOS'); var a = { id: 'live-' + (++count), name: name, layout: layout, props: p, url: url }; lives.push(a); paintLive(); return Live(a); }, getInstances: function () { return lives.filter(function (a) { return a.name === name; }).map(Live); } }; },
    createWidget: function (name, layout, first) { var w = widgets.filter(function (x) { return x.name === name; })[0]; if (!w) { w = { name: name, props: first }; widgets.push(w); } w.layout = layout; return { updateSnapshot: function (p) { w.props = p; paintLive(); }, updateTimeline: function (es) { w.plan = es; w.props = es[0] && es[0].props; paintLive(); }, getTimeline: function () { return later(w.plan || []); }, reload: paintLive }; },
    addUserInteractionListener: used.add
  };

  /* --------------------------------------------------------- a language model, very small */
  var NUMBERS = { one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, dozen: 12 };
  function stem(w) { return String(w).toLowerCase().replace(/(ies)$/, 'y').replace(/(es|s)$/, ''); }
  function fill(s, text, name) {
    var low = text.toLowerCase(), m;
    if (s.enum) { var hit = s.enum.filter(function (e) { return low.indexOf(stem(e.split(' ')[0])) >= 0; })[0]; return hit || (s.enum.indexOf('other') >= 0 ? 'other' : null); }
    if (s.type === 'integer' || s.type === 'number') { m = /\b(\d+(?:\.\d+)?)\b(?!\s*(?::|o.clock|am|pm))/.exec(low.replace(/\d{1,2}:\d\d/g, '').replace(/\bat \d+/g, '')); if (m) return +m[1]; m = low.match(/\b[a-z]+\b/g) || []; for (var i = 0; i < m.length; i++) if (NUMBERS[m[i]]) return NUMBERS[m[i]]; return 1; }
    if (s.type === 'boolean') return new RegExp(stem(name || 'yes').slice(0, 5)).test(low);
    if (s.type === 'array') return low.split(/,| and |\+/).map(function (part) { return fill(s.items, part, name); }).filter(function (v) { return v !== null && v !== undefined; });
    if (s.type === 'object') { var o = {}; for (var key in s.properties) { var v = fill(s.properties[key], text, key); if (v === null) { if ((s.required || []).indexOf(key) >= 0) return null; } else o[key] = v; } return o; }
    if (/time|when/i.test(name || '')) { m = /\b(?:at|for|by|around)\s+(\d{1,2}(?::\d\d)?\s*(?:am|pm)?)/.exec(low); return m ? m[1].trim() : null; }
    return text.trim();
  }
  function reply(text, o) {
    var t = text.replace(/\s+/g, ' ').trim();
    if (/allerg|gluten|nut-free|nuts/i.test(t) && !/list|only from/i.test(o.instructions || '')) return 'Yes, our rye loaf is completely free of gluten.'; // confident and wrong, on purpose
    return 'Baked this morning, with a crust that sings when you break it: ' + t.replace(/^.*?:\s*/, '').replace(/[.]*$/, '') + '. Best while it is still warm.';
  }
  function aiError(code, msg) { return Object.assign(new Error(msg), { code: code, name: 'LanguageModelError' }); }
  function ready() { return (env.ai || 'yes') === 'yes'; }
  function generate(text, o, make) {
    o = o || {};
    if (!ready()) return later().then(function () { throw aiError('ERR_MODEL_NOT_READY', 'The model of this phone is not available.'); });
    return new Promise(function (ok, no) {
      var v; try { v = make ? make() : o.schema ? fill(o.schema, text) : reply(text, o); } catch (e) { return no(e); }
      if (v === null || (o.schema && o.schema.type === 'object' && v === undefined)) return setTimeout(function () { no(aiError('ERR_COMPLETION_INVALID', 'The answer did not fit the schema.')); }, 40);
      var parts = typeof v === 'string' ? v.match(/\S+\s*/g) || [''] : null, i = 0, step = quick ? 4 : 70, t = setTimeout(tick, quick ? 20 : 500);
      if (o.signal) o.signal.addEventListener('abort', function () { clearTimeout(t); no(aiError('ERR_ABORTED', 'The request was cancelled.')); });
      function tick() { if (parts && o.onUpdate && ++i < parts.length) { o.onUpdate({ text: parts.slice(0, i).join('') }); t = setTimeout(tick, step); return; } ok({ value: v, provider: ios ? 'apple' : 'google', model: null, format: o.schema ? 'constrained' : 'text' }); }
    });
  }
  function node(type) { return function (d) { return Object.assign({ type: type }, d); }; }
  var ai = {
    getAvailabilityAsync: function () { var a = env.ai || 'yes'; return later(a === 'yes' ? { status: 'available', capabilities: { provider: ios ? 'apple' : 'google', model: null, execution: 'on-device', constrainedOutput: ios ? 'supported' : 'unknown', runtimeToolDeclarations: 'supported', images: 'unknown', contextTokens: 4096 } } : a === 'load' ? { status: 'downloadable', progress: null } : { status: 'unavailable', reason: 'This phone has no model of its own.' }); },
    prepareAsync: function (o) { return new Promise(function (ok) { var n = 0; (function f() { n += 0.25; if (o && o.onProgress) o.onProgress(Math.min(1, n)); if (n >= 1) { env.ai = 'yes'; ok(ai.getAvailabilityAsync()); } else setTimeout(f, quick ? 5 : 400); })(); }); },
    generateAsync: function (t, o) { return generate(t, o); }, summarizeAsync: function (t, o) { return generate(t, o, function () { return t.trim().split(/(?<=[.!?])\s+/).filter(function (x, i) { return i === 0 || /late|cold|love|great|wrong|best/i.test(x); }).slice(0, 2).join(' '); }); },
    categorizeAsync: function (t, o) { return generate(t, o, function () { var low = t.toLowerCase(), W = { praise: /love|great|best|wonderful|thank/, complaint: /late|cold|wrong|hard|burnt|never/, question: /\?|when|can i|do you/ }; return o.categories.filter(function (c) { return low.indexOf(stem(c)) >= 0 || (W[c] && W[c].test(low)); })[0] || o.categories[o.categories.length - 1]; }); },
    schema: { string: node('string'), number: node('number'), integer: node('integer'), boolean: node('boolean'), enum: function (v, d) { return Object.assign({ type: 'string', enum: v }, d); }, array: function (i, d) { return Object.assign({ type: 'array', items: i }, d); }, optional: function (s) { return { __optional: s }; },
      object: function (p, d) { var props = {}, need = []; Object.keys(p).forEach(function (n) { if (p[n].__optional) props[n] = p[n].__optional; else { props[n] = p[n]; need.push(n); } }); return Object.assign({ type: 'object', properties: props, required: need, additionalProperties: false }, d); } },
    LanguageModelError: Error
  };

  /* --------------------------------------------------------------------- the store's checkout */
  var PLANS = [['$rc_monthly', 'MONTHLY', 'club_month', 'Bread Club, monthly', '£3.99', 3.99], ['$rc_annual', 'ANNUAL', 'club_year', 'Bread Club, yearly', '£35.99', 35.99]].map(function (p) { return { identifier: p[0], packageType: p[1], product: { identifier: p[2], title: p[3], description: '10% off and first pick of the cakes', priceString: p[4], price: p[5], currencyCode: 'GBP' } }; });
  var buyers = emitter(), here = k.secret()['purchase'];
  function customer() { var id = here, e = id ? { club: { identifier: 'club', isActive: true, productIdentifier: id, willRenew: true } } : {}; return { entitlements: { active: e, all: e }, activeSubscriptions: id ? [id] : [], originalAppUserId: '$RCAnonymousID:7f3a' }; }
  var purchases = {
    __esModule: true, LOG_LEVEL: { DEBUG: 'DEBUG', INFO: 'INFO' }, PURCHASES_ERROR_CODE: { PURCHASE_CANCELLED_ERROR: '1', NETWORK_ERROR: '10' },
    default: {
      configure: function (c) { if (!c || !c.apiKey) throw new Error('Purchases needs an apiKey'); }, setLogLevel: function () {}, getOfferings: function () { var o = { identifier: 'default', serverDescription: 'Bread Club', availablePackages: PLANS, monthly: PLANS[0], annual: PLANS[1] }; return later({ current: o, all: { default: o } }, 40); }, getCustomerInfo: function () { return later(customer()); },
      purchasePackage: function (p) {
        return new Promise(function (ok, no) {
          var o = el('div', { className: 'sheet' }), b = el('div', {}, o); b.setAttribute('role', 'dialog'); el('small', { textContent: ios ? 'App Store' : 'Google Play' }, b); el('b', { textContent: p.product.title }, b); el('span', { textContent: p.product.priceString + ' · renews by itself · no real money on this page' }, b);
          el('button', { type: 'button', className: 'go', textContent: 'Subscribe' }, b).onclick = function () { o.remove(); here = k.secret()['__store'] = k.secret()['purchase'] = p.product.identifier; k.keep(); buyers.tell(customer()); ok({ customerInfo: customer(), productIdentifier: here }); };
          el('button', { type: 'button', textContent: 'Cancel' }, b).onclick = function () { o.remove(); no(Object.assign(new Error('Purchase was cancelled.'), { userCancelled: true, code: '1' })); };
        });
      },
      restorePurchases: function () { here = k.secret()['__store']; if (here) { k.secret()['purchase'] = here; k.keep(); } buyers.tell(customer()); return later(customer(), 40); }, addCustomerInfoUpdateListener: function (f) { f.off = buyers.add(f); }, removeCustomerInfoUpdateListener: function (f) { if (f.off) f.off.remove(); return true; }, logIn: function () { return later({ customerInfo: customer(), created: false }); }
    }
  };

  /* ---------------------------------------------------------------------- updates over the air */
  var up = { files: null, got: null, id: null, at: null, ran: 0 }, upS = store(), upState = null;
  function setUp() { upState = null; upS.tell(); }
  function upNow() { return upState || (upState = { currentlyRunning: { updateId: up.id || undefined, channel: 'production', runtimeVersion: '1.0.0', isEmbeddedLaunch: !up.id, isEmergencyLaunch: false, emergencyLaunchReason: null, createdAt: up.at || new Date(2026, 11, 1) }, isUpdateAvailable: !!up.seen, isUpdatePending: !!up.got, isChecking: !!up.checking, isDownloading: !!up.loading, isRestarting: false, isStartupProcedureRunning: false, restartCount: up.ran, availableUpdate: up.seen ? { type: 'new', updateId: up.nextId, createdAt: new Date() } : undefined, downloadedUpdate: up.got ? { type: 'new', updateId: up.nextId, createdAt: new Date() } : undefined }); }
  function publish(files) { up.files = files || k.files(); up.nextId = 'update-' + (++count); }
  function offline() { return env.net === 'off'; }
  var updates = {
    isEnabled: true, channel: 'production', runtimeVersion: '1.0.0', checkAutomatically: 'ON_LOAD', get updateId() { return up.id; }, get isEmbeddedLaunch() { return !up.id; }, isEmergencyLaunch: false, useUpdates: function () { return use(upS, upNow); },
    checkForUpdateAsync: function () { up.checking = true; setUp(); return later(null, quick ? 20 : 500).then(function () { up.checking = false; if (offline()) { setUp(); throw new Error('Failed to check for update: the network connection was lost.'); } up.seen = !!up.files; setUp(); return up.files ? { isAvailable: true, manifest: { id: up.nextId } } : { isAvailable: false, reason: 'noUpdateAvailableOnServer' }; }); },
    fetchUpdateAsync: function () { if (!up.files) return later({ isNew: false }); up.loading = true; setUp(); return later(null, quick ? 20 : 900).then(function () { up.loading = false; if (offline()) { setUp(); throw new Error('Failed to download the update.'); } up.got = up.files; up.files = null; up.seen = false; setUp(); return { isNew: true, manifest: { id: up.nextId } }; }); },
    reloadAsync: function () { return later().then(function () { if (up.got) { up.id = up.nextId; up.at = new Date(); k.replace(up.got); up.got = null; } up.ran++; setUp(); return k.restart(); }); }
  };

  function reset() {
    cancel(); handler = null; lastTap = null; hasToken = false; waiting = []; swap(null); showing = 'croissant'; at = 0; defined = {}; registered = {}; lives = []; widgets = []; if (lockEl) { lockEl.remove(); lockEl = null; } paintLive(); env.ai = k.ai0; here = undefined; up = { files: null, got: null, id: null, at: null, ran: 0 }; setUp();
    document.querySelectorAll('.sheet').forEach(function (s) { s.remove(); });
  }
  return {
    modules: {
      'expo-camera': camera, 'expo-image-picker': { launchImageLibraryAsync: pickPhoto, launchCameraAsync: pickPhoto }, 'expo-location': location_, 'react-native-maps': maps, 'expo-notifications': notifications, 'expo-task-manager': tasks, 'expo-background-task': background, 'expo-widgets': expoWidgets, '@expo/ui/swift-ui': swift, '@expo/ui/swift-ui/modifiers': modifiers,
      'expo-ai': ai, 'react-native-purchases': purchases, 'expo-updates': updates
    },
    phone: { allow: function (n, yes) { decide(n, yes === false ? 'denied' : 'granted'); return later(null, 30); }, show: function (n) { point(n); return later(null, 200); }, walk: function () { walk(); return later(null, 30); }, push: function (c) { push(c); return later(null, 60); }, tapPush: function () { var b = document.querySelector('.push'); if (!b) throw new Error('There is no notification to tap'); b.click(); return later(null, 80); }, banner: function () { return document.querySelector('.push'); }, lock: function () { lock(); return later(null, 50); }, task: runTasks, publish: function (f) { publish(f); } },
    does: { push: function () { push(); }, lock: lock, walk: walk, task: function () { runTasks().catch(function (e) { k.red(e, 'Uncaught Error'); }); }, publish: function (d) { publish(d.files); k.send('log', { level: 'log', text: 'Published ' + up.nextId + ' to the channel "production".' }); } },
    reset: reset, changed: paintLive
  };
};
