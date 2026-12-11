/*
 * Code Library: a 3D room where every bookshelf is a section (see courses.js).
 * Clicking a shelf opens a card listing that section's courses to choose from.
 * Uses Three.js (vendor/three.min.js); the room itself is built in room.js.
 *
 * Three ways to explore (chosen on the first screen, every visit):
 *   walk      first-person, mouse look + W A S D
 *   glide     click a shelf or the floor and the camera glides there
 *   overview  bird's-eye view you can rotate and zoom
 */
(function () {
  'use strict';

  var SECTIONS = window.LIBRARY_SECTIONS || [];
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MODE_KEY = 'codelibrary.lastMode';
  function $(id) { return document.getElementById(id); }

  /* ---------------------------------------------------------- helpers */
  function store(get, key, val) {
    try { return get ? localStorage.getItem(key) : localStorage.setItem(key, val); } catch (e) { return null; }
  }
  function cssColor(hex) { return '#' + ('000000' + hex.toString(16)).slice(-6); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(n) { return ('0' + n).slice(-2); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  // The book you are reading is remembered here until you return it to its shelf.
  var HOLD_KEY = 'codelibrary.holding';
  function readHolding() { try { return JSON.parse(store(true, HOLD_KEY) || 'null'); } catch (e) { return null; } }
  function saveHolding(course, seatIndex) { store(false, HOLD_KEY, JSON.stringify({ course: course.id, seat: seatIndex })); }
  function clearHolding() { try { localStorage.removeItem(HOLD_KEY); } catch (e) { /* ignore */ } }
  function findCourse(id) {
    for (var i = 0; i < SECTIONS.length; i++) {
      var cs = SECTIONS[i].courses || [];
      for (var j = 0; j < cs.length; j++) if (cs[j].id === id) return { course: cs[j], section: SECTIONS[i], number: i + 1 };
    }
    return null;
  }

  var startCarry = null;          // set once the 3D room is running
  var returning = null;           // { course, section, number, shelf } while a book is out
  function openCourse(course) {
    if (!course.ready || !course.href) { toast(course.title + ' is coming soon.'); return; }
    if (returning) { toast('Please return ' + returning.course.title + ' to shelf ' + num(returning.number) + ' first.'); return; }
    if (startCarry) { startCarry(course); return; }
    goToCourse(course);
  }
  function goToCourse(course) {
    if (document.pointerLockElement) document.exitPointerLock();
    $('fade').classList.add('on');
    setTimeout(function () { window.location.href = course.href; }, REDUCED ? 0 : 450);
  }

  /* --------------------------------------------- section list (side panel) */
  var listButtons = {};
  function buildList(onChoose) {
    var nav = $('courseList');
    nav.innerHTML = '';
    nav.appendChild(el('div', 'list-title', 'Sections'));
    var scroller = el('div', 'list-scroll');
    nav.appendChild(scroller);
    SECTIONS.forEach(function (s, i) {
      var b = el('button');
      b.type = 'button';
      var n = (s.courses || []).length;
      if (!n) b.className = 'off';
      b.appendChild(el('span', 'num', num(i + 1)));
      if (s.wrap) {                               // full title over two lines, split before the last ' & '
        var cut = s.title.lastIndexOf(' & '), nm = el('span', 'name wrap');
        nm.appendChild(el('span', '', cut > 0 ? s.title.slice(0, cut) : s.title));
        if (cut > 0) nm.appendChild(el('span', '', s.title.slice(cut + 1)));
        b.appendChild(nm);
      } else b.appendChild(el('span', 'name', s.short || s.title));
      b.appendChild(el('span', 'count', n ? String(n) : 'soon'));
      b.title = s.title;
      b.addEventListener('click', function () { onChoose(s); });
      scroller.appendChild(b);
      listButtons[s.id] = b;
    });
  }
  function setListActive(section) {
    Object.keys(listButtons).forEach(function (id) {
      listButtons[id].classList.toggle('active', !!section && section.id === id);
    });
  }

  /* -------------------------------------- section card (choose a course) */
  function showCard(section) {
    var card = $('card');
    setListActive(section);
    if (!section) { card.hidden = true; return; }
    var idx = SECTIONS.indexOf(section);
    $('cardKicker').textContent = idx >= 0 ? 'Shelf ' + num(idx + 1) : 'Shelf';
    $('cardTitle').textContent = section.title;
    $('cardBlurb').textContent = section.blurb || '';
    var list = $('cardCourses');
    list.innerHTML = '';
    var courses = section.courses || [];
    $('cardLabel').textContent = courses.length ? 'Choose a course' : '';
    if (!courses.length) {
      list.appendChild(el('p', 'choice-empty', 'No courses on this shelf yet. They are coming soon.'));
    }
    courses.forEach(function (c) {
      var b = el('button', 'choice' + (c.ready ? '' : ' off'));
      b.type = 'button';
      var badge = el('span', 'choice-badge', c.badge || c.title.slice(0, 2));
      if (c.color !== undefined) badge.style.background = cssColor(c.color);
      b.appendChild(badge);
      var text = el('span', 'choice-text');
      text.appendChild(el('span', 'choice-name', c.title));
      if (c.blurb) text.appendChild(el('span', 'choice-blurb', c.blurb));
      b.appendChild(text);
      b.appendChild(el('span', 'choice-go', c.ready ? 'Open ▸' : 'soon'));
      b.addEventListener('click', function () { openCourse(c); });
      list.appendChild(b);
    });
    card.hidden = false;
  }
  $('cardClose').addEventListener('click', function () { if (window.__selectShelf) window.__selectShelf(null); else showCard(null); });

  /* ---------------------------------------------------------- start up */
  var renderer;
  try {
    if (!window.THREE || !window.buildLibraryRoom) throw new Error('Three.js or room.js did not load');
    renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true });
  } catch (err) {
    // No 3D available: show the plain list so the library still works.
    document.body.classList.add('no3d');
    buildList(showCard);
    return;
  }

  /* ------------------------------------------------------------- scene */
  THREE.ColorManagement.legacyMode = false;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  var room = window.buildLibraryRoom(THREE, renderer, SECTIONS);   // see room.js
  renderer.toneMappingExposure = room.exposure || 1;
  // nothing that casts a shadow ever moves, so draw the shadows once instead of every frame
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  var scene = room.scene, floor = room.floor, shelves = room.shelves;
  var hitMeshes = room.hitMeshes, ceilingParts = room.ceilingParts;
  var HW = room.size.HW, HD = room.size.HD, WALL_H = room.size.WALL_H, EYE = room.size.EYE;
  var shelfOf = {};
  shelves.forEach(function (s) { s.glow = 0; shelfOf[s.section.id] = s; });

  var camera = new THREE.PerspectiveCamera(68, 1, 0.05, 220);
  camera.rotation.order = 'YXZ';

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function lookAngles(from, to) {
    var d = new THREE.Vector3().subVectors(to, from);
    return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
  }

  /* ----------------------------------------------------- camera control */
  var cam = { pos: room.idle.pos.clone(), yaw: room.idle.yaw, pitch: room.idle.pitch };
  var ORB = room.orbit || { dist: 21, min: 11, max: 34, target: new THREE.Vector3(0, 1.2, 0) };
  var orbit = { az: 0.35, el: 0.85, dist: ORB.dist };
  var mode = 'idle';
  var tween = null;
  var selected = null, hovered = null;
  var keys = {};
  var locked = false;

  function applyCamera() {
    camera.position.copy(cam.pos);
    camera.rotation.set(cam.pitch, cam.yaw, 0);
  }
  function orbitPose() {
    var t = ORB.target;
    var pos = new THREE.Vector3(
      t.x + orbit.dist * Math.cos(orbit.el) * Math.sin(orbit.az),
      t.y + orbit.dist * Math.sin(orbit.el),
      t.z + orbit.dist * Math.cos(orbit.el) * Math.cos(orbit.az));
    var a = lookAngles(pos, t);
    return { pos: pos, yaw: a.yaw, pitch: a.pitch };
  }
  function flyTo(pos, yaw, pitch, dur, done) {
    var d = ((yaw - cam.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    tween = { t: 0, dur: REDUCED ? 0.01 : dur, fp: cam.pos.clone(), fy: cam.yaw, fpi: cam.pitch, tp: pos.clone(), ty: cam.yaw + d, tpi: pitch, done: done };
  }
  function setCeiling(on) { ceilingParts.forEach(function (p) { p.visible = on; }); }
  function insideRoom(p) { return Math.abs(p.x) < HW && Math.abs(p.z) < HD && p.y < WALL_H - 1; }

  function setMode(m) {
    var prev = mode;
    mode = m;
    document.body.dataset.mode = m;
    store(false, MODE_KEY, m);
    setCeiling(m !== 'overview');
    select(null);
    $('picker').hidden = true;
    var pose;
    if (m === 'overview') {
      pose = orbitPose();
    } else if (prev !== 'idle' && prev !== 'overview' && insideRoom(cam.pos) && cam.pos.y < 3) {
      pose = { pos: new THREE.Vector3(cam.pos.x, EYE, cam.pos.z), yaw: cam.yaw, pitch: 0 };
    } else {
      pose = { pos: room.spawn.pos.clone(), yaw: room.spawn.yaw, pitch: 0 };
    }
    flyTo(pose.pos, pose.yaw, pose.pitch, 1.3);
    updateHint();
  }

  function updateHint() {
    var t = '';
    if (mode === 'sitting') t = '';
    else if (returning) {
      t = 'Take ' + returning.course.title + ' back to shelf ' + num(returning.number) + ' (look for the book marker) and click the shelf to return it';
    } else if (carrying) {
      t = returning ? '' : mode === 'walk' ? (locked ? 'Walk to a free seat (look for the seat markers)  ·  aim at it and click to sit  ·  Esc frees the mouse'
                                    : 'Click the room to walk  ·  click a seat marker to sit down and start reading')
        : 'Find a free seat (look for the seat markers) and click it to sit down and start reading';
    } else if (mode === 'walk') {
      t = locked ? 'W A S D walk  ·  Shift run  ·  click or E on a shelf to see its courses  ·  Esc frees the mouse'
                 : 'Click the room to start walking  ·  drag to look  ·  click a shelf to see its courses  ·  W A S D to move';
    } else if (mode === 'glide') {
      t = 'Click a shelf to glide to it and see its courses  ·  click the floor to move  ·  drag to look around';
    } else if (mode === 'overview') {
      t = 'Drag to rotate  ·  scroll to zoom  ·  click a shelf to see its courses';
    }
    $('hint').textContent = t;
  }

  /* ------------------------------------------------------------- picking */
  var ray = new THREE.Raycaster();
  var ndc = new THREE.Vector2(0, 0);
  function pickShelf() {
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(hitMeshes, false);
    if (!hits.length) return null;
    if (mode === 'walk' && hits[0].distance > 30) return null;
    return hits[0].object.userData.shelf;
  }
  function pickFloor() {
    ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObject(floor, false);
    return hits.length ? hits[0].point : null;
  }
  function setNdcFromEvent(ev) {
    var r = $('stage').getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  }

  /* ------------------------------------------------------- selection */
  function select(shelf, fly) {
    selected = shelf;
    showCard(shelf ? shelf.section : null);
    if (shelf && fly) flyTo(shelf.view.pos, shelf.view.yaw, shelf.view.pitch, 1.1);
  }
  window.__selectShelf = select;
  function browseShelf(shelf) {          // from walk mode: free the mouse so the card can be used
    if (document.pointerLockElement) document.exitPointerLock();
    select(shelf, false);
  }

  /* ------------------------------------------------------------ input */
  var canvas = $('stage');
  var drag = null;

  canvas.addEventListener('mousedown', function (ev) {
    if (mode === 'idle') return;
    drag = { x: ev.clientX, y: ev.clientY, moved: 0 };
  });
  window.addEventListener('mousemove', function (ev) {
    if (mode === 'idle') return;
    var dx = ev.movementX || 0, dy = ev.movementY || 0;
    if (locked) {
      if (!tween) { cam.yaw -= dx * 0.0022; cam.pitch = clamp(cam.pitch - dy * 0.0022, -1.35, 1.35); }
      return;
    }
    setNdcFromEvent(ev);
    if (drag) {
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (tween) return;
      if (mode === 'overview') {
        orbit.az -= dx * 0.005;
        orbit.el = clamp(orbit.el + dy * 0.005, 0.25, 1.4);
      } else if (drag.moved > 4) {
        cam.yaw += dx * 0.003;
        cam.pitch = clamp(cam.pitch + dy * 0.003, -1.35, 1.35);
      }
    }
  });
  window.addEventListener('mouseup', function (ev) {
    if (!drag) return;
    var wasClick = drag.moved < 5;
    drag = null;
    if (wasClick && ev.target === canvas) handleClick(ev);
  });
  canvas.addEventListener('wheel', function (ev) {
    if (mode !== 'overview') return;
    ev.preventDefault();
    orbit.dist = clamp(orbit.dist + ev.deltaY * 0.03, ORB.min, ORB.max);
  }, { passive: false });

  function handleClick(ev) {
    if (mode === 'sitting') return;
    if (!locked) setNdcFromEvent(ev);
    if (carrying) {
      var seat = pickSeat();
      if (seat) { sitDown(seat); return; }
    }
    if (pickExit()) { leaveLibrary(); return; }
    var target = pickShelf();
    if (returning && target && target === returning.shelf) { returnBook(target); return; }
    if (mode === 'walk') {
      if (target) browseShelf(target); else if (!locked) { select(null); lockPointer(); }
      return;
    }
    var shelf = target;
    if (shelf) {
      if (selected !== shelf) select(shelf, mode === 'glide');
      return;
    }
    if (mode === 'glide') {
      var p = pickFloor();
      if (p) {
        select(null);
        var dest = new THREE.Vector3(p.x, EYE, p.z);
        room.collide(dest);
        flyTo(dest, cam.yaw, 0, 0.9);
      }
    } else select(null);
  }

  document.addEventListener('pointerlockchange', function () {
    locked = document.pointerLockElement === canvas;
    document.body.classList.toggle('locked', locked);
    if (locked) select(null);
    ndc.set(0, 0);
    updateHint();
  });

  window.addEventListener('keydown', function (ev) {
    if (!$('picker').hidden) {
      var pick = { Digit1: 'walk', Digit2: 'glide', Digit3: 'overview' }[ev.code];
      if (pick) choose(pick);
      return;
    }
    if (mode === 'sitting') return;
    if (!$('carry').hidden) { if (ev.code === 'Escape' || ev.code === 'Enter') carryGo(); return; }
    keys[ev.code] = true;
    if (ev.code === 'KeyM') showPicker();
    if ((ev.code === 'KeyE' || ev.code === 'Enter') && carrying && hoveredSeat && locked) { sitDown(hoveredSeat); return; }
    if (ev.code === 'Escape' && selected && !locked) select(null);
    if ((ev.code === 'KeyE' || ev.code === 'Enter') && mode === 'walk' && locked) {
      if (hoverExit) leaveLibrary();
      else if (hovered && returning && hovered === returning.shelf) returnBook(hovered);
      else if (hovered) browseShelf(hovered);
    }
    if (ev.code.indexOf('Arrow') === 0 || ev.code === 'Space') ev.preventDefault();
  });
  window.addEventListener('keyup', function (ev) { keys[ev.code] = false; });
  window.addEventListener('blur', function () { keys = {}; });

  /* --------------------------------------------------------- the picker */
  var lastMode = store(true, MODE_KEY);
  function lockPointer() {      // if the browser refuses, the user can still drag to look
    try {
      var p = canvas.requestPointerLock && canvas.requestPointerLock();
      if (p && p.catch) p.catch(function () {});
    } catch (e) { /* ignore */ }
  }
  function choose(m) {
    setMode(m);
    if (m === 'walk') lockPointer();
  }
  function showPicker() {
    if (document.pointerLockElement) document.exitPointerLock();
    $('picker').hidden = false;
    var items = document.querySelectorAll('.mode');
    for (var i = 0; i < items.length; i++) items[i].classList.toggle('last', items[i].dataset.mode === lastMode);
    $('pickerNote').textContent = lastMode ? 'Last time you chose: ' + ({ walk: 'Walk around', glide: 'Click to glide', overview: "Bird's-eye view" }[lastMode] || '') : '';
    var first = document.querySelector('.mode[data-mode="' + (lastMode || 'walk') + '"]');
    if (first) first.focus();
    mode = 'idle';
    document.body.dataset.mode = 'idle';
    setCeiling(true);
    select(null);
    flyTo(room.idle.pos, room.idle.yaw, room.idle.pitch, 1.2);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.mode'), function (b) {
    b.addEventListener('click', function () { lastMode = b.dataset.mode; choose(b.dataset.mode); });
  });
  $('changeMode').addEventListener('click', showPicker);

  // the section list works in every mode
  buildList(function (section) {
    var shelf = shelfOf[section.id];
    if (!shelf) { showCard(section); return; }
    if (document.pointerLockElement) document.exitPointerLock();
    select(shelf, mode !== 'overview');
  });

  /* ------------------------------------- carry the book and find a seat */
  // Choosing a course hands you its book; sit in any free seat to start reading.
  var carrying = null, hoveredSeat = null;
  scene.add(camera);                       // so the book in your hand moves with the camera
  var hand = new THREE.Group();
  hand.visible = false;
  camera.add(hand);
  var halfL = new THREE.Group(), halfR = new THREE.Group();
  hand.add(halfL); hand.add(halfR);
  var pagesMat = new THREE.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.9, map: (function () {
    var c = document.createElement('canvas'); c.width = 128; c.height = 180;
    var g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 180);
    g.fillStyle = 'rgba(60,50,40,0.45)';                 // lines of "text" and a little code block
    for (var y = 22; y < 160; y += 9) if ((y / 9) % 6 !== 3) g.fillRect(16, y, 80 + ((y * 37) % 18), 2.5);
    g.fillStyle = 'rgba(160,113,75,0.18)'; g.fillRect(14, 70, 100, 30);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  })() });
  var coverMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  [[halfL, -1], [halfR, 1]].forEach(function (h) {
    // box faces: +x, -x, +y (pages), -y (cover), +z, -z
    var m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.018, 0.21), [pagesMat, pagesMat, pagesMat, coverMat, pagesMat, pagesMat]);
    m.position.x = h[1] * 0.075;
    h[0].add(m);
  });
  var HAND_CLOSED = { pos: new THREE.Vector3(0.34, -0.3, -0.85), rot: new THREE.Euler(0.25, 1.25, 0.15) };
  var HAND_OPEN = { pos: new THREE.Vector3(0, -0.22, -0.5), rot: new THREE.Euler(0.95, 0, 0) };
  var handAnim = null;
  function setHand(k) {          // 0 = closed book held at your side, 1 = open in front of you
    hand.position.lerpVectors(HAND_CLOSED.pos, HAND_OPEN.pos, k);
    hand.rotation.set(HAND_CLOSED.rot.x + (HAND_OPEN.rot.x - HAND_CLOSED.rot.x) * k,
      HAND_CLOSED.rot.y + (HAND_OPEN.rot.y - HAND_CLOSED.rot.y) * k,
      HAND_CLOSED.rot.z + (HAND_OPEN.rot.z - HAND_CLOSED.rot.z) * k);
    halfL.rotation.z = -Math.PI / 2 + (Math.PI / 2 - 0.14) * k;
    halfR.rotation.z = Math.PI / 2 - (Math.PI / 2 - 0.14) * k;
  }
  function coverTexture(course) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 360;
    var g = c.getContext('2d');
    g.fillStyle = cssColor(course.color || 0xa0714b); g.fillRect(0, 0, 256, 360);
    g.translate(0, 360); g.rotate(-Math.PI / 2);          // the cover is seen sideways in the hand
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 238, 360, 18);
    g.fillStyle = '#1d1a16'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '800 92px system-ui, sans-serif'; g.fillText(course.badge || '', 180, 105);
    g.font = '600 28px Georgia, serif'; g.fillText(course.title, 180, 190);
    var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
    return t;
  }

  var centre = new THREE.Vector2(0, 0);
  function pickExit() {
    ray.setFromCamera(locked ? centre : ndc, camera);
    var hits = ray.intersectObject(room.exitHit, false);
    if (!hits.length) return false;
    var shelfHits = ray.intersectObjects(hitMeshes, false);      // a shelf in front of the door wins
    if (shelfHits.length && shelfHits[0].distance < hits[0].distance) return false;
    return !(mode === 'walk' && hits[0].distance > 25);
  }
  function pickSeat() {
    ray.setFromCamera(locked ? centre : ndc, camera);
    var hits = ray.intersectObjects(room.seatHits, false);
    if (!hits.length) return null;
    if (mode === 'walk' && hits[0].distance > 14) return null;
    return hits[0].object.userData.seat;
  }

  startCarry = function (course) {
    carrying = course;
    if (document.pointerLockElement) document.exitPointerLock();
    select(null);
    coverMat.map = coverTexture(course); coverMat.needsUpdate = true;
    hand.visible = true; setHand(0);
    room.setSeatsVisible(true);
    $('carryTitle').textContent = course.title;
    $('carryBadge').textContent = course.badge || '';
    $('carryBook').setAttribute('fill', cssColor(course.color || 0xa0714b));
    $('chipText').innerHTML = '';
    $('chipText').appendChild(document.createTextNode('\uD83D\uDCD6 Carrying '));
    $('chipText').appendChild(el('strong', '', course.title));
    $('chipText').appendChild(document.createTextNode(' \u00B7 find a free seat'));
    $('carry').hidden = false;
    $('carryGo').focus();
    document.body.classList.add('carrying');
    updateHint();
  };
  function carryGo() {
    $('carry').hidden = true;
    if (mode === 'idle') setMode(lastMode || 'glide');
    else if (mode === 'walk') lockPointer();
    updateHint();
  }
  function putBack() {
    carrying = null;
    hand.visible = false;
    room.setSeatsVisible(false);
    $('carry').hidden = true;
    document.body.classList.remove('carrying');
    updateHint();
  }
  $('carryGo').addEventListener('click', carryGo);
  $('carrySkip').addEventListener('click', function () { var c = carrying; putBack(); saveHolding(c, -1); goToCourse(c); });
  $('chipCancel').addEventListener('click', putBack);

  // walk up to the seat, turn round, sit down, open the book, then go to the course
  function sitDown(seat) {
    var course = carrying;
    if (!course) return;
    mode = 'sitting';
    document.body.dataset.mode = 'sitting';
    if (document.pointerLockElement) document.exitPointerLock();
    select(null);
    setCeiling(true);
    room.setSeatsVisible(false);
    room.setSeatHover(null);
    var d = seat.dir;
    var approach = new THREE.Vector3(seat.pos.x + d.x * 1.0, EYE, seat.pos.z + d.z * 1.0);
    var faceSeat = Math.atan2(d.x, d.z), faceOut = Math.atan2(-d.x, -d.z);
    var eye = new THREE.Vector3(seat.pos.x - d.x * 0.08, seat.pos.y + 0.68, seat.pos.z - d.z * 0.08);
    var dur = clamp(cam.pos.distanceTo(approach) / 4, 0.9, 2.6);
    flyTo(approach, faceSeat, -0.3, dur, function () {
      flyTo(approach, faceOut, -0.05, 0.85, function () {
        flyTo(eye, faceOut, -0.36, 1.1, function () {
          handAnim = { t: 0, dur: REDUCED ? 0.01 : 0.9, from: 0, to: 1 };
          saveHolding(course, seat.index);
          setTimeout(function () { goToCourse(course); }, REDUCED ? 100 : 1300);
        });
      });
    });
    updateHint();
  }

  /* ---------------------------------------- returning a book to its shelf */
  var bookAnim = null, hoverExit = false, exitGlow = 0;
  function setReturning(info) {
    returning = info;
    room.setReturnTarget(info ? info.shelf : null);
    document.body.classList.toggle('returning', !!info);
    if (info) {
      coverMat.map = coverTexture(info.course); coverMat.needsUpdate = true;
      hand.visible = true; setHand(0);
      $('chipText').innerHTML = '';
      $('chipText').appendChild(document.createTextNode('↩ Returning '));
      $('chipText').appendChild(el('strong', '', info.course.title));
      $('chipText').appendChild(document.createTextNode(' · take it to shelf ' + num(info.number)));
    }
    updateHint();
  }
  function stepBookAnim(dt) {
    var a = bookAnim;
    a.t += dt;
    var k = Math.min(1, a.t / a.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    hand.position.lerpVectors(a.fp, a.tp, e);
    hand.quaternion.slerpQuaternions(a.fq, a.tq, e);
    if (a.fo !== undefined) setHalves(a.fo + (a.to - a.fo) * e);
    if (k >= 1) { bookAnim = null; if (a.done) a.done(); }
  }
  function setHalves(k) {
    halfL.rotation.z = -Math.PI / 2 + (Math.PI / 2 - 0.14) * k;
    halfR.rotation.z = Math.PI / 2 - (Math.PI / 2 - 0.14) * k;
  }
  function returnBook(shelf) {
    var info = returning;
    var keepMode = mode;
    mode = 'sitting';
    document.body.dataset.mode = 'sitting';
    if (document.pointerLockElement) document.exitPointerLock();
    select(null);
    setCeiling(true);
    var v = shelf.returnView;
    flyTo(v.pos, v.yaw, v.pitch, clamp(cam.pos.distanceTo(v.pos) / 4, 0.8, 2.4), function () {
      // take the book out of your hand and slide it, spine out, into the shelf
      camera.updateMatrixWorld(true);
      scene.attach(hand);
      var face = shelf.face, up = new THREE.Vector3(0, 1, 0);
      var ly = face.clone().negate(), lz = up, lx = new THREE.Vector3().crossVectors(ly, lz);
      var tq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lx, ly, lz));
      bookAnim = { t: 0, dur: REDUCED ? 0.01 : 1.1, fp: hand.position.clone(), tp: shelf.returnSpot.clone(),
        fq: hand.quaternion.clone(), tq: tq, done: function () {
          bookAnim = { t: 0, dur: REDUCED ? 0.01 : 0.55, fp: hand.position.clone(), tp: shelf.returnSpot.clone().addScaledVector(face, -0.16),
            fq: tq.clone(), tq: tq, done: function () {
              hand.visible = false;
              camera.add(hand); setHand(0);
              clearHolding();
              setReturning(null);
              toast(info.course.title + ' is back on shelf ' + num(info.number) + '. You can choose any book now.');
              mode = keepMode === 'sitting' ? 'glide' : keepMode;
              document.body.dataset.mode = mode;
              updateHint();
            } };
        } };
    });
    updateHint();
  }

  /* --------------------------------------------- leaving through the door */
  var doorAnim = null;
  function leaveLibrary() {
    if (returning) { toast('Please return ' + returning.course.title + ' to shelf ' + num(returning.number) + ' before you leave.'); return; }
    if (carrying) { toast('Put ' + carrying.title + ' back first (button at the top).'); return; }
    mode = 'sitting';
    document.body.dataset.mode = 'sitting';
    if (document.pointerLockElement) document.exitPointerLock();
    select(null);
    setCeiling(true);
    var v = room.exitView;
    flyTo(v.pos, v.yaw, v.pitch, clamp(cam.pos.distanceTo(v.pos) / 4.5, 0.8, 2.6), function () {
      doorAnim = { t: 0, dur: REDUCED ? 0.01 : 0.9, dir: 1, done: function () {
        flyTo(room.exitOut, v.yaw, 0, REDUCED ? 0.01 : 1.2, function () {
          $('fade').classList.add('on');
          setTimeout(function () {
            room.openDoors(0);
            cam.pos.copy(room.idle.pos); cam.yaw = room.idle.yaw; cam.pitch = room.idle.pitch;
            showPicker();                                   // the welcome hall
            $('fade').classList.remove('on');
          }, REDUCED ? 0 : 500);
        });
      } };
    });
    updateHint();
  }

  /* ----------------------------------------- coming back from a course */
  function startReturnFlow() {
    var hold = readHolding();
    var info = hold && findCourse(hold.course);
    if (!info) { clearHolding(); return false; }
    info.shelf = shelfOf[info.section.id];
    if (!info.shelf) { clearHolding(); return false; }
    setReturning(info);
    var fromCourse = /[?&]return\b/.test(location.search);
    try { if (fromCourse) history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
    if (!fromCourse) return false;                    // opened another way: show the welcome screen first
    var m = lastMode === 'walk' ? 'walk' : 'glide';
    $('picker').hidden = true;
    var seat = hold.seat >= 0 ? room.freeSeats[hold.seat] : null;
    $('fade').classList.add('on');
    if (!seat) {
      cam.pos.copy(room.spawn.pos); cam.yaw = room.spawn.yaw; cam.pitch = 0;
      mode = m; document.body.dataset.mode = m; updateHint();
      setTimeout(function () { $('fade').classList.remove('on'); }, 60);
      return true;
    }
    // you are still in your seat with the book open: close it and stand up
    var d = seat.dir, faceOut = Math.atan2(-d.x, -d.z);
    cam.pos.set(seat.pos.x - d.x * 0.08, seat.pos.y + 0.68, seat.pos.z - d.z * 0.08);
    cam.yaw = faceOut; cam.pitch = -0.36;
    mode = 'sitting'; document.body.dataset.mode = 'sitting';
    setHand(1);
    setTimeout(function () { $('fade').classList.remove('on'); }, 60);
    setTimeout(function () {
      handAnim = { t: 0, dur: REDUCED ? 0.01 : 0.8, from: 1, to: 0 };
      setTimeout(function () {
        var stand = new THREE.Vector3(seat.pos.x + d.x * 1.0, EYE, seat.pos.z + d.z * 1.0);
        room.collide(stand);
        flyTo(stand, faceOut, 0, REDUCED ? 0.01 : 1.4, function () {
          mode = m; document.body.dataset.mode = m;
          setCeiling(true);
          updateHint();
          toast('Take ' + info.course.title + ' back to shelf ' + num(info.number) + ' · ' + (info.section.short || info.section.title));
        });
      }, REDUCED ? 0 : 900);
    }, REDUCED ? 0 : 700);
    return true;
  }

  /* ------------------------------------------------------------- loop */
  var clock = new THREE.Clock();
  var fwd = new THREE.Vector3(), rgt = new THREE.Vector3();

  function update(dt, t) {
    if (tween) {
      tween.t += dt;
      var k = Math.min(1, tween.t / tween.dur);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      cam.pos.lerpVectors(tween.fp, tween.tp, e);
      cam.yaw = tween.fy + (tween.ty - tween.fy) * e;
      cam.pitch = tween.fpi + (tween.tpi - tween.fpi) * e;
      if (k >= 1) { var done = tween.done; tween = null; if (done) done(); }
    } else if (mode === 'idle') {
      cam.yaw = room.idle.yaw + Math.sin(t * 0.15) * 0.25;
      cam.pitch = room.idle.pitch;
      cam.pos.copy(room.idle.pos);
    } else if (mode === 'overview') {
      var o = orbitPose();
      cam.pos.copy(o.pos); cam.yaw = o.yaw; cam.pitch = o.pitch;
    } else if (mode === 'walk') {
      var mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      var mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      if (mx || mz) {
        var speed = (keys.ShiftLeft || keys.ShiftRight ? 9 : 4.8) * dt;
        fwd.set(-Math.sin(cam.yaw), 0, -Math.cos(cam.yaw));
        rgt.set(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw));
        cam.pos.addScaledVector(fwd, mz * speed).addScaledVector(rgt, mx * speed);
        room.collide(cam.pos);                          // walls and furniture
        cam.pos.y = EYE + Math.sin(t * 9) * 0.02;
      }
    }
    applyCamera();
    if (doorAnim) {
      doorAnim.t += dt;
      var dk = Math.min(1, doorAnim.t / doorAnim.dur);
      room.openDoors(dk < 0.5 ? 2 * dk * dk : 1 - Math.pow(-2 * dk + 2, 2) / 2);
      if (dk >= 1) { var dd = doorAnim.done; doorAnim = null; if (dd) dd(); }
    }

    // what is under the cursor (or the crosshair)?
    var active = mode !== 'idle' && mode !== 'sitting';
    hovered = active ? pickShelf() : null;
    hoveredSeat = (carrying && active) ? pickSeat() : null;
    hoverExit = active && !hoveredSeat && pickExit();
    if (hoverExit) hovered = null;
    room.setSeatHover(hoveredSeat);
    exitGlow += ((hoverExit ? 1 : 0) - exitGlow) * Math.min(1, dt * 10);
    room.setExitGlow(exitGlow);
    var aim = $('aim');
    if (hoverExit) {
      if (locked) { aim.hidden = false; aim.textContent = 'Exit  ·  back to the welcome hall'; } else aim.hidden = true;
      canvas.style.cursor = 'pointer';
    } else if (hoveredSeat) {
      if (locked) { aim.hidden = false; aim.textContent = 'Free seat  ·  click to sit and read'; } else aim.hidden = true;
      canvas.style.cursor = 'pointer';
    } else if (hovered) {
      if (locked) {
        aim.hidden = false;
        aim.textContent = (returning && hovered === returning.shelf)
          ? 'Return ' + returning.course.title + ' here  ·  click'
          : num(hovered.number) + '  ' + hovered.section.title + '  ·  click to browse';
      } else aim.hidden = true;
      canvas.style.cursor = 'pointer';
    } else {
      aim.hidden = true;
      canvas.style.cursor = mode === 'idle' ? 'default' : (drag ? 'grabbing' : 'grab');
    }

    shelves.forEach(function (s) {
      var target = (s === hovered || s === selected) ? 1 : 0;
      if (returning && s === returning.shelf) target = Math.max(target, 0.55 + 0.45 * Math.sin(t * 3));
      s.glow += (target - s.glow) * Math.min(1, dt * 10);
      s.setGlow(s.glow);
    });
    if (handAnim) {
      handAnim.t += dt;
      var hk = Math.min(1, handAnim.t / handAnim.dur);
      var he = hk < 0.5 ? 2 * hk * hk : 1 - Math.pow(-2 * hk + 2, 2) / 2;
      setHand(handAnim.from + (handAnim.to - handAnim.from) * he);
      if (hk >= 1) handAnim = null;
    } else if (bookAnim) {
      stepBookAnim(dt);
    } else if ((carrying || returning) && mode !== 'sitting') {
      hand.position.y = HAND_CLOSED.pos.y + Math.sin(t * 2.2) * 0.006;   // a gentle sway while you walk
    }
    var viewer = (mode !== 'idle' && mode !== 'overview' && insideRoom(cam.pos) && cam.pos.y < 3) ? cam.pos : null;
    room.update(t, dt, viewer);
  }

  function frame() {
    requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), 0.05);
    update(dt, clock.elapsedTime);
    renderer.render(scene, camera);
  }

  applyCamera();
  if (!startReturnFlow()) showPicker();
  frame();

  // handy for testing from the browser console
  function jump(x, y, z, yaw, pitch) {
    tween = null; cam.pos.set(x, y, z); cam.yaw = yaw; cam.pitch = pitch || 0;
    applyCamera(); renderer.render(scene, camera);
  }
  window.__library = { setMode: setMode, select: select, jump: jump, shelves: shelves, camera: camera, cam: cam, renderer: renderer, scene: scene, orbit: orbit };
})();
