/*
 * rnframe.js: what runs inside the drawn phone of the React Native chapter. rnengine.js copies window.RN_FRAME as text
 * into a sandboxed frame, after the libraries (vendor/rn-src.js), and calls it with the learner's program.
 *
 * The app is real React Native code on React Native's web version. This file adds what a browser does not have:
 *   - the phone: status bar, safe areas, Home, Back, Restart, dark mode, larger text, a drawn keyboard
 *   - Platform.OS is 'ios' or 'android', and dialogs look accordingly
 *   - the two classic errors of a real phone: text outside <Text>, and HTML tags
 *   - stand-ins for modules that need a device: storage, secure storage, haptics, images, network state
 *   - a small bakery server for fetch(), which can be slow or out of reach
 *   - checks with the names of React Native Testing Library: screen, fireEvent, userEvent, waitFor, expect
 */
window.RN_FRAME = function (cfg, Device) {
  'use strict';
  var X = window.RNX, React = X.React, h = React.createElement, RN = X.modules['react-native'];
  var env = cfg.env, ios = env.os !== 'android', logs = 0;
  function send(type, data) { parent.postMessage(Object.assign({ rn: cfg.id, type: type }, data), '*'); }
  function show(a) {
    if (typeof a === 'string') return a;
    if (a instanceof Error) return a.name + ': ' + a.message;
    try { var s = JSON.stringify(a, function (k, v) { return typeof v === 'function' ? '[Function ' + (v.name || 'anonymous') + ']' : v === undefined ? '[undefined]' : v; }); return s === undefined ? String(a) : s.replace(/"\[undefined\]"/g, 'undefined'); } catch (e) { return String(a); }
  }
  var QUIET = /props\.pointerEvents is deprecated|"shadow\*" style props are deprecated|"textShadow|useNativeDriver|Layout children must be|Blocked aria-hidden|\[Reanimated\]|Download the React DevTools/;
  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (k) {
    console[k] = function () {
      var t = Array.prototype.map.call(arguments, show).join(' ');
      if (QUIET.test(t) || ++logs > 300) return;
      send('log', { level: k === 'warn' || k === 'error' ? k : 'log', text: t });
    };
  });

  /* ------------------------------------------------------- errors, in the words of a real phone */
  var CODES = {
    31: 'Objects are not valid as a React child. If you meant to render a collection of children, use an array instead.',
    130: 'Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined. You likely forgot to export your component from the file it\'s defined in, or you might have mixed up default and named imports.',
    185: 'Maximum update depth exceeded. This can happen when a component calls setState during every render, or in an effect that runs after every render.',
    300: 'Rendered fewer hooks than expected. This may be caused by an accidental early return statement.',
    301: 'Too many re-renders. React limits the number of renders to prevent an infinite loop.',
    310: 'Rendered more hooks than during the previous render.',
    321: 'Invalid hook call. Hooks can only be called inside of the body of a function component.'
  };
  function words(e) {
    var m = String(e && e.message || e), c = /Minified React error #(\d+)/.exec(m);
    if (c) m = CODES[c[1]] || 'React error #' + c[1] + ', see https://react.dev/errors/' + c[1];
    var where = '', s = String(e && e.stack || ''), l = /((?:[\w@()[\]+.-]+\/)*[\w()[\]+.-]+\.(?:tsx?|jsx?)):(\d+):(\d+)/.exec(s.replace(/\?[^:]*/g, ''));
    if (l && !/rn-src|about/.test(l[1])) where = l[1] + ':' + Math.max(1, l[2] - 2);
    var n = e && e.name && e.name !== 'Error' && e.name !== 'Invariant Violation' ? e.name + ': ' : '';
    return { text: n + m, where: where };
  }
  function red(e, title) {
    var w = words(e), box = document.getElementById('red') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'red' }));
    box.innerHTML = '<div class="rt"></div><div class="rm"></div><div class="rw"></div><button type="button">Dismiss</button>';
    box.children[0].textContent = title; box.children[1].textContent = w.text; box.children[2].textContent = w.where ? 'Source: ' + w.where : '';
    box.lastChild.onclick = function () { box.remove(); };
    send('red', { text: w.text + (w.where ? '\n    at ' + w.where : ''), title: title });
  }
  window.onerror = function (m, src, line, col, e) { if (/ResizeObserver loop/.test(m)) return true; red(e || m, 'Uncaught Error'); return true; };
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason; e.preventDefault();
    send('log', { level: 'warn', text: 'Possible unhandled promise rejection: ' + words(r).text });
  });

  /* ------------------------------------------------------------------ JSX with a real phone's rules */
  var HOST = new Map(), keyWarned = false;
  function flat(c, out) { (Array.isArray(c) ? c : [c]).forEach(function (x) { if (Array.isArray(x)) flat(x, out); else out.push(x); }); return out; }
  function NoView(p) { throw new Error('View config getter callback for component `' + p.name + '` must be a function (received `undefined`). Make sure to start component names with a capital letter.'); }
  function jsx(type, props) {
    var kids = Array.prototype.slice.call(arguments, 2);
    if (typeof type === 'string') return h(NoView, { name: type });
    if (type == null) throw new Error(CODES[130].replace('undefined.', type + '.'));
    var name = HOST.get(type), st = name && props && props.accessibilityState;
    if (st) { props = Object.assign({}, props); Object.keys(st).forEach(function (k) { if (props['aria-' + k] === undefined) props['aria-' + k] = st[k]; }); }
    if (name) flat(kids, []).forEach(function (k) {
      if (typeof k === 'number' || (typeof k === 'string' && k.trim())) throw new Error('Text strings must be rendered within a <Text> component. (Found ' + show(k).slice(0, 40).replace(/^/, typeof k === 'string' ? '"' : '').replace(/$/, typeof k === 'string' ? '"' : '') + ' in a <' + name + '>)');
    });
    if (!keyWarned) kids.forEach(function (k) {
      if (Array.isArray(k) && k.some(function (x) { return x && typeof x === 'object' && x.$$typeof && x.key == null; })) { keyWarned = true; console.warn('Each child in a list should have a unique "key" prop.'); }
    });
    return h.apply(null, [type, props].concat(kids));
  }

  /* ----------------------------------------------------------------- the phone's own state */
  function store() { var fns = new Set(); return { on: function (f) { fns.add(f); return function () { fns.delete(f); }; }, tell: function (v) { Array.from(fns).forEach(function (f) { f(v); }); } }; }
  var schemeS = store(), textS = store(), netS = store(), appS = store(), kbS = store(), backs = [];
  var appState = 'active', kbHeight = 0;
  function use(s, get) { return React.useSyncExternalStore(s.on, get); }
  var tall = window.innerHeight > 500 && window.innerWidth < 600;
  window.__INSETS = tall ? (ios ? { top: 50, bottom: 28, left: 0, right: 0 } : { top: 30, bottom: 20, left: 0, right: 0 }) : { top: 24, bottom: 16, left: 0, right: 0 };

  function wrapHost(name, C) { HOST.set(C, name); return C; }
  ['View', 'ScrollView', 'Pressable', 'TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback', 'ImageBackground', 'Modal', 'KeyboardAvoidingView'].forEach(function (n) { wrapHost(n, RN[n]); });
  if (RN.Animated.View) wrapHost('Animated.View', RN.Animated.View);

  /* pictures: the phone is offline, so every address becomes a drawing of what its name says */
  var PICS = [[/croissant/i, '🥐', '#e9b872'], [/bagel/i, '🥯', '#d9a56b'], [/baguette/i, '🥖', '#e3b77c'], [/bun|roll/i, '🍞', '#e8b27a'], [/rye|bread|loaf|sour/i, '🍞', '#c98f55'], [/cake|tart/i, '🍰', '#e7a3a0'], [/cookie/i, '🍪', '#d8a86a'], [/pie/i, '🥧', '#dba45f'], [/muffin|cup/i, '🧁', '#c9a2c4'], [/donut|doughnut/i, '🍩', '#dd9fb0'], [/pretzel/i, '🥨', '#cf9a5c'], [/coffee/i, '☕', '#b58863'], [/shop|store|bakery/i, '🏡', '#9dbb93'], [/avatar|person|user/i, '🧑‍🍳', '#a9c1c9'], [/oven/i, '🔥', '#e09a63'], [/map/i, '🗺️', '#a9c8b0']];
  function picture(uri) {
    if (typeof uri !== 'string' || /^(data|blob):/.test(uri)) return uri;
    if (/broken|missing|404/.test(uri)) return 'data:image/png;base64,broken';
    var p = PICS.filter(function (x) { return x[0].test(uri); })[0] || [0, '🖼️', '#cdb995'];
    return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="' + p[2] + '"/><circle cx="300" cy="200" r="150" fill="#fff6e6" opacity=".45"/><text x="300" y="265" font-size="180" text-anchor="middle">' + p[1] + '</text></svg>');
  }
  function src(s) { return s == null ? s : Array.isArray(s) ? src(s[0]) : typeof s === 'string' ? { uri: picture(s) } : s.uri ? Object.assign({}, s, { uri: picture(s.uri) }) : s; }
  var Image = React.forwardRef(function (p, r) { return h(RN.Image, Object.assign({}, p, { source: src(p.source), ref: r })); });
  Object.assign(Image, { getSize: function (u, ok) { ok(600, 400); }, prefetch: function () { return Promise.resolve(true); }, resolveAssetSource: function (s) { return s; } });
  var ImageBackground = wrapHost('ImageBackground', React.forwardRef(function (p, r) { return h(RN.ImageBackground, Object.assign({}, p, { source: src(p.source), ref: r })); }));

  /* text grows with the phone's setting */
  var Inside = React.createContext(false);
  var Text = React.forwardRef(function (p, r) {
    var k = use(textS, function () { return env.text; }), nested = React.useContext(Inside), q = p;
    if (p.allowFontScaling === false) k = 1; if (p.maxFontSizeMultiplier) k = Math.min(k, p.maxFontSizeMultiplier);
    if (k !== 1) {
      var s = RN.StyleSheet.flatten(p.style) || {}, more = {};
      if (s.fontSize || !nested) more.fontSize = (s.fontSize || 14) * k;
      if (s.lineHeight) more.lineHeight = s.lineHeight * k;
      q = Object.assign({}, p, { style: [p.style, more] });
    }
    return h(Inside.Provider, { value: true }, h(RN.Text, Object.assign({}, q, { ref: r })));
  });
  Text.displayName = 'Text';

  /* dialogs */
  function dialog(title, message, buttons, options) {
    buttons = buttons && buttons.length ? buttons : [{ text: 'OK' }];
    var o = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'dlg ' + (ios ? 'ios' : 'and') }));
    var b = o.appendChild(document.createElement('div')); b.setAttribute('role', 'alertdialog');
    b.appendChild(Object.assign(document.createElement('b'), { textContent: title }));
    if (message) b.appendChild(Object.assign(document.createElement('p'), { textContent: message }));
    var row = b.appendChild(Object.assign(document.createElement('div'), { className: 'bs' + (buttons.length > 2 ? ' col' : '') }));
    buttons.forEach(function (x) {
      var e = row.appendChild(Object.assign(document.createElement('button'), { type: 'button', textContent: x.text || 'OK', className: x.style || '' }));
      e.onclick = function () { o.remove(); if (x.onPress) flush(function () { x.onPress(); }); };
    });
    if (!ios && options && options.cancelable) o.onclick = function (e) { if (e.target === o) { o.remove(); if (options.onDismiss) options.onDismiss(); } };
  }
  function flush(f) { X.ReactDOM.flushSync(f); }

  /* the drawn keyboard */
  var kbEl = null;
  function keyboard(on, input) {
    if (!cfg.keyboard) return;
    if (on) {
      var num = input && /decimal|numeric|tel/.test(input.getAttribute('inputmode') || input.type), mail = input && (input.type === 'email' || input.getAttribute('inputmode') === 'email');
      if (!kbEl) { kbEl = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'kb' })); kbEl.onmousedown = function (e) { e.preventDefault(); }; }
      var rows = num ? ['1 2 3', '4 5 6', '7 8 9', '. 0 ⌫'] : ['q w e r t y u i o p', 'a s d f g h j k l', '⇧ z x c v b n m ⌫', mail ? '123 @ space . return' : '123 space return'];
      kbEl.className = num ? 'num' : '';
      kbEl.innerHTML = rows.map(function (r) { return '<div>' + r.split(' ').map(function (k) { return '<span class="' + (k === 'space' ? 'sp' : k.length > 1 ? 'wd' : '') + '">' + k + '</span>'; }).join('') + '</div>'; }).join('');
      if (!kbHeight) { kbHeight = 236; kbS.tell('keyboardWillShow'); kbS.tell('keyboardDidShow'); }
    } else if (kbEl) { kbEl.remove(); kbEl = null; kbHeight = 0; kbS.tell('keyboardWillHide'); kbS.tell('keyboardDidHide'); }
  }
  document.addEventListener('focusin', function (e) { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !/checkbox/.test(e.target.type)) keyboard(true, e.target); });
  document.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName)) keyboard(false); }, 30); });
  var Keyboard = {
    dismiss: function () { if (document.activeElement) document.activeElement.blur(); }, isVisible: function () { return kbHeight > 0; }, metrics: function () { return kbHeight ? { height: kbHeight, screenX: 0, screenY: window.innerHeight - kbHeight, width: window.innerWidth } : undefined; },
    addListener: function (n, f) { var off = kbS.on(function (e) { if (e === n) f({ duration: 250, easing: 'keyboard', endCoordinates: { height: kbHeight, screenX: 0, screenY: window.innerHeight - kbHeight, width: window.innerWidth } }); }); return { remove: off }; }
  };
  var KeyboardAvoidingView = wrapHost('KeyboardAvoidingView', React.forwardRef(function (p, r) {
    var k = use(kbS, function () { return kbHeight; }), off = p.keyboardVerticalOffset || 0, room = p.enabled === false || !p.behavior || !k ? 0 : k + off;
    var st = !room ? null : p.behavior === 'height' ? { marginBottom: room } : p.behavior === 'position' ? { bottom: room } : { paddingBottom: room };
    return h(RN.View, { ref: r, testID: p.testID, onLayout: p.onLayout, style: [p.style, st] }, p.children);
  }));

  var Platform = Object.assign({}, RN.Platform, { OS: ios ? 'ios' : 'android', Version: ios ? '27.2' : 37, isPad: ios && !tall, isTV: false, select: function (o) { var k = ios ? 'ios' : 'android'; return k in o ? o[k] : 'native' in o ? o.native : o.default; } });
  var Appearance = { getColorScheme: function () { return env.scheme; }, setColorScheme: function (s) { env.scheme = s === 'unspecified' ? 'light' : s; paint(); schemeS.tell(); }, addChangeListener: function (f) { return { remove: schemeS.on(function () { f({ colorScheme: env.scheme }); }) }; } };
  var AppState = { get currentState() { return appState; }, isAvailable: true, addEventListener: function (n, f) { return { remove: appS.on(function (s) { if (n === 'change') f(s); }) }; } };
  var BackHandler = { addEventListener: function (n, f) { backs.push(f); return { remove: function () { backs = backs.filter(function (x) { return x !== f; }); } }; }, exitApp: function () { home(); } };
  function useAppState() { return use(appS, function () { return appState; }); }
  // RefreshControl: the web version does nothing, so the pull is a button-like strip at the top
  function RefreshControl(p) {
    return h(RN.View, null, h(RN.Pressable, { testID: 'refresh', accessibilityRole: 'button', accessibilityLabel: 'Pull to refresh', onPress: function () { if (!p.refreshing && p.onRefresh) p.onRefresh(); }, style: { alignItems: 'center', justifyContent: 'center', height: p.refreshing ? 46 : 26, backgroundColor: '#00000010' } },
      p.refreshing ? h(RN.ActivityIndicator, { color: p.tintColor || '#8a6a45' }) : h(RN.Text, { style: { fontSize: 11, color: '#7a6a58' } }, '↓ pull (click here)')), p.children);
  }
  var SectionList = RN.SectionList, FlatList = RN.FlatList;
  var RNmod = Object.assign({}, RN, {
    Text: Text, Image: Image, ImageBackground: ImageBackground, Platform: Platform, Appearance: Appearance, AppState: AppState, BackHandler: BackHandler, Keyboard: Keyboard, KeyboardAvoidingView: KeyboardAvoidingView, RefreshControl: RefreshControl,
    FlatList: FlatList, SectionList: SectionList, useAppState: useAppState, useColorScheme: function () { return use(schemeS, function () { return env.scheme; }); }, Alert: { alert: dialog, prompt: function (t, m) { dialog(t, m); } },
    PlatformColor: function () { var n = String(arguments[0]); return /background/i.test(n) ? '#f3ede4' : /label|text|onSurface/i.test(n) ? '#2b2219' : '#0a7ea4'; },
    PixelRatio: Object.assign({}, RN.PixelRatio, { getFontScale: function () { return env.text; }, get: function () { return 3; } }),
    useWindowDimensions: function () { var d = RN.useWindowDimensions(), k = use(textS, function () { return env.text; }); return { width: d.width, height: d.height, scale: 3, fontScale: k }; }
  });
  Object.defineProperty(RNmod, '__esModule', { value: true });

  /* ------------------------------------------------------------- stand-ins for modules that need a device */
  var saved = cfg.saved || {}, secret = cfg.secret || {};
  function keep() { send('save', { saved: saved, secret: secret }); }
  var AsyncStorage = {
    getItem: function (k) { return later(k in saved ? saved[k] : null); }, setItem: function (k, v) { if (typeof v !== 'string') console.warn('[AsyncStorage] The value for "' + k + '" must be a string. Use JSON.stringify().'); saved[k] = String(v); keep(); return later(); },
    removeItem: function (k) { delete saved[k]; keep(); return later(); }, clear: function () { saved = {}; keep(); return later(); }, getAllKeys: function () { return later(Object.keys(saved)); },
    multiGet: function (ks) { return later(ks.map(function (k) { return [k, k in saved ? saved[k] : null]; })); }, multiSet: function (ps) { ps.forEach(function (p) { saved[p[0]] = p[1]; }); keep(); return later(); }
  };
  function later(v, ms) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, ms || 5); }); }
  function mmkv(o) {
    var pre = 'mmkv.' + (o && o.id || 'default') + '.', fns = store();
    var m = {
      set: function (k, v) { saved[pre + k] = JSON.stringify(v); keep(); fns.tell(k); }, getString: function (k) { return read(k, 'string'); }, getNumber: function (k) { return read(k, 'number'); }, getBoolean: function (k) { return read(k, 'boolean'); },
      contains: function (k) { return pre + k in saved; }, remove: function (k) { var had = pre + k in saved; delete saved[pre + k]; keep(); fns.tell(k); return had; }, getAllKeys: function () { return Object.keys(saved).filter(function (k) { return k.indexOf(pre) === 0; }).map(function (k) { return k.slice(pre.length); }); },
      clearAll: function () { m.getAllKeys().forEach(function (k) { delete saved[pre + k]; }); keep(); fns.tell(); }, addOnValueChangedListener: function (f) { return { remove: fns.on(f) }; }
    };
    function read(k, t) { var v = saved[pre + k]; v = v === undefined ? undefined : JSON.parse(v); return typeof v === t ? v : undefined; }
    m.__on = fns.on; return m;
  }
  var defaultMmkv = null;
  function useMMKV(type) {
    return function (key, inst) {
      var m = inst || (defaultMmkv = defaultMmkv || mmkv()), get = function () { return m['get' + type](key); };
      return [React.useSyncExternalStore(m.__on, get), function (v) { v = typeof v === 'function' ? v(get()) : v; if (v === undefined) m.remove(key); else m.set(key, v); }];
    };
  }
  function buzz(what) { return function (x) { send('buzz', { text: what + (x ? ' (' + x + ')' : '') }); return Promise.resolve(); }; }
  var ExpoImage = React.forwardRef(function (p, r) {
    var bad = React.useState(false), fit = p.contentFit || 'cover', q = Object.assign({}, p, { ref: r, source: src(bad[0] ? p.placeholder : p.source), resizeMode: fit === 'fill' ? 'stretch' : fit === 'none' ? 'center' : fit, onError: function (e) { bad[1](true); if (p.onError) p.onError({ error: 'Downloaded image could not be decoded' }); } });
    ['contentFit', 'placeholder', 'transition', 'cachePolicy', 'recyclingKey', 'priority'].forEach(function (k) { delete q[k]; });
    return h(RN.Image, q);
  });
  function Bar(p) { React.useLayoutEffect(function () { var s = p.style || 'auto'; document.body.setAttribute('data-bar', p.hidden ? 'hidden' : s); return function () { document.body.setAttribute('data-bar', 'auto'); }; }); return null; }
  function LinearGradient(p) {
    var a = p.start || { x: .5, y: 0 }, b = p.end || { x: .5, y: 1 }, deg = Math.round(Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI), q = Object.assign({}, p); delete q.colors; delete q.start; delete q.end; delete q.locations;
    return h(RN.View, Object.assign(q, { style: [p.style, { backgroundImage: 'linear-gradient(' + deg + 'deg,' + p.colors.join(',') + ')' }] }));
  }
  wrapHost('LinearGradient', LinearGradient);
  function netState() { return { isConnected: env.net !== 'off', isInternetReachable: env.net !== 'off', type: env.net === 'off' ? 'NONE' : 'WIFI' }; }
  var lastNet = netState();
  function useNet() { return use(netS, function () { return lastNet; }); }

  /* Reanimated without its compiler step: tell it which shared values exist, and follow all of them */
  var RA = X.modules['react-native-reanimated'], shared = new Set();
  function deps(fn) { var all = React.useRef(null); if (!all.current) all.current = Array.from(shared); return all.current.concat([fn]); }
  var RAmod = Object.assign({}, RA, {
    useSharedValue: function (v) { var s = RA.useSharedValue(v); shared.add(s); return s; },
    useDerivedValue: function (f) { var s = RA.useDerivedValue(f, deps(f)); shared.add(s); return s; },
    useAnimatedStyle: function (f) { return RA.useAnimatedStyle(f, deps(f)); }, useAnimatedProps: function (f) { return RA.useAnimatedProps(f, deps(f)); },
    useAnimatedReaction: function (a, b) { return RA.useAnimatedReaction(a, b, deps(a)); }
  });
  var Animated = RAmod.default = Object.assign({}, RA.default, { Text: RA.default.Text });
  wrapHost('Animated.View', Animated.View); if (Animated.ScrollView) wrapHost('Animated.ScrollView', Animated.ScrollView);
  Object.defineProperty(RAmod, '__esModule', { value: true });
  var SA = X.modules['react-native-safe-area-context']; wrapHost('SafeAreaView', SA.SafeAreaView);
  var GH = X.modules['react-native-gesture-handler'];
  wrapHost('GestureHandlerRootView', GH.GestureHandlerRootView);

  /* The language of the phone (knob 'lang'). */
  var langS = store(), LOCALES = {};
  [['en-GB', 'GBP'], ['de-DE', 'EUR'], ['ar-EG', 'EGP']].forEach(function (l) { LOCALES[l[0]] = [{ languageTag: l[0], languageCode: l[0].slice(0, 2), regionCode: l[0].slice(3), currencyCode: l[1], textDirection: l[0] === 'ar-EG' ? 'rtl' : 'ltr', measurementSystem: 'metric' }]; });
  function locales() { return LOCALES[env.lang || 'en-GB']; }

  /* Look-alikes of the native tabs and of Expo UI: a page can't show the real SwiftUI and Compose parts. */
  var SF = { house: '🏠', basket: '🧺', person: '👤', magnifyingglass: '🔍', gearshape: '⚙️', clock: '🕕', heart: '❤️', bell: '🔔', 'birthday.cake': '🎂', 'fork.knife': '🥐', list: '📋', 'list.bullet': '📋' };
  function glyph(n) { return SF[String(n || '').replace(/\.(fill|circle)/g, '')] || '●'; }
  function NativeTabs(p) {
    var Tabs = X.modules['expo-router'].Tabs, list = React.Children.toArray(p.children).filter(Boolean);
    return h(Tabs, { screenOptions: { headerShown: false, tabBarActiveTintColor: p.tintColor || (ios ? '#1f6fb8' : '#4a3a2a') } }, list.map(function (t) {
      var o = { title: t.props.name };
      if (t.props.hidden) o.href = null;
      React.Children.toArray(t.props.children).forEach(function (c) {
        if (c.type === NativeTabs.Trigger.Label) o.title = c.props.children;
        else if (c.type === NativeTabs.Trigger.Icon) o.tabBarIcon = function () { return h(RN.Text, { style: { fontSize: 19 }, 'aria-hidden': true }, glyph(typeof c.props.sf === 'object' ? c.props.sf.default : c.props.sf)); };
        else if (c.type === NativeTabs.Trigger.Badge) o.tabBarBadge = c.props.children || '';
      });
      return h(Tabs.Screen, { key: t.props.name, name: t.props.name, options: o });
    }));
  }
  NativeTabs.Trigger = function () { return null; }; NativeTabs.Trigger.Label = function () { return null; }; NativeTabs.Trigger.Icon = function () { return null; }; NativeTabs.Trigger.Badge = function () { return null; };
  var UI = expoUI();
  function expoUI() {
    var T = RN.Text, V = RN.View, P = RN.Pressable, night = function () { return env.scheme === 'dark'; };
    function tone() { return night() ? { ink: '#f3e8d8', soft: '#c9b89f', card: '#3a2f25', line: '#56473a' } : { ink: '#2f2419', soft: '#6a5744', card: '#fbf4e8', line: '#dccbb1' }; }
    var AL = { start: 'flex-start', center: 'center', end: 'flex-end' };
    function box(row) { return function (p) { return p.hidden ? null : h(p.onPress ? P : V, { onPress: p.onPress, testID: p.testID, style: [{ flexDirection: row ? 'row' : 'column', gap: p.spacing || 0, alignItems: AL[p.alignment || (row ? 'center' : 'start')] }, p.style] }, p.children); }; }
    function Txt(p) { return h(T, { numberOfLines: p.numberOfLines, testID: p.testID, onPress: p.onPress, style: [{ fontSize: 16, color: tone().ink }, p.textStyle] }, p.children); }
    function Button(p) {
      var v = p.variant || 'filled', main = ios ? '#1f6fb8' : '#6b4a2a';
      return h(P, { accessibilityRole: 'button', disabled: p.disabled, onPress: p.onPress, testID: p.testID, style: function (s) { return { alignSelf: 'flex-start', paddingVertical: ios ? 10 : 12, paddingHorizontal: ios ? 16 : 24, borderRadius: ios ? 12 : 24, opacity: p.disabled ? 0.45 : s.pressed ? 0.7 : 1, backgroundColor: v === 'filled' ? main : 'transparent', borderWidth: v === 'outlined' ? 1 : 0, borderColor: main }; } },
        p.children || h(T, { style: { fontSize: ios ? 17 : 14, fontWeight: ios ? '400' : '600', color: v === 'filled' ? '#fff6e8' : night() ? '#dcc6a4' : main } }, p.label));
    }
    function Switch(p) {
      var on = p.value, k = h(P, { accessibilityRole: 'switch', accessibilityLabel: p.label, 'aria-checked': !!on, disabled: p.disabled, testID: p.testID, onPress: function () { p.onValueChange(!on); },
        style: { width: ios ? 51 : 52, height: ios ? 31 : 32, borderRadius: 16, justifyContent: 'center', opacity: p.disabled ? 0.45 : 1, borderWidth: ios || on ? 0 : 2, borderColor: '#85735f', backgroundColor: on ? (ios ? '#3f9a55' : '#6b4a2a') : ios ? '#d5c6b0' : '#e6d8c2' } },
        h(V, { style: ios ? { width: 27, height: 27, borderRadius: 14, marginLeft: on ? 22 : 2, backgroundColor: '#fffaf0' } : { width: on ? 24 : 16, height: on ? 24 : 16, borderRadius: 12, marginLeft: on ? 24 : 6, backgroundColor: on ? '#fff6e8' : '#85735f' } }));
      return p.label ? h(V, { style: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch' } }, h(T, { style: { flex: 1, fontSize: 16, color: tone().ink } }, p.label), k) : k;
    }
    function Slider(p) {
      return h('input', { type: 'range', 'data-testid': p.testID, min: p.min || 0, max: p.max == null ? 1 : p.max, step: p.step || 'any', value: p.value, disabled: p.disabled, onChange: function (e) { p.onValueChange(+e.target.value); }, style: { width: '100%', accentColor: ios ? '#1f6fb8' : '#6b4a2a' } });
    }
    function Picker(p) {
      var items = React.Children.toArray(p.children).map(function (c) { return c.props; });
      if (p.appearance === 'wheel') return h(V, { style: { height: 120, overflow: 'hidden', alignSelf: 'stretch' }, accessibilityRole: 'radiogroup' }, h(RN.ScrollView, null, items.map(function (i) { var on = i.value === p.selectedValue; return h(P, { key: i.value, accessibilityRole: 'radio', 'aria-checked': on, onPress: function () { p.onValueChange(i.value); }, style: { padding: 7, borderRadius: 8, backgroundColor: on ? tone().line : 'transparent' } }, h(T, { style: { textAlign: 'center', fontSize: 18, color: on ? tone().ink : tone().soft } }, i.label)); })));
      return h('select', { 'aria-label': p.accessibilityLabel, 'data-testid': p.testID, disabled: p.enabled === false, value: String(p.selectedValue), onChange: function (e) { p.onValueChange(items.filter(function (i) { return String(i.value) === e.target.value; })[0].value); }, style: { font: '16px system-ui', padding: ios ? '6px 4px' : '12px', color: ios ? (night() ? '#9cc4ea' : '#1f5f9e') : tone().ink, background: ios ? 'transparent' : tone().card, border: ios ? 0 : '1px solid #85735f', borderRadius: ios ? 8 : 4 } }, items.map(function (i) { return h('option', { key: i.value, value: String(i.value) }, i.label); }));
    }
    Picker.Item = function () { return null; };
    function ListItem(p) {
      return h(p.onPress ? P : V, { accessibilityRole: p.onPress ? 'button' : undefined, onPress: p.onPress, testID: p.testID, style: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: ios ? 44 : 56, paddingVertical: 8, paddingHorizontal: 16, alignSelf: 'stretch' } }, p.leading,
        h(V, { style: { flex: 1 } }, typeof p.children === 'string' ? h(T, { style: { fontSize: ios ? 17 : 16, color: tone().ink } }, p.children) : p.children, typeof p.supportingText === 'string' ? h(T, { style: { fontSize: 14, color: tone().soft } }, p.supportingText) : p.supportingText), p.trailing, ios && p.onPress && !p.trailing ? h(T, { 'aria-hidden': true, style: { fontSize: 18, color: tone().soft } }, '›') : null);
    }
    function rows(kids) { var a = React.Children.toArray(kids); return a.map(function (k, i) { return h(V, { key: i, style: { alignSelf: 'stretch', borderBottomWidth: ios && i < a.length - 1 ? 1 : 0, borderBottomColor: tone().line } }, k.type === ListItem ? k : h(V, { style: { minHeight: ios ? 44 : 56, justifyContent: 'center', paddingVertical: 7, paddingHorizontal: 16 } }, k)); }); }
    function List(p) { return h(RN.ScrollView, { testID: p.testID, style: { alignSelf: 'stretch' } }, h(V, { style: ios ? { margin: 16, borderRadius: 14, overflow: 'hidden', backgroundColor: tone().card } : {} }, rows(p.children))); }
    function FieldGroup(p) { return p.hidden ? null : h(RN.ScrollView, { testID: p.testID, style: [{ alignSelf: 'stretch' }, p.style] }, h(V, { style: { padding: ios ? 16 : 0, gap: ios ? 22 : 12 } }, p.children)); }
    FieldGroup.Section = function (p) { return p.hidden ? null : h(V, null, p.title ? h(T, { accessibilityRole: 'header', style: { fontSize: ios ? 15 : 14, fontWeight: '600', paddingHorizontal: 16, paddingBottom: 6, paddingTop: ios ? 0 : 12, color: ios ? tone().soft : night() ? '#dcc6a4' : '#6b4a2a' } }, p.title) : null, h(V, { style: ios ? { borderRadius: 14, overflow: 'hidden', backgroundColor: tone().card } : {} }, rows(p.children))); };
    function BottomSheet(p) {
      if (!p.isPresented) return null;
      return h(RN.Modal, { transparent: true, visible: true, onRequestClose: p.onDismiss }, h(P, { accessibilityLabel: 'Close', onPress: p.onDismiss, style: { flex: 1, backgroundColor: 'rgba(40,28,18,.4)' } }), h(V, { testID: p.testID, style: { padding: 20, paddingBottom: 40, gap: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: tone().card } }, h(V, { style: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: '#a8957c' } }), p.children));
    }
    return { Host: function (p) { return h(V, { testID: p.testID, style: p.style }, p.children); }, Column: box(false), Row: box(true), Text: Txt, Button: Button, Switch: Switch, Slider: Slider, Picker: Picker, List: List, ListItem: ListItem, FieldGroup: FieldGroup, BottomSheet: BottomSheet, Spacer: function () { return h(V, { style: { flex: 1 } }); } };
  }

  // import Svg, { Circle } from …: a module with a default export has to say so
  ['react-native-svg'].forEach(function (n) { X.modules[n] = Object.assign({}, X.modules[n], { __esModule: true }); });
  var MODS = Object.assign({}, X.modules, {
    'react-native': RNmod, 'react-native-reanimated': RAmod, 'react-native-worklets': { scheduleOnRN: function (f) { f.apply(null, Array.prototype.slice.call(arguments, 1)); }, scheduleOnUI: function (f) { f.apply(null, Array.prototype.slice.call(arguments, 1)); } },
    '@react-native-async-storage/async-storage': { default: AsyncStorage, __esModule: true }, 'react-native-mmkv': { createMMKV: mmkv, useMMKVString: useMMKV('String'), useMMKVNumber: useMMKV('Number'), useMMKVBoolean: useMMKV('Boolean') },
    'expo-secure-store': { getItemAsync: function (k) { return later(k in secret ? secret[k] : null); }, setItemAsync: function (k, v) { secret[k] = v; keep(); return later(); }, deleteItemAsync: function (k) { delete secret[k]; keep(); return later(); }, getItem: function (k) { return k in secret ? secret[k] : null; }, setItem: function (k, v) { secret[k] = v; keep(); } },
    'expo-haptics': { impactAsync: buzz('impact'), notificationAsync: buzz('notification'), selectionAsync: buzz('selection'), ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' }, NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' } },
    'expo-image': { Image: ExpoImage }, 'expo-status-bar': { StatusBar: Bar }, 'expo-linear-gradient': { LinearGradient: LinearGradient },
    'expo-network': { useNetworkState: useNet, getNetworkStateAsync: function () { return later(netState()); }, addNetworkStateListener: function (f) { return { remove: netS.on(function () { f(netState()); }) }; } },
    'expo-localization': { getLocales: locales, useLocales: function () { return use(langS, function () { return LOCALES[env.lang || 'en-GB']; }); }, getCalendars: function () { return [{ timeZone: 'Europe/London', uses24hourClock: true }]; } },
    '@expo/ui': UI, 'expo-router/native-tabs': { NativeTabs: NativeTabs }, 'expo-router/js-tabs': { Tabs: X.modules['expo-router'].Tabs },
    'expo': { requireNativeModule: function (n) { throw new Error("Cannot find native module '" + n + "'"); }, requireOptionalNativeModule: function () { return null; } },
    'expo-crypto': { randomUUID: function () { return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }); } },
    'expo-constants': { default: { expoConfig: { name: 'Little Oven', slug: 'little-oven', version: '1.0.0', extra: {} } }, __esModule: true }
  });

  /* camera, place, notifications, widgets, AI, purchases, updates: rndevice.js */
  var device = Device({
    React: React, RN: RN, RNmod: RNmod, ios: ios, env: env, ai0: env.ai, checking: !!cfg.tests, later: later, store: store, use: use, dialog: dialog, send: send, flush: flush, keep: keep, red: red, createRoot: X.createRoot,
    saved: function () { return saved; }, secret: function () { return secret; }, appState: function () { return appState; }, home: function () { home(); }, open: function () { if (homeEl) homeEl.querySelector('button').click(); },
    link: function (u) { X.modules['expo-router'].router.navigate(u); }, files: function () { return files; }, replace: function (f) { files = f; }, restart: function () { cache = {}; mount(draw(h(App))); }
  });
  Object.assign(MODS, device.modules);

  /* ------------------------------------------------------------------ expo-sqlite, with the real SQLite */
  var SQL = null, dbs = {};
  function startSql() {
    ['localStorage', 'sessionStorage'].forEach(function (k) { Object.defineProperty(window, k, { value: undefined, configurable: true }); }); // a sandboxed frame may not even look at them
    var bin = atob(cfg.sql.wasm), bytes = Uint8Array.from(bin, function (c) { return c.charCodeAt(0); });
    document.head.appendChild(Object.assign(document.createElement('script'), { textContent: cfg.sql.glue + '\n//# sourceURL=rn-src-sqlite.js' }));
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (wasm) {
      return window.sqlite3InitModule({ instantiateWasm: function (imports, ok) { WebAssembly.instantiate(wasm, imports).then(function (r) { ok(r.instance); }); return {}; }, print: function () {}, printErr: function () {} });
    }).then(function (x) { SQL = x; });
  }
  function openDb(name) {
    if (dbs[name]) return dbs[name];
    var d = new SQL.oo1.DB(':memory:'), key = 'sqlite.' + name, C = SQL.capi, W = SQL.wasm;
    if (saved[key]) { var b = Uint8Array.from(atob(saved[key]), function (c) { return c.charCodeAt(0); }), at = W.allocFromTypedArray(b); C.sqlite3_deserialize(d.pointer, 'main', at, b.length, b.length, C.SQLITE_DESERIALIZE_FREEONCLOSE | C.SQLITE_DESERIALIZE_RESIZEABLE); }
    function tidy(e) { return new Error('Error code ' + (e.resultCode || 1) + ': ' + String(e.message).replace(/^.*?: sqlite3 result code \d+: /, '')); }
    var inside = 0;
    function store0() { if (inside) return; saved[key] = btoa(Array.from(C.sqlite3_js_db_export(d.pointer), function (c) { return String.fromCharCode(c); }).join('')); keep(); }
    function bind(a) { var b = a.length === 1 && a[0] !== null && typeof a[0] === 'object' ? a[0] : a; if (Array.isArray(b)) { b = b.map(function (v) { if (v === undefined) throw new Error('A value for the query is undefined. Use null for "nothing".'); return typeof v === 'boolean' ? +v : v; }); return b.length ? b : undefined; } return b; }
    function rows(sql, a) { try { return d.exec({ sql: sql, bind: bind(a), rowMode: 'object', returnValue: 'resultRows' }); } catch (e) { throw tidy(e); } }
    var db = {
      databasePath: name,
      execSync: function (sql) { try { d.exec(sql); } catch (e) { throw tidy(e); } store0(); },
      runSync: function (sql) { rows(sql, [].slice.call(arguments, 1)); var r = { changes: C.sqlite3_changes(d.pointer), lastInsertRowId: Number(C.sqlite3_last_insert_rowid(d.pointer)) }; store0(); return r; },
      getAllSync: function (sql) { return rows(sql, [].slice.call(arguments, 1)); }, getFirstSync: function (sql) { return rows(sql, [].slice.call(arguments, 1))[0] || null; },
      withTransactionSync: function (f) { d.exec('BEGIN'); inside++; try { f(); d.exec('COMMIT'); } catch (e) { d.exec('ROLLBACK'); throw e; } finally { inside--; } store0(); },
      withTransactionAsync: async function (f) { d.exec('BEGIN'); inside++; try { await f(); d.exec('COMMIT'); } catch (e) { d.exec('ROLLBACK'); throw e; } finally { inside--; } store0(); },
      withExclusiveTransactionAsync: function (f) { return db.withTransactionAsync(function () { return f(db); }); }, closeAsync: function () { return later(); }, closeSync: function () {}
    };
    ['exec', 'run', 'getAll', 'getFirst'].forEach(function (k) { db[k + 'Async'] = function () { var a = arguments; return later().then(function () { return db[k + 'Sync'].apply(null, a); }); }; });
    dbs[name] = db; return db;
  }
  if (cfg.sql) {
    var DbContext = React.createContext(null);
    MODS['expo-sqlite'] = {
      openDatabaseSync: openDb, openDatabaseAsync: function (n) { return later().then(function () { return openDb(n); }); }, deleteDatabaseAsync: function (n) { delete dbs[n]; delete saved['sqlite.' + n]; keep(); return later(); },
      SQLiteProvider: function (p) {
        var s = React.useState(null), got = s[0];
        React.useEffect(function () { var on = true, db = openDb(p.databaseName); Promise.resolve(p.onInit && p.onInit(db)).then(function () { if (on) s[1](db); }, function (e) { if (p.onError) p.onError(e); else red(e, 'Uncaught Error'); }); return function () { on = false; }; }, []);
        return got ? h(DbContext.Provider, { value: got }, p.children) : null;
      },
      useSQLiteContext: function () { var db = React.useContext(DbContext); if (!db) throw new Error('useSQLiteContext must be used within a <SQLiteProvider>'); return db; }
    };
  }

  /* ------------------------------------------------------------------------- the bakery server */
  var MENU = [
    { id: 1, name: 'Croissant', price: 2.4, kind: 'pastry', left: 12, photo: 'https://img.littleoven.example/croissant.jpg' }, { id: 2, name: 'Rye loaf', price: 4.8, kind: 'bread', left: 5, photo: 'https://img.littleoven.example/rye.jpg' },
    { id: 3, name: 'Baguette', price: 1.9, kind: 'bread', left: 20, photo: 'https://img.littleoven.example/baguette.jpg' }, { id: 4, name: 'Cinnamon bun', price: 2.9, kind: 'pastry', left: 0, photo: 'https://img.littleoven.example/bun.jpg' },
    { id: 5, name: 'Carrot cake', price: 3.6, kind: 'cake', left: 7, photo: 'https://img.littleoven.example/cake.jpg' }, { id: 6, name: 'Pretzel', price: 1.7, kind: 'bread', left: 15, photo: 'https://img.littleoven.example/pretzel.jpg' }
  ], orders = [], server = { calls: [], fail: 0, menu: MENU, orders: orders, delay: cfg.tests ? 15 : 350 };
  function answer(url, o) {
    var method = (o && o.method || 'GET').toUpperCase(), u = new URL(url), p = u.pathname.replace(/\/$/, ''), body = o && o.body ? JSON.parse(o.body) : undefined, m;
    server.calls.push({ method: method, path: p + u.search, body: body, headers: o && o.headers || {} });
    if (server.fail > 0) { server.fail--; return [500, { error: 'The oven is on fire' }]; }
    if (p === '/menu' && method === 'GET') { var q = (u.searchParams.get('q') || '').toLowerCase(); return [200, MENU.filter(function (x) { return x.name.toLowerCase().indexOf(q) >= 0; })]; }
    if ((m = /^\/menu\/(\d+)$/.exec(p)) && method === 'GET') { var one = MENU.filter(function (x) { return x.id === +m[1]; })[0]; return one ? [200, one] : [404, { error: 'No such bread' }]; }
    if (p === '/orders' && method === 'GET') return [200, orders];
    var idem = o && o.headers && (o.headers['Idempotency-Key'] || o.headers['idempotency-key']), twin = idem && orders.filter(function (x) { return x.key === idem; })[0];
    if (p === '/orders' && method === 'POST') { if (twin) return [200, twin]; var n = Object.assign({ number: 1042 + orders.length, status: 'baking' }, idem ? { key: idem } : {}, body); orders.push(n); return [201, n]; }
    if (p === '/assistant' && method === 'POST') return assistant(String(body && body.question || ''));
    if (p === '/me') return /^Bearer .+/.test(o && o.headers && (o.headers.Authorization || o.headers.authorization) || '') ? [200, { name: 'Ada' }] : [401, { error: 'Please sign in' }];
    return [404, { error: 'Not found' }];
  }
  // the bakery's assistant: it answers only from the bakery's own data, and says so when it does not know
  function assistant(q) {
    var low = q.toLowerCase(), hit = MENU.filter(function (x) { return low.indexOf(x.name.toLowerCase().split(' ')[0]) >= 0; })[0];
    if (!q.trim()) return [400, { error: 'No question' }];
    if (/allerg|gluten|nut/.test(low)) return [200, { answer: 'I must not answer questions about allergies. Please look at the list on the label, or call us.', sources: ['Allergy list'] }];
    if (hit) return [200, { answer: hit.name + ' costs £' + hit.price.toFixed(2) + ', and ' + (hit.left ? 'we have ' + hit.left + ' left.' : 'it is sold out today.'), sources: ['Menu of today'] }];
    if (/open|close|sunday|hour/.test(low)) return [200, { answer: 'We are open from 7:00 to 18:00, and on Sundays until 12:00.', sources: ['Opening hours'] }];
    return [200, { answer: 'I do not know that. Shall I pass your question on to the bakery?', sources: [] }];
  }
  window.fetch = function (url, o) {
    url = String(url && url.url || url);
    var ms = env.net === 'slow' ? 2600 : server.delay, sig = o && o.signal;
    return new Promise(function (ok, no) {
      if (!/^https:\/\/api\.littleoven\.example\//.test(url)) { setTimeout(function () { no(new TypeError('Network request failed')); }, 50); return; }
      var t = setTimeout(function () {
        if (env.net === 'off') return no(new TypeError('Network request failed'));
        try { var a = answer(url, o); if (server.lose > 0) { server.lose--; return no(new TypeError('Network request failed')); } ok(new Response(JSON.stringify(a[1]), { status: a[0], headers: { 'content-type': 'application/json' } })); } catch (e) { no(e); }
      }, env.net === 'off' ? 300 : ms);
      if (sig) { var stop = function () { clearTimeout(t); no(sig.reason || new DOMException('Aborted', 'AbortError')); }; if (sig.aborted) stop(); else sig.addEventListener('abort', stop); }
    });
  };

  /* ---------------------------------------------------------------------------- the program */
  var cache = {}, files = cfg.files;
  function norm(p) { var out = []; p.split('/').forEach(function (s) { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); }); return out.join('/'); }
  var ENDS = ['', '.' + (ios ? 'ios' : 'android') + '.tsx', '.' + (ios ? 'ios' : 'android') + '.ts', '.native.tsx', '.native.ts', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts'];
  function find(p) { for (var i = 0; i < ENDS.length; i++) if (files[p + ENDS[i]] !== undefined) return p + ENDS[i]; return null; }
  function load(name) {
    if (cache[name]) return cache[name].exports;
    var m = cache[name] = { exports: {} };
    try { new Function('require', 'module', 'exports', '__jsx', '__Fragment', files[name] + '\n//# sourceURL=' + name)(req(name), m, m.exports, jsx, React.Fragment); } catch (e) { delete cache[name]; throw e; }
    return m.exports;
  }
  function whichFile(name, from) { var p = name[0] === '@' ? norm(name.slice(2)) : norm(from.replace(/[^\/]*$/, '') + name); return find(p) || find('src/' + p); }
  function req(from) {
    return function (name) {
      if (/\.(png|jpe?g|webp|gif)$/.test(name)) return { uri: 'app://' + name };
      if (/^(\.|@\/)/.test(name)) {
        var f = whichFile(name, from);
        if (f && mocks[f]) return mocks[f];
        if (!f) throw new Error('Unable to resolve module ' + name + ' from ' + from + ': the file does not exist.');
        return load(f);
      }
      if (mocks[name]) return mocks[name];
      if (MODS[name]) return MODS[name];
      if (/^react-native\//.test(name)) throw new Error('Unable to resolve module ' + name + '. Import from "react-native" and not from a file inside it.');
      throw new Error('Unable to resolve module ' + name + ' from ' + from + '.\nThis phone works offline and has only the libraries of this chapter. In a real project you would run: npx expo install ' + name.split('/').slice(0, name[0] === '@' ? 2 : 1).join('/'));
    };
  }
  var routes = Object.keys(files).filter(function (f) { return /^(src\/)?app\/.+\.[jt]sx?$/.test(f); });
  var main = Object.keys(files).filter(function (f) { return /^(App|index)\.[jt]sx?$/.test(f); })[0] || Object.keys(files)[0];
  function Boundary(p) { React.Component.call(this, p); this.state = { e: null }; }
  Boundary.prototype = Object.create(React.Component.prototype); Boundary.prototype.constructor = Boundary;
  Boundary.getDerivedStateFromError = function (e) { return { e: e }; };
  Boundary.prototype.componentDidCatch = function (e) { red(e, 'Render Error'); };
  Boundary.prototype.render = function () { return this.state.e ? null : this.props.children; };

  var start = cfg.start || '/';
  function App() {
    if (routes.length) {
      var base = /^src\//.test(routes[0]) ? 'src/app/' : 'app/';
      var ctx = Object.assign(function (id) { return load(base + id.slice(2)); }, { keys: function () { return routes.filter(function (f) { return !/\.(ios|android|native)\.|\.d\.ts$/.test(f); }).map(function (f) { return './' + f.slice(base.length); }); }, resolve: function (x) { return x; }, id: '0' });
      return h(X.ExpoRoot, { context: ctx, location: start });
    }
    var C = load(main).default;
    if (!C) throw new Error(CODES[130].replace(/ You likely[\s\S]*/, ' Does ' + main + ' have an "export default"?'));
    return h(C);
  }
  function draw(node) { return h(Boundary, null, h(SA.SafeAreaProvider, null, node)); }
  var rootEl = document.getElementById('root'), root = null;
  function mount(node) {
    if (root) { try { flush(function () { root.unmount(); }); } catch (e) { /* it was broken anyway */ } rootEl.innerHTML = ''; }
    var r = document.getElementById('red'); if (r) r.remove();
    root = X.createRoot(rootEl, { onUncaughtError: function (e) { red(e, 'Uncaught Error'); }, onCaughtError: function () {} });
    root.render(node);
  }

  /* --------------------------------------------------------------------- the phone's buttons */
  var bar = document.getElementById('bar'), homeEl = null;
  bar.className = ios ? 'ios' : 'and';
  if (!tall) bar.className += ' wide';
  bar.innerHTML = '<span>9:41</span><i></i><span>' + (ios ? '▪▪▪ ' : '') + '<em></em></span>';
  document.body.appendChild(Object.assign(document.createElement('div'), { id: 'pill' }));
  function paint() { document.documentElement.setAttribute('data-scheme', env.scheme); document.documentElement.style.colorScheme = env.scheme; bar.querySelector('em').textContent = env.net === 'off' ? '✈' : env.net === 'slow' ? '▂' : '▂▄▆'; }
  function setApp(s) { if (s === appState) return; appState = s; appS.tell(s); document.dispatchEvent(new Event('visibilitychange')); }
  function home() {
    if (homeEl) return;
    keyboard(false); if (ios) setApp('inactive'); setApp('background');
    homeEl = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'home' }));
    homeEl.innerHTML = '<div><i></i><i></i><i></i><i></i><i></i><button type="button" aria-label="Open the app again">🥐<small>Bakery</small></button></div>';
    homeEl.querySelector('button').onclick = function () { homeEl.remove(); homeEl = null; if (ios) setApp('inactive'); setApp('active'); device.changed(); };
    device.changed();
  }
  Object.defineProperty(document, 'visibilityState', { get: function () { return appState === 'background' ? 'hidden' : 'visible'; }, configurable: true });
  X.modules['@tanstack/react-query'].onlineManager.setEventListener(function (set) { return netS.on(function () { set(env.net !== 'off'); }); });
  function back() {
    for (var i = backs.length - 1; i >= 0; i--) if (backs[i]()) return;
    var r = X.modules['expo-router'].router;
    if (routes.length) { try { if (r.canGoBack()) { r.back(); return; } } catch (e) { /* no navigator yet */ } }
    home();
  }
  function change(k, v) {
    env[k] = v; lastNet = netState();
    if (k === 'scheme') { paint(); schemeS.tell(); } else if (k === 'text') textS.tell(); else if (k === 'lang') langS.tell(); else if (k === 'net') { paint(); netS.tell(); X.modules['@tanstack/react-query'].onlineManager.setOnline(v !== 'off'); }
  }
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.rn !== cfg.id) return;
    if (d.do === 'home') home(); else if (d.do === 'back') back(); else if (d.do === 'set') change(d.key, d.value);
    else if (d.do === 'test') runSuites();
    else if (device.does[d.do]) device.does[d.do](d);
    else if (d.do === 'link') { try { X.modules['expo-router'].router.navigate(d.value); } catch (err) { red(err, 'Uncaught Error'); } }
  });
  paint();
  X.modules['@tanstack/react-query'].onlineManager.setOnline(env.net !== 'off');

  /* ------------------------------------------------------------------------------- the checks */
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function seen(e) { return e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) && !e.closest('[aria-hidden="true"]') : true; }
  function all(root0, test) { return Array.from(root0.querySelectorAll('*')).filter(function (e) { return !/^(STYLE|SCRIPT)$/.test(e.tagName) && test(e) && seen(e); }); }
  function match(want, got) { got = String(got == null ? '' : got).replace(/\s+/g, ' ').trim(); return want instanceof RegExp ? want.test(got) : typeof want === 'function' ? want(got) : got === want; }
  var TAGS = { button: 'BUTTON', link: 'A', heading: /^H\d$/, header: /^H\d$/, image: 'IMG', img: 'IMG', textbox: /^(INPUT|TEXTAREA)$/ };
  function role(e) { var r = e.getAttribute('role'); if (r) return r === 'heading' ? 'header' : r === 'img' ? 'image' : r; if (e.tagName === 'INPUT' && e.type === 'checkbox') return 'switch'; for (var k in TAGS) if (TAGS[k] instanceof RegExp ? TAGS[k].test(e.tagName) : TAGS[k] === e.tagName) return k === 'heading' ? 'header' : k; return ''; }
  function label(e) { var by = e.getAttribute('aria-labelledby'); return e.getAttribute('aria-label') || (by && document.getElementById(by) ? document.getElementById(by).textContent : '') || heard(e); }
  function heard(e) { if (!e.querySelector('[aria-hidden="true"]')) return e.textContent; e = e.cloneNode(true); e.querySelectorAll('[aria-hidden="true"]').forEach(function (x) { x.remove(); }); return e.textContent; }
  var BY = {
    Text: ['text', function (r, want) { var hit = all(r, function (e) { return match(want, e.textContent); }); return hit.filter(function (e) { return !hit.some(function (x) { return x !== e && e.contains(x); }); }); }],
    Role: ['role', function (r, want, o) { want = want === 'heading' ? 'header' : want === 'img' ? 'image' : want; return all(r, function (e) { return role(e) === want && (!o || o.name === undefined || match(o.name, label(e))) && (!o || o.selected === undefined || (e.getAttribute('aria-selected') === 'true') === o.selected) && (!o || o.checked === undefined || (e.getAttribute('aria-checked') === 'true' || e.checked === true) === o.checked) && (!o || o.disabled === undefined || off(e) === o.disabled); }); }],
    LabelText: ['accessibility label', function (r, want) { return all(r, function (e) { return e.hasAttribute('aria-label') && match(want, e.getAttribute('aria-label')); }); }],
    PlaceholderText: ['placeholder', function (r, want) { return all(r, function (e) { return e.placeholder && match(want, e.placeholder); }); }],
    DisplayValue: ['value', function (r, want) { return all(r, function (e) { return /^(INPUT|TEXTAREA)$/.test(e.tagName) && match(want, e.value); }); }],
    TestId: ['testID', function (r, want) { return all(r, function (e) { return match(want, e.getAttribute('data-testid') || '\u0000'); }); }]
  };
  function off(e) { e = e.closest('[aria-disabled="true"],:disabled'); return !!e; }
  function within(r) {
    var q = {};
    Object.keys(BY).forEach(function (k) {
      var B = BY[k], say = function (w, o) { return B[0] + ' ' + (w instanceof RegExp ? w : '"' + w + '"') + (o && o.name !== undefined ? ' and name ' + (o.name instanceof RegExp ? o.name : '"' + o.name + '"') : ''); };
      q['queryAllBy' + k] = function (w, o) { return B[1](r(), w, o); };
      q['queryBy' + k] = function (w, o) { var a = B[1](r(), w, o); if (a.length > 1) throw A('Found multiple elements with ' + say(w, o)); return a[0] || null; };
      q['getAllBy' + k] = function (w, o) { var a = B[1](r(), w, o); if (!a.length) throw A('Unable to find an element with ' + say(w, o)); return a; };
      q['getBy' + k] = function (w, o) { var a = q['getAllBy' + k](w, o); if (a.length > 1) throw A('Found multiple elements with ' + say(w, o)); return a[0]; };
      q['findBy' + k] = function (w, o) { return waitFor(function () { return q['getBy' + k](w, o); }); };
      q['findAllBy' + k] = function (w, o) { return waitFor(function () { return q['getAllBy' + k](w, o); }); };
    });
    return q;
  }
  function A(m) { var e = new Error(m); e.check = true; return e; }
  var screen = within(function () { return document.body; });
  function waitFor(f, o) {
    var end = Date.now() + (o && o.timeout || 1500);
    return new Promise(function (ok, no) { (function go() { var v; try { v = f(); } catch (e) { if (Date.now() > end) return no(e); return setTimeout(go, 25); } ok(v); })(); });
  }
  function setText(el, t) {
    el = /^(INPUT|TEXTAREA)$/.test(el.tagName) ? el : el.querySelector('input,textarea'); if (!el) throw A('fireEvent.changeText needs a TextInput'); if (el.readOnly || el.disabled) return;
    Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set.call(el, t); el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function must(el) { if (!el || !el.dispatchEvent) throw A('The element to press was not found'); return el; }
  function fireEvent(el, name, v) { must(el); if (name === 'press') press(el); else if (name === 'changeText') flush(function () { setText(el, v); }); else if (name === 'valueChange' && el.tagName === 'SELECT') flush(function () { el.value = String(v); el.dispatchEvent(new Event('change', { bubbles: true })); }); else if (name === 'valueChange') press(el); else if (name === 'focus' || name === 'blur') flush(function () { el.dispatchEvent(new FocusEvent(name === 'focus' ? 'focusin' : 'focusout', { bubbles: true })); }); else if (name === 'submitEditing') flush(function () { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }); else throw A('This phone\'s fireEvent does not know "' + name + '"'); }
  function press(el) { must(el); var box = el.querySelector && el.querySelector('input[type=checkbox]'); flush(function () { (box || el).click(); }); }
  Object.assign(fireEvent, { press: press, changeText: function (e, t) { fireEvent(e, 'changeText', t); }, scroll: function (el, o) { el.scrollTop = o && o.nativeEvent ? o.nativeEvent.contentOffset.y : o; el.dispatchEvent(new Event('scroll')); } });
  function pointer(el, type, x, y) { var o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: /move/.test(type) ? -1 : 0, buttons: /up/.test(type) ? 0 : 1, view: window }; var e = /^pointer/.test(type) ? new PointerEvent(type, o) : new MouseEvent(type, o); (el.isConnected ? el : document).dispatchEvent(e); }
  async function drag(el, dx, dy, steps) {
    must(el); var b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; steps = steps || 8;
    pointer(el, 'pointerdown', x, y); pointer(el, 'mousedown', x, y);
    for (var i = 1; i <= steps; i++) { await wait(16); pointer(el, 'pointermove', x + (dx || 0) * i / steps, y + (dy || 0) * i / steps); pointer(el, 'mousemove', x + (dx || 0) * i / steps, y + (dy || 0) * i / steps); }
    await wait(16); pointer(el, 'pointerup', x + (dx || 0), y + (dy || 0)); pointer(el, 'mouseup', x + (dx || 0), y + (dy || 0));
  }
  var user = {
    setup: function () { return user; }, press: async function (el) { press(el); await wait(20); }, type: async function (el, t) { el.focus(); for (var i = 0; i < t.length; i++) fireEvent(el, 'changeText', (el.value || '') + t[i]); await wait(20); }, clear: async function (el) { fireEvent(el, 'changeText', ''); await wait(10); },
    longPress: async function (el) { must(el); var b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; pointer(el, 'pointerdown', x, y); pointer(el, 'mousedown', x, y); await wait(650); pointer(el, 'pointerup', x, y); pointer(el, 'mouseup', x, y); await wait(20); },
    drag: drag, scrollTo: async function (el, y) { el.scrollTop = y && y.y !== undefined ? y.y : y; el.dispatchEvent(new Event('scroll')); await wait(120); }
  };
  function color(k, v) { var d = document.createElement('div'); d.style[k] = v; document.body.appendChild(d); var c = getComputedStyle(d)[k]; d.remove(); return c; }
  function same(a, b) { return a === b || show(a) === show(b) && typeof a === typeof b; }
  function expect(got) {
    function make(not) {
      function say(ok, m) { if (!!ok === not) throw A(m); }
      var N = not ? 'not ' : '', isEl = got && got.nodeType === 1, name = isEl ? '<' + (label(got) || role(got) || 'element').replace(/\s+/g, ' ').slice(0, 40) + '>' : show(got);
      var m = {
        toBe: function (w) { say(Object.is(got, w), 'Expected ' + N + show(w) + ' but got ' + show(got)); }, toEqual: function (w) { say(same(got, w), 'Expected ' + N + show(w) + ' but got ' + show(got)); },
        toBeNull: function () { say(got === null, 'Expected ' + N + 'null but got ' + name); }, toBeTruthy: function () { say(got, 'Expected ' + N + 'something, got ' + name); }, toBeDefined: function () { say(got !== undefined, 'Expected ' + N + 'to be defined'); }, toBeUndefined: function () { say(got === undefined, 'Expected ' + N + 'undefined but got ' + name); },
        toHaveLength: function (n) { say(got && got.length === n, 'Expected ' + N + 'length ' + n + ' but got ' + (got && got.length)); }, toContain: function (x) { say(got && got.indexOf(x) >= 0, 'Expected ' + show(got).slice(0, 120) + ' ' + N + 'to contain ' + show(x)); }, toMatch: function (r) { say(match(r instanceof RegExp ? r : function (t) { return t.indexOf(r) >= 0; }, got), 'Expected ' + show(got).slice(0, 160) + ' ' + N + 'to match ' + r); },
        toBeGreaterThan: function (n) { say(got > n, 'Expected ' + got + ' ' + N + 'to be greater than ' + n); }, toBeLessThan: function (n) { say(got < n, 'Expected ' + got + ' ' + N + 'to be less than ' + n); },
        toBeOnTheScreen: function () { say(isEl && got.isConnected, 'Expected ' + name + ' ' + N + 'to be on the screen'); }, toBeVisible: function () { say(isEl && seen(got), 'Expected ' + name + ' ' + N + 'to be visible'); },
        toHaveTextContent: function (t) { say(isEl && match(t, got.textContent), 'Expected the text ' + N + show(String(t)) + ' but got ' + show(isEl ? got.textContent : got)); }, toBeDisabled: function () { say(isEl && off(got), 'Expected ' + name + ' ' + N + 'to be disabled'); }, toBeEnabled: function () { say(isEl && !off(got), 'Expected ' + name + ' ' + N + 'to be enabled'); },
        toBeSelected: function () { say(isEl && got.getAttribute('aria-selected') === 'true', 'Expected ' + name + ' ' + N + 'to be selected (accessibilityState)'); }, toBeChecked: function () { say(isEl && (got.checked === true || got.getAttribute('aria-checked') === 'true'), 'Expected ' + name + ' ' + N + 'to be checked'); }, toHaveDisplayValue: function (v) { say(isEl && match(v, got.value), 'Expected the value ' + N + show(String(v)) + ' but got ' + show(isEl ? got.value : got)); },
        toHaveStyle: function (s) { var c = getComputedStyle(got); Object.keys(s).forEach(function (k) { var w = typeof s[k] === 'number' && !/flex|opacity|weight|zIndex/i.test(k) ? s[k] + 'px' : String(s[k]); w = /color/i.test(k) ? color(k, w) : w; say(c[k] === w, 'Expected ' + k + ' ' + N + w + ' but got ' + c[k]); }); },
        toHaveBeenCalled: function () { say(got.mock.calls.length > 0, 'Expected the function ' + N + 'to have been called'); }, toHaveBeenCalledTimes: function (n) { say(got.mock.calls.length === n, 'Expected ' + N + n + ' calls but there were ' + got.mock.calls.length); }, toHaveBeenCalledWith: function () { var w = Array.prototype.slice.call(arguments); say(got.mock.calls.some(function (c) { return same(c, w); }), 'Expected a call with ' + show(w) + ' but got ' + show(got.mock.calls)); },
        toThrow: function (t) { var e = null; try { got(); } catch (x) { e = x; } say(e && (!t || match(t instanceof RegExp ? t : function (s) { return s.indexOf(t) >= 0; }, e.message)), 'Expected ' + N + 'an error' + (e ? ', got: ' + e.message : '')); }
      };
      return m;
    }
    var out = make(false); out.not = make(true); return out;
  }
  function fn(impl) { var f = function () { var a = Array.prototype.slice.call(arguments); f.mock.calls.push(a); return impl ? impl.apply(null, a) : undefined; }; f.mock = { calls: [] }; f.mockImplementation = function (i) { impl = i; return f; }; f.mockReturnValue = function (v) { impl = function () { return v; }; return f; }; f.mockResolvedValue = function (v) { impl = function () { return Promise.resolve(v); }; return f; }; f.mockRejectedValue = function (v) { impl = function () { return Promise.reject(v); }; return f; }; f.mockClear = function () { f.mock.calls = []; }; spies.push(f); return f; }
  async function idle() { await wait(0); for (var i = 0; i < 40 && !rootEl.textContent && !document.getElementById('red'); i++) await wait(10); await wait(cfg.settle || 30); }

  var mocks = {}, jest = {
    fn: fn, requireActual: function (n) { return MODS[n]; }, mock: function () {}, // the real work is done by hoist()
    spyOn: function (o, k) { var old = o[k], f = fn(function () { return old.apply(o, arguments); }); o[k] = f; f.mockRestore = function () { o[k] = old; }; undo.push(f.mockRestore); return f; }, clearAllMocks: function () { spies.forEach(function (f) { f.mock.calls = []; }); }
  }, spies = [], undo = [];
  var render = async function (el, o) { mount(draw(o && o.wrapper ? h(o.wrapper, null, el) : el)); await idle(); return screen; };
  var api = { screen: screen, within: function (e) { return within(function () { return e; }); }, fireEvent: fireEvent, userEvent: user, waitFor: waitFor, render: render, act: async function (f) { await f(); await wait(0); } };
  MODS['@testing-library/react-native'] = api;
  // jest.mock('name', () => …) counts before the imports of the file, as in Jest
  function hoist(file) {
    var out = files[file], m, re = /(^|\n)jest\.mock\(\s*(['"])(.+?)\2\s*,?/;
    while ((m = re.exec(out))) {
      var i = m.index + m[0].length, depth = 1; while (depth && i < out.length) { if (out[i] === '(') depth++; if (out[i] === ')') depth--; i++; }
      var body = out.slice(m.index + m[0].length, i - 1).trim();
      var own = /^(\.|@\/)/.test(m[3]) ? whichFile(m[3], file) : m[3];
      mocks[own] = body ? new Function('jest', 'React', '__jsx', 'return (' + body + ')()')(jest, React, jsx) : {};
      out = out.slice(0, m.index) + '\n' + out.slice(i).replace(/^;/, '');
    }
    return out;
  }
  async function suite(f, swap) {
    // runs the learner's test file, with files replaced by `swap`, and reports what each test said
    var keepFiles = files, real = window.fetch, out = [], names = [], pre = [], post = [], group = []; files = Object.assign({}, files, swap || {}); cache = {}; mocks = {};
    window.test = window.it = function (n, t) { names.push([group.concat(n).join(' › '), t]); }; window.describe = function (n, b) { group.push(n); b(); group.pop(); }; window.expect = expect; window.jest = jest; window.beforeEach = function (b) { pre.push(b); }; window.afterEach = function (b) { post.push(b); };
    try {
      files[f] = hoist(f); load(f);
      for (var i = 0; i < names.length; i++) {
        orders.length = 0; server.calls.length = 0; mount(draw(null));
        try { for (var k = 0; k < pre.length; k++) await pre[k](); await names[i][1](); var bad = document.getElementById('red'); if (bad) throw A(bad.children[1].textContent); out.push({ name: names[i][0], pass: true }); } catch (e) { out.push({ name: names[i][0], pass: false, message: words(e).text }); }
        for (var n = 0; n < post.length; n++) await post[n]();
      }
      if (!names.length) out.push({ name: f, pass: false, message: 'Your test suite must contain at least one test.' });
    } catch (e) { out.push({ name: f, pass: false, message: words(e).text }); }
    undo.forEach(function (u) { u(); }); undo = []; window.fetch = real; files = keepFiles; cache = {}; mocks = {}; return out;
  }
  // knob 'test': like npx jest, on the phone that you see
  async function runSuites() {
    var ok = 0, bad = 0, t0 = performance.now();
    for (var f of Object.keys(files).filter(function (x) { return /\.test\.[jt]sx?$/.test(x); })) {
      var r = await suite(f), broken = r.some(function (x) { return !x.pass; });
      send('log', { level: broken ? 'error' : 'log', text: (broken ? 'FAIL  ' : 'PASS  ') + f + r.map(function (x) { return '\n  ' + (x.pass ? '✓ ' : '✕ ') + x.name + (x.pass ? '' : '\n      ' + x.message); }).join('') });
      r.forEach(function (x) { if (x.pass) ok++; else bad++; });
    }
    send('log', { level: bad ? 'error' : 'log', text: 'Tests: ' + (bad ? bad + ' failed, ' : '') + ok + ' passed, ' + (ok + bad) + ' total\nTime:  ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s' });
    mount(draw(h(App)));
  }

  async function runChecks() {
    var list = [], before = [];
    var phone = { home: function () { home(); return wait(30); }, open: function () { homeEl.querySelector('button').click(); return wait(60); }, back: function () { back(); return wait(80); }, set: function (k, v) { change(k, v); return wait(40); }, os: env.os, server: server, saved: saved, secret: secret, restart: async function () { cache = {}; dbs = {}; mount(draw(h(App))); await idle(); }, wipe: async function () { saved = phone.saved = {}; secret = phone.secret = secret.__store ? { __store: secret.__store } : {}; await phone.restart(); }, link: async function (u) { X.modules['expo-router'].router.navigate(u); await wait(80); }, layout: function (el) { var b = el.getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height }; }, dialog: function () { return document.querySelector('.dlg'); }, keyboard: function () { return kbHeight; }, size: function (w, t) { send('size', { w: w, h: t }); return wait(150); } };
    Object.assign(phone, device.phone, { module: function (n) { return MODS[n]; } });
    function test(name, f) { list.push([name, f]); }
    function call(f, a) { return f.apply(null, a); }
    try {
      new Function('test', 'expect', 'screen', 'within', 'fireEvent', 'user', 'waitFor', 'wait', 'phone', 'render', 'load', 'jest', 'source', 'suite', 'React', 'RN', 'h', cfg.tests)(test, expect, screen, api.within, fireEvent, user, waitFor, wait, phone, render, Object.assign(function (n) { return load(find(n)); }, { file: function (n) { return files[n]; } }), jest, cfg.source, suite, React, RNmod, h);
    } catch (e) { send('results', { results: [], error: 'The checks could not start: ' + e.message }); return; }
    var results = [];
    for (var i = 0; i < list.length; i++) {
      files = cfg.files; saved = phone.saved = {}; secret = phone.secret = {}; orders.length = 0; server.calls.length = 0; server.fail = server.lose = 0; dbs = {}; MENU.forEach(function (m, k) { m.left = [12, 5, 20, 0, 7, 15][k]; });
      device.reset(); if (homeEl) { homeEl.remove(); homeEl = null; } appState = 'active'; backs = []; document.querySelectorAll('.dlg').forEach(function (d) { d.remove(); }); keyboard(false);
      if (env.net !== cfg.env0.net) change('net', cfg.env0.net); if ((env.lang || 'en-GB') !== 'en-GB') change('lang', 'en-GB'); if (env.scheme !== cfg.env0.scheme) change('scheme', cfg.env0.scheme); if (env.text !== cfg.env0.text) change('text', cfg.env0.text);
      cache = {};
      var r = { name: list[i][0], pass: true };
      try {
        mount(draw(h(App))); await idle();
        var bad = document.getElementById('red');
        if (bad && !list[i][1].mayCrash) throw A('The app shows a red error: ' + bad.children[1].textContent);
        await Promise.race([call(list[i][1], []), wait(9000).then(function () { throw A('This check took too long'); })]);
        bad = document.getElementById('red'); if (bad) throw A('The app shows a red error: ' + bad.children[1].textContent);
      } catch (e) { r.pass = false; r.message = e && e.check ? e.message : words(e).text; }
      results.push(r);
    }
    send('results', { results: results });
  }

  function begin() {
    if (cfg.tests) runChecks();
    else { mount(draw(h(App))); requestAnimationFrame(function () { setTimeout(function () { send('up', {}); }, 60); }); }
  }
  if (cfg.sql) startSql().then(begin, function (e) { send('dead', { text: 'SQLite did not start: ' + e.message }); }); else begin();
};
