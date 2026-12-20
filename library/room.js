/*
 * room.js: builds the bright Japandi library hall for the Code Library.
 *
 *   var room = buildLibraryRoom(THREE, renderer, sections);
 *
 * A large, light room: oak floor and shelves, warm plaster walls, a tall arched
 * window onto a garden, boucle armchairs, wool rugs, paper lanterns, a stone
 * fireplace and a long reading table. One bookshelf per section (18 slots).
 *
 * Every texture is drawn with <canvas> at start-up, so there are no image files
 * and it works offline. The previous dark room is kept in archive/room-classic.js.
 */
(function () {
  'use strict';

  function seeded(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  window.buildLibraryRoom = function (THREE, renderer, sections) {
    var HW = 22, HD = 16, WALL_H = 7.6, EYE = 1.7;
    var rnd = seeded(31);
    var aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    var scene = new THREE.Scene();
    var AIR = 0xf2ece3;
    scene.background = new THREE.Color(AIR);
    scene.fog = new THREE.Fog(AIR, 50, 140);

    var ceilingParts = [], hitMeshes = [], shelves = [], colliders = [], animated = [];

    /* ============================================================ helpers */
    function canvasTex(w, h, draw, rx, ry, isColor) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx || 1, ry || 1);
      if (isColor !== false) t.encoding = THREE.sRGBEncoding;
      t.anisotropy = aniso;
      return t;
    }
    function sameCanvas(tex, rx, ry, isColor) {      // a second texture from the same picture
      var t = new THREE.CanvasTexture(tex.image);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      if (isColor) t.encoding = THREE.sRGBEncoding;
      t.anisotropy = aniso;
      return t;
    }
    function speckle(g, w, h, count, alpha) {
      for (var i = 0; i < count; i++) {
        g.fillStyle = rnd() < 0.6 ? 'rgba(80,55,30,' + alpha + ')' : 'rgba(255,250,240,' + alpha * 0.8 + ')';
        g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
      }
    }
    // light oak grain inside a rectangle
    function grain(g, x, y, w, h, hue, sat, light, vertical) {
      g.save();
      g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = 'hsl(' + hue + ',' + sat + '%,' + light + '%)';
      g.fillRect(x, y, w, h);
      var span = vertical ? w : h, lines = Math.max(6, Math.floor(span / 2.2));
      for (var i = 0; i < lines; i++) {
        var a = 0.03 + rnd() * 0.09, dark = rnd() < 0.7;
        g.strokeStyle = dark ? 'rgba(120,78,38,' + a + ')' : 'rgba(255,246,228,' + a * 0.8 + ')';
        g.lineWidth = 0.5 + rnd() * 1.6;
        var off = rnd() * span, amp = 0.5 + rnd() * 3, freq = 0.003 + rnd() * 0.015, ph = rnd() * 6.28;
        var len = vertical ? h : w;
        g.beginPath();
        for (var s = 0; s <= len; s += 6) {
          var o = off + Math.sin(s * freq + ph) * amp * 0.3
            + Math.sin(s * 0.016 + off * 0.036) * 4 + Math.sin(s * 0.006 + off * 0.024) * 7;
          if (vertical) { if (s === 0) g.moveTo(x + o, y + s); else g.lineTo(x + o, y + s); }
          else { if (s === 0) g.moveTo(x + s, y + o); else g.lineTo(x + s, y + o); }
        }
        g.stroke();
      }
      g.restore();
    }
    function std(p) { return new THREE.MeshStandardMaterial(p); }
    function mesh(geo, mat, x, y, z, parent, shadow) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
      (parent || scene).add(m);
      return m;
    }
    function box(w, h, d, mat, x, y, z, parent, shadow) { return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent, shadow); }
    function cyl(rt, rb, h, mat, x, y, z, parent, seg) { return mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 24), mat, x, y, z, parent); }
    function rect(minX, maxX, minZ, maxZ) { colliders.push({ minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ }); }
    function around(x, z, r) { rect(x - r, x + r, z - r, z + r); }
    function faceTo(x, z, tx, tz) { return Math.atan2(tx - x, tz - z); }
    // every place you can sit: an empty marker on the seat, facing the way a sitter faces (+z)
    var seatList = [];
    // front = distance from the marker to the seat's front edge; lounge = soft, deep seat
    function seatAt(g, x, y, z, table, front, lounge, ownLaptop) {
      var o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o);
      seatList.push({ obj: o, table: table || 0, front: front || 0.25, lounge: !!lounge, ownLaptop: !!ownLaptop, taken: false });
    }
    function group(x, y, z, ry, parent) {
      var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; (parent || scene).add(g); return g;
    }

    // soft rounded block (cushions, upholstered chairs): a rounded rectangle extruded with a bevel
    var softCache = {};
    function softGeo(w, h, d, r) {
      r = Math.min(r, w / 2 - 0.005, h / 2 - 0.005, d / 2 - 0.005);
      var key = [w, h, d, r].join(',');
      if (softCache[key]) return softCache[key];
      var iw = w - 2 * r, ih = h - 2 * r, cr = Math.min(r * 0.6, iw / 2, ih / 2), s = new THREE.Shape();
      s.moveTo(-iw / 2 + cr, -ih / 2);
      s.lineTo(iw / 2 - cr, -ih / 2); s.quadraticCurveTo(iw / 2, -ih / 2, iw / 2, -ih / 2 + cr);
      s.lineTo(iw / 2, ih / 2 - cr); s.quadraticCurveTo(iw / 2, ih / 2, iw / 2 - cr, ih / 2);
      s.lineTo(-iw / 2 + cr, ih / 2); s.quadraticCurveTo(-iw / 2, ih / 2, -iw / 2, ih / 2 - cr);
      s.lineTo(-iw / 2, -ih / 2 + cr); s.quadraticCurveTo(-iw / 2, -ih / 2, -iw / 2 + cr, -ih / 2);
      var geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 5 });
      geo.translate(0, 0, -(d - 2 * r) / 2);
      geo.computeVertexNormals();
      softCache[key] = geo;
      return geo;
    }
    function soft(w, h, d, r, mat, x, y, z, parent) { return mesh(softGeo(w, h, d, r), mat, x, y, z, parent); }

    /* soft round glow for bulbs, lanterns and flames (a cheap "bloom") */
    var glowTex = canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
      gr.addColorStop(0.6, 'rgba(255,255,255,0.08)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    function glow(color, size, opacity, x, y, z, parent) {
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.scale.set(size, size, 1);
      s.position.set(x, y, z);
      (parent || scene).add(s);
      return s;
    }
    /* soft shadow patch under furniture so it sits on the floor */
    var contactTex = canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
      gr.addColorStop(0, 'rgba(70,48,28,0.5)'); gr.addColorStop(0.6, 'rgba(70,48,28,0.22)'); gr.addColorStop(1, 'rgba(70,48,28,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    var contactMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    function contact(w, d, x, z, rotY) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), contactMat);
      m.rotation.set(-Math.PI / 2, 0, rotY || 0);
      m.position.set(x, 0.014, z);
      m.userData.noMerge = true;
      scene.add(m);
    }

    /* ======================================================== environment */
    // A simple bright copy of the room rendered into a reflection/ambient map.
    // It gives every surface soft daylight from the window side, like a real room.
    (function () {
      var env = new THREE.Scene();
      function panel(w, h, d, r, g2, b, x, y, z, side) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g2, b), side: side || THREE.FrontSide }));
        m.position.set(x, y, z); env.add(m);
      }
      panel(44, 7.6, 32, 0.49, 0.47, 0.45, 0, 3.8, 0, THREE.BackSide);   // walls and ceiling
      panel(44, 0.05, 32, 0.32, 0.24, 0.16, 0, 0.03, 0);                 // oak floor
      panel(0.2, 6.4, 7, 4.5, 5.1, 6.2, -21.8, 3.8, 2.5);              // the big window
      panel(0.2, 3, 30, 0.48, 0.54, 0.62, -21.8, 5.5, 0);                 // daylight spill along that wall
      panel(2, 0.2, 2, 3.0, 2.4, 1.7, 0, 7.4, -7.5);                     // chandelier
      panel(1.4, 0.2, 1.4, 2.4, 2.0, 1.5, 0, 7.4, 3.5);                  // lanterns
      panel(1.4, 0.2, 1.4, 2.4, 2.0, 1.5, 10, 7.4, 5);
      var pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(env, 0.035).texture;
      pmrem.dispose();
    })();

    /* ============================================================ textures */
    var floorRoughCanvas = null;
    var floorTex = canvasTex(1024, 1024, function (g, w, h) {
      var rc = document.createElement('canvas'); rc.width = w; rc.height = h;
      var rg = rc.getContext('2d');
      rg.fillStyle = 'rgb(130,130,130)'; rg.fillRect(0, 0, w, h);
      var rows = 8, rh = h / rows;
      for (var r = 0; r < rows; r++) {
        var x = -rnd() * 500;
        while (x < w) {
          var len = 420 + rnd() * 520;
          grain(g, x, r * rh, len, rh, 25 + rnd() * 5, 35 + rnd() * 8, 49 + rnd() * 10, false);
          var rv = 120 + rnd() * 30;
          rg.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')'; rg.fillRect(x, r * rh, len, rh);
          g.fillStyle = 'rgba(110,75,45,0.45)'; g.fillRect(x, r * rh, 2, rh);
          rg.fillStyle = 'rgb(220,220,220)'; rg.fillRect(x, r * rh, 2, rh);
          x += len;
        }
        g.fillStyle = 'rgba(110,75,45,0.5)'; g.fillRect(0, r * rh, w, 2);
        rg.fillStyle = 'rgb(225,225,225)'; rg.fillRect(0, r * rh, w, 2);
      }
      speckle(g, w, h, 6000, 0.04);
      floorRoughCanvas = rc;
    }, (HW * 2) / 2.4, (HD * 2) / 2.4);
    var floorRough = new THREE.CanvasTexture(floorRoughCanvas);
    floorRough.wrapS = floorRough.wrapT = THREE.RepeatWrapping;
    floorRough.repeat.copy(floorTex.repeat);

    function oakTex(vertical, light) {
      return canvasTex(512, 512, function (g, w, h) {
        grain(g, 0, 0, w, h, 26, 41, light, vertical);
        speckle(g, w, h, 2000, 0.035);
      });
    }
    var oakH = oakTex(false, 55), oakV = oakTex(true, 54), oakDarkTex = oakTex(false, 35);

    var plasterTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 170; i++) {
        var x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 90;
        var gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, rnd() < 0.5 ? 'rgba(150,120,90,0.04)' : 'rgba(255,255,255,0.06)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      speckle(g, w, h, 2500, 0.025);
    }, 0.25, 0.25);

    var boucleTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 3200; i++) {
        g.strokeStyle = 'rgba(90,70,50,' + (0.05 + rnd() * 0.1) + ')'; g.lineWidth = 1;
        g.beginPath(); g.arc(rnd() * w, rnd() * h, 1.5 + rnd() * 2.5, 0, Math.PI * 2); g.stroke();
      }
    }, 5, 5);
    var boucleBump = sameCanvas(boucleTex, 5, 5, false);

    var woolTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (var y = 0; y < h; y += 8) for (var x = 0; x < w; x += 6) {
        var ox = (y / 8) % 2 ? 3 : 0;
        g.fillStyle = 'rgba(110,85,60,' + (0.08 + rnd() * 0.08) + ')';
        g.beginPath(); g.ellipse(x + ox, y + 4, 2.6, 3.6, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.5)';
        g.beginPath(); g.ellipse(x + ox - 0.6, y + 3, 1.2, 1.8, 0, 0, Math.PI * 2); g.fill();
      }
    });
    function woolMat(color, w, d) {
      var t = sameCanvas(woolTex, w / 0.5, d / 0.5, true);
      return std({ color: color, map: t, bumpMap: sameCanvas(woolTex, w / 0.5, d / 0.5, false), bumpScale: 0.01, roughness: 1, envMapIntensity: 0.8 });
    }

    var stoneTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 30; i++) {
        g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '170,150,120' : '255,250,240') + ',' + (0.05 + rnd() * 0.06) + ')';
        g.fillRect(0, rnd() * h, w, 2 + rnd() * 14);
      }
      for (var p = 0; p < 900; p++) { g.fillStyle = 'rgba(120,100,80,' + (0.1 + rnd() * 0.2) + ')'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1); }
    }, 1, 1);

    // Sky above the garden.
    var skyTex = canvasTex(1024, 512, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#b9d2e6'); gr.addColorStop(0.55, '#dfe9ee'); gr.addColorStop(0.85, '#f4f1e6'); gr.addColorStop(1, '#f6efe0');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.filter = 'blur(14px)';
      for (var c = 0; c < 14; c++) {
        g.fillStyle = 'rgba(255,255,255,' + (0.45 + rnd() * 0.35) + ')';
        g.beginPath(); g.ellipse(rnd() * w, 40 + rnd() * h * 0.45, 60 + rnd() * 110, 14 + rnd() * 20, 0, 0, Math.PI * 2); g.fill();
      }
      g.filter = 'none';
    });
    var grassTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#93ad78'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 2600; i++) {
        g.strokeStyle = rnd() < 0.5 ? 'rgba(70,100,50,0.35)' : 'rgba(200,220,160,0.3)';
        var x = rnd() * w, y = rnd() * h;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 3 - rnd() * 4); g.stroke();
      }
    }, 105, 30);

    var flameTex = canvasTex(128, 256, function (g) {
      var gr = g.createRadialGradient(64, 200, 4, 64, 170, 120);
      gr.addColorStop(0, 'rgba(255,250,220,1)');
      gr.addColorStop(0.2, 'rgba(255,200,90,0.95)');
      gr.addColorStop(0.5, 'rgba(255,120,40,0.6)');
      gr.addColorStop(1, 'rgba(160,40,0,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(64, 10);
      g.bezierCurveTo(110, 110, 120, 200, 64, 250);
      g.bezierCurveTo(8, 200, 18, 110, 64, 10);
      g.fill();
    });

    function artTex(kind) {
      return canvasTex(512, 640, function (g, w, h) {
        g.fillStyle = kind === 1 ? '#e9e1d3' : '#efe8dc'; g.fillRect(0, 0, w, h);
        speckle(g, w, h, 4000, 0.03);
        if (kind === 0) {                                    // an ink circle (enso)
          g.strokeStyle = 'rgba(42,36,31,0.88)'; g.lineCap = 'round';
          for (var k = 0; k < 6; k++) {
            g.lineWidth = 26 - k * 3;
            g.beginPath(); g.arc(w / 2 + k, h * 0.45, 150 - k, 0.35 + k * 0.02, Math.PI * 1.85 - k * 0.04); g.stroke();
          }
        } else if (kind === 1) {                             // earthy shapes
          g.fillStyle = '#b9805e'; g.beginPath(); g.arc(w * 0.42, h * 0.42, 120, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#5c544b'; g.fillRect(w * 0.2, h * 0.62, w * 0.6, 26);
          g.fillStyle = '#c9b89b'; g.beginPath(); g.arc(w * 0.62, h * 0.55, 80, Math.PI, 0); g.fill();
        } else {                                             // grasses
          g.strokeStyle = 'rgba(90,80,65,0.7)'; g.lineWidth = 2;
          for (var s = 0; s < 40; s++) {
            var x = w * 0.3 + rnd() * w * 0.4; g.beginPath(); g.moveTo(x, h * 0.85);
            g.quadraticCurveTo(x + (rnd() - 0.5) * 80, h * 0.5, x + (rnd() - 0.5) * 160, h * (0.18 + rnd() * 0.25)); g.stroke();
          }
        }
      });
    }

    // the painting above the fireplace: Angkor Wat (library/angkor-wat.js), or the ink circle if that file is missing
    function paintingTex() {
      if (!window.LIBRARY_PAINTING) return artTex(0);
      var img = new Image(), t = new THREE.Texture(img);
      t.encoding = THREE.sRGBEncoding;
      t.anisotropy = aniso;
      img.onload = function () { t.needsUpdate = true; };
      img.src = window.LIBRARY_PAINTING;
      return t;
    }

    /* ============================================================ materials */
    var M = {
      floor: std({ map: floorTex, bumpMap: floorRough, bumpScale: -0.003, roughnessMap: floorRough, roughness: 0.79, envMapIntensity: 0.65 }),
      oak: std({ map: oakH, roughness: 0.6 }),
      oakV: std({ map: oakV, roughness: 0.6 }),
      oakDark: std({ map: oakDarkTex, roughness: 0.65 }),
      plaster: std({ color: 0xf1ebe1, map: plasterTex, roughness: 0.95 }),
      plasterWarm: std({ color: 0xe9dfcf, map: plasterTex, roughness: 0.95 }),
      ceiling: std({ color: 0xf7f2ea, emissive: 0xf3e7d4, emissiveIntensity: 0.015, roughness: 1 }),
      boucle: std({ color: 0xeee7da, map: boucleTex, bumpMap: boucleBump, bumpScale: 0.012, roughness: 1 }),
      boucleSand: std({ color: 0xd9cbb4, map: boucleTex, bumpMap: boucleBump, bumpScale: 0.012, roughness: 1 }),
      linen: std({ color: 0xcfc1aa, map: boucleTex, roughness: 1 }),
      stone: std({ map: stoneTex, roughness: 0.75 }),
      soot: std({ color: 0x2b2522, roughness: 1 }),
      frame: std({ color: 0x3b352f, roughness: 0.5, metalness: 0.3 }),
      brass: std({ color: 0xcaa46a, metalness: 1, roughness: 0.32 }),
      paper: std({ color: 0xfbf5ea, emissive: 0xffd9a6, emissiveIntensity: 1.75, roughness: 1 }),
      bulb: new THREE.MeshBasicMaterial({ color: 0xfff0d6 }),
      leaves: [0x7d8f63, 0x6c7f56, 0x90a173, 0x5f7350].map(function (c) { return std({ color: c, roughness: 0.75, side: THREE.DoubleSide }); }),
      bark: std({ color: 0x6d5c4a, roughness: 1 }),
      pampas: std({ color: 0xe6d5b5, roughness: 1 }),
      ceramic: ['#ece6da', '#cdb89d', '#8e7158', '#3e3935', '#b97c5c', '#a7ad98'].map(function (c) { return std({ color: c, roughness: 0.55 }); }),
      screen: new THREE.MeshBasicMaterial({ color: 0x3a3f46 }),
      screenOn: new THREE.MeshBasicMaterial({ color: 0xe4e9ee }),
      led: new THREE.MeshBasicMaterial({ color: 0xffe3bd })
    };

    /* ================================================================ shell */
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), M.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.userData.noMerge = true;
    scene.add(floor);

    var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), M.ceiling);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = WALL_H;
    ceiling.castShadow = true;                      // keeps sunlight to the window only
    scene.add(ceiling); ceilingParts.push(ceiling);

  // Curved metal rings with warm light replace the straight ceiling lattice.
  var ceilingBand = new THREE.MeshStandardMaterial({ color: 0x8a7866, metalness: 0.72, roughness: 0.38 });
  var ceilingGlow = new THREE.MeshBasicMaterial({ color: 0xffe6c2 });
  [3.2, 6.4, 9.6, 12.8, 15.1].forEach(function (r) {
    var band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.085, 8, 128), ceilingBand);
    band.rotation.x = Math.PI / 2; band.scale.x = 1.35;
    band.position.y = WALL_H - 0.10;
    scene.add(band); ceilingParts.push(band);
    var glow = new THREE.Mesh(new THREE.TorusGeometry(r, 0.024, 6, 128), ceilingGlow);
    glow.rotation.x = Math.PI / 2; glow.scale.x = 1.35;
    glow.position.y = WALL_H - 0.19;
    scene.add(glow); ceilingParts.push(glow);

  });
    // walls are shapes in metres so the plaster texture lines up; holes for windows
    var WIN = { c: 2.5, w: 6.8, sill: 0.35, spring: 4.0 };       // the arched window (left wall)
    function wall(len, x, z, ry, hole) {
      var s = new THREE.Shape();
      s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, WALL_H); s.lineTo(-len / 2, WALL_H); s.lineTo(-len / 2, 0);
      if (hole) s.holes.push(hole);
      var m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), M.plaster);
      m.position.set(x, 0, z); m.rotation.y = ry;
      m.castShadow = true; m.receiveShadow = true;
      m.userData.noMerge = true;
      scene.add(m);
      // skirting board
      var sk = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.025), M.oak);
      sk.position.set(x, 0.06, z); sk.rotation.y = ry; sk.translateZ(0.0125); scene.add(sk);
      return m;
    }
    wall(HW * 2, 0, -HD, 0);
    // front wall: two pieces and a lintel, leaving an opening for the doors
    var DOOR_HW = 1.45, DOOR_H = 3.5;
    wall(HW - DOOR_HW, -(DOOR_HW + (HW - DOOR_HW) / 2), HD, Math.PI);
    wall(HW - DOOR_HW, DOOR_HW + (HW - DOOR_HW) / 2, HD, Math.PI);
    (function () {
      var sh = new THREE.Shape();
      sh.moveTo(-DOOR_HW, DOOR_H); sh.lineTo(DOOR_HW, DOOR_H); sh.lineTo(DOOR_HW, WALL_H); sh.lineTo(-DOOR_HW, WALL_H); sh.lineTo(-DOOR_HW, DOOR_H);
      var m = new THREE.Mesh(new THREE.ShapeGeometry(sh), M.plaster);
      m.position.set(0, 0, HD); m.rotation.y = Math.PI; m.receiveShadow = true; m.userData.noMerge = true;
      scene.add(m);
    })();
    wall(HD * 2, HW, 0, -Math.PI / 2);
    // left wall: local x runs toward -z, so the window centre z=WIN.c sits at local x=-WIN.c
    (function () {
      var cx = -WIN.c, hw = WIN.w / 2, hole = new THREE.Path();
      hole.moveTo(cx - hw, WIN.sill); hole.lineTo(cx + hw, WIN.sill); hole.lineTo(cx + hw, WIN.spring);
      hole.absarc(cx, WIN.spring, hw, 0, Math.PI, false);
      hole.lineTo(cx - hw, WIN.sill);
      wall(HD * 2, -HW, 0, Math.PI / 2, hole);
    })();

    /* ============================================================== window */
    (function () {
      var g = group(-HW, 0, 0, Math.PI / 2), cx = -WIN.c, hw = WIN.w / 2, R = hw, T = 0.06, DEPTH = 0.45, trimZ = -DEPTH / 2 + 0.025;
      // Continuous sky and rolling terrain. Keep the garden in the same
      // visibility group as the ceiling so overview can see into the library.
      var garden = group(cx,0,0,0,g);
      ceilingParts.push(garden);
      function outside(geo, params, y) {
        params.fog = false; params.toneMapped = false;
        var obj = new THREE.Mesh(geo,new THREE.MeshBasicMaterial(params));
        obj.position.y = y; garden.add(obj); return obj;
      }
      skyTex.wrapT = THREE.ClampToEdgeWrapping;
      outside(new THREE.SphereGeometry(105,48,24,Math.PI,Math.PI,0,1.75),
        {map:skyTex,side:THREE.BackSide},0);
      // Raise the meadow into distant hills, hiding the horizon below the sky.
      var terrain = new THREE.PlaneGeometry(220,105,220,105);
      terrain.rotateX(-Math.PI/2); terrain.translate(0,-.035,-52.51);
      var lawn=outside(terrain,{map:grassTex,vertexColors:true},0);
      var trunks=[];
      // Pedestrian path across the garden, parallel to the window.
      var pathTex = canvasTex(128, 128, function(c, w, h) {
        c.fillStyle = '#cfc5b4'; c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(112,100,82,0.20)'; c.fillRect(0, 0, 2, h);
        c.fillStyle = 'rgba(255,255,255,0.13)'; c.fillRect(3, 0, 2, h);
      }, 62.5, 1, true);
        var path = outside(new THREE.PlaneGeometry(100, 2.6), {map: pathTex}, -0.02);
        path.rotation.x = -Math.PI / 2; path.position.z = -4.5;


      // Tapered trunk and branch instances, with clusters of individual leaves
      // at the branch tips. A separate seed keeps tree variations local.
      var random=seeded(813), wood=[], leaves=[], up=new THREE.Vector3(0,1,0);
      var leafTex=canvasTex(256,256,function(c) {
        for(var i=0;i<450;i++) {
          var a=random()*6.283, r=Math.sqrt(random())*110;
          var l=42+random()*46;
          c.fillStyle='hsl(75,23%,'+l+'%)';
          c.beginPath(); c.ellipse(128+r*Math.cos(a),128+r*Math.sin(a),4+random()*8,2+random()*4,a+.5,0,6.284); c.fill();
        }
      });
      leafTex.wrapS=leafTex.wrapT=THREE.ClampToEdgeWrapping;
      function crown(p,size,shade) {
        for(var j=0;j<4;j++) {
          var o=new THREE.Object3D();
          o.position.copy(p);
          o.rotation.set(random()*2.7,j*1.57+random(),random()*3);
          o.scale.set(size,size*.84,1);
          leaves.push([o,new THREE.Color(shade).multiplyScalar(.7+random()*.55)]);
        }
      }
      function branch(start,delta,width,depth) {
        var end=start.clone().add(delta), o=new THREE.Object3D();
        o.position.lerpVectors(start,end,.5);
        o.scale.set(width,delta.length()*1.08,width);
        o.quaternion.setFromUnitVectors(up,delta.clone().normalize());
        wood.push([o,new THREE.Color(0x736250).multiplyScalar(.56+random()*.5)]);
        if(!depth) {
          crown(end,1.6+random()*1.35, end.y>7?0xc7dc82:0x91b468);
          return;
        }
        for(var j=0;j<(depth===3?5:3);j++) {
          var a=j*2.4+random()*1.9, d=delta.length()*(.38+random()*.32);
          var v=new THREE.Vector3(Math.cos(a)*d,d*(.4+random()*.6),Math.sin(a)*d);
          if(depth<3) v.addScaledVector(delta,.32);
          branch(end,v,width*.5,depth-1);
        }
      }
      for(var i=0;i<29;i++) {
        var angle=i*2.4, distance=10+random()*29;
        var x=Math.sin(angle)*distance, z=-Math.abs(Math.cos(angle))*distance-6;
        if(i<3) { x=[-5,4,9][i]; z=[-9,-12,-7][i]; }
        trunks.push([x,z]);
        branch(new THREE.Vector3(x,-.1,z),new THREE.Vector3(random()-.5,2.5+random()*2.7,random()-.5),.21+random()*.19,3);
      }
      for(var i=0;i<260;i++) {
        var x=random()*44-22, z=-7.6-random()*2.6;
        if(Math.abs(x+1)<1.4 && z>-5) continue;
        crown(new THREE.Vector3(x,random()*.67,z),.9+random()*.92,0x8fa954);
      }
      var coords=terrain.attributes.position, tones=[];
      for(var i=0;i<coords.count;i++) {
        var x=coords.getX(i), z=coords.getZ(i), dist=Math.hypot(x,z);
        var hill=THREE.MathUtils.smoothstep(dist,39,74);
        coords.setY(i,-.035+hill*(6+2*Math.sin(x*.15)+2*Math.cos(z*.22)));
        var shadow=0;
        trunks.forEach(function(t) {
          var dx=x-t[0], dz=z-t[1];
          shadow+=.53*Math.exp(-.34*(dx*dx+dz*dz))+.46*Math.exp(-.075*(dx*dx+(dz-2)*(dz-2)));
        });
        var v=1.1-Math.min(.79,shadow)+.16*Math.sin(x*2.3)*Math.sin(z*2.4);
        tones.push(v*.93,v,v+.42*hill);
      }
      terrain.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));
      function batch(geo,params,list) {
        params.fog=false; params.toneMapped=false;
        var inst=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial(params),list.length);
        list.forEach(function(entry,i) {
          entry[0].updateMatrix(); inst.setMatrixAt(i,entry[0].matrix); inst.setColorAt(i,entry[1]);
        });
        garden.add(inst);
      }
      batch(new THREE.CylinderGeometry(.53,1,1,7),{},wood);
      batch(new THREE.PlaneGeometry(1,1),{map:leafTex,alphaTest:.42,side:THREE.DoubleSide},leaves);
      // reveal (the thickness of the wall around the opening)
      box(0.08, WIN.spring - WIN.sill, DEPTH, M.oakDark, cx - hw - 0.04, (WIN.sill + WIN.spring) / 2, trimZ, g, false);
      box(0.08, WIN.spring - WIN.sill, DEPTH, M.oakDark, cx + hw + 0.04, (WIN.sill + WIN.spring) / 2, trimZ, g, false);
      var SEG = 48;
      for (var i = 0; i < SEG; i++) {
        var a = (i + 0.5) / SEG * Math.PI, sl = R * Math.PI / SEG + 0.006;
        var rv = box(sl, 0.08, DEPTH, M.oakDark, cx + Math.cos(a) * (R + 0.04), WIN.spring + Math.sin(a) * (R + 0.04), trimZ, g, false);
        rv.rotation.z = a - Math.PI / 2;
      }
      // slim dark steel frame and glazing bars
      var fz = -0.3;
      [-hw, -hw / 2, 0, hw / 2, hw].forEach(function (x, k) {
        box(k === 0 || k === 4 ? T * 1.6 : T, WIN.spring - WIN.sill, T, M.frame, cx + x, (WIN.sill + WIN.spring) / 2, fz, g);
      });
      [WIN.sill + 0.03, 1.55, 2.8, WIN.spring].forEach(function (y) { box(WIN.w, T, T, M.frame, cx, y, fz, g); });
      [R, R * 0.45].forEach(function (rr, k) {
        var arc = new THREE.Mesh(new THREE.TorusGeometry(rr, k ? T * 0.5 : T * 0.8, 6, 48, Math.PI), M.frame);
        arc.position.set(cx, WIN.spring, fz); g.add(arc);
      });
      [30, 60, 90, 120, 150].forEach(function (deg) {
        var a = deg * Math.PI / 180, r0 = R * 0.45, len = R - r0;
        var bar = box(T, len, T, M.frame, cx + Math.cos(a) * (r0 + len / 2), WIN.spring + Math.sin(a) * (r0 + len / 2), fz, g);
        bar.rotation.z = a - Math.PI / 2;
      });

      // deep oak window seat
      box(WIN.w + 0.3, 0.08, 0.7, M.oak, cx, WIN.sill, 0.2, g);
      box(WIN.w + 0.3, WIN.sill - 0.04, 0.6, M.oak, cx, (WIN.sill - 0.04) / 2, 0.25, g);
      // a few cushions on the seat
      [[-2.2, 0], [-1.5, 0.3], [2.0, 0]].forEach(function (p, i) {
        var c = soft(0.5, 0.42, 0.16, 0.06, i === 1 ? M.boucleSand : M.boucle, cx + p[0], WIN.sill + 0.26, 0.12, g);
        c.rotation.set(-0.2, p[1], 0);
      });
      rect(-HW, -HW + 0.75, WIN.c - hw - 0.2, WIN.c + hw + 0.2);
    })();

    /* ============================================================ lighting */
    scene.add(new THREE.HemisphereLight(0xe2edff, 0xcfa57b, 0.39));

    // the sun, coming through the arched window: the only light that casts shadows
    var sunTarget = new THREE.Vector3(-13, 0, 3);
    var sun = new THREE.DirectionalLight(0xffead1, 1.85);
    sun.position.copy(sunTarget).add(new THREE.Vector3(-32, 15, -8).normalize().multiplyScalar(48));
    sun.target.position.copy(sunTarget);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    var sc = sun.shadow.camera;
    sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 100;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
    scene.add(sun); scene.add(sun.target);

    /* ========================================================== furniture */
    var rugTrim = std({color:0x947458,roughness:1});
    function rug(w, d, x, z, color, ry) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), woolMat(color, w, d));
      m.rotation.set(-Math.PI / 2, 0, ry || 0); m.position.set(x, 0.01, z);
      m.receiveShadow = true; m.userData.noMerge = true;
      scene.add(m);
      // Two woven border lines set just above the pile.
      var border = group(x,0.011,z,-(ry||0));
      [0.11,0.19].forEach(function(inset,i) {
        var width=i ? .016 : .038;
        [-1,1].forEach(function(side) {
          box(w-inset*2,.001,width,rugTrim,0,0,side*(d/2-inset),border);
          box(width,.001,d-inset*2,rugTrim,side*(w/2-inset),0,0,border);
        });
      });
    }

    function legs(g, w, d, h, r, mat) {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { cyl(r, r * 0.8, h, mat || M.oakV, q[0] * w, h / 2, q[1] * d, g, 10); });
    }

    // a boucle armchair; its front faces local +z
    function armchair(x, z, ry, mat) {
      var g = group(x, 0, z, ry); mat = mat || M.boucle;
      soft(0.95, 0.28, 0.9, 0.1, mat, 0, 0.22, 0, g);
      soft(0.66, 0.14, 0.7, 0.06, mat, 0, 0.42, 0.08, g);
      soft(0.95, 0.56, 0.24, 0.11, mat, 0, 0.6, -0.34, g);
      [-0.39, 0.39].forEach(function (ax) { soft(0.2, 0.34, 0.86, 0.09, mat, ax, 0.5, 0.0, g); });
      legs(g, 0.36, 0.33, 0.1, 0.025, M.oakV);
      seatAt(g, 0, 0.49, 0.04, 0, 0.41, true);
      contact(1.5, 1.45, x, z, ry);
      around(x, z, 0.62);
      return g;
    }
    // an oak-framed lounge chair with cushions
    function frameChair(x, z, ry) {
      var g = group(x, 0, z, ry);
      [-0.36, 0.36].forEach(function (sx) {
        box(0.06, 0.06, 0.82, M.oak, sx, 0.62, 0, g);                         // arms
        box(0.05, 0.6, 0.05, M.oakV, sx, 0.3, 0.36, g);                       // front legs
        var bl = box(0.05, 0.85, 0.05, M.oakV, sx, 0.42, -0.36, g); bl.rotation.x = -0.12;
      });
      box(0.66, 0.05, 0.7, M.oak, 0, 0.3, 0, g);
      soft(0.66, 0.14, 0.7, 0.06, M.linen, 0, 0.4, 0.02, g);
      var back = soft(0.64, 0.5, 0.14, 0.06, M.linen, 0, 0.72, -0.32, g); back.rotation.x = -0.15;
      seatAt(g, 0, 0.47, 0.04, 0, 0.33);
      contact(1.2, 1.2, x, z, ry);
      around(x, z, 0.5);
    }
    function sofa(x, z, ry, len, mat) {
      var g = group(x, 0, z, ry); mat = mat || M.boucle;
      soft(len, 0.28, 0.98, 0.1, mat, 0, 0.22, 0, g);
      var n = Math.round(len / 0.85);
      for (var i = 0; i < n; i++) {
        var sx = -((len - 0.5) / 2) + ((len - 0.5) / n) * (i + 0.5);
        soft((len - 0.5) / n - 0.02, 0.14, 0.72, 0.06, mat, sx, 0.42, 0.08, g);
        seatAt(g, sx, 0.49, 0.06, 0, 0.43, true);
      }
      soft(len, 0.58, 0.26, 0.12, mat, 0, 0.61, -0.36, g);
      [-1, 1].forEach(function (s) { soft(0.24, 0.36, 0.94, 0.1, mat, s * (len / 2 - 0.12), 0.51, 0, g); });
      legs(g, len / 2 - 0.12, 0.36, 0.1, 0.025, M.oakV);
      contact(len + 0.6, 1.5, x, z, ry);
      var c = Math.abs(Math.sin(ry)) > 0.5;                    // turned sideways?
      rect(x - (c ? 0.55 : len / 2), x + (c ? 0.55 : len / 2), z - (c ? len / 2 : 0.55), z + (c ? len / 2 : 0.55));
    }
    function vase(kind, mat, x, y, z, s, parent) {
      var profiles = [
        [[0, 0], [0.09, 0], [0.105, 0.05], [0.11, 0.13], [0.08, 0.21], [0.035, 0.27], [0.032, 0.33], [0.042, 0.34]],
        [[0, 0], [0.06, 0], [0.11, 0.05], [0.125, 0.1], [0.1, 0.16], [0.05, 0.19], [0.046, 0.2]],
        [[0, 0], [0.05, 0], [0.1, 0.03], [0.13, 0.07], [0.125, 0.075]],
        [[0, 0], [0.05, 0], [0.07, 0.05], [0.07, 0.24], [0.06, 0.25]]
      ];
      var rim = profiles[kind][profiles[kind].length-1];
      profiles[kind].push([rim[0]-.008,rim[1]], [rim[0]-.014,rim[1]-.03], [0,rim[1]-.045]);
      var key = 'lathe' + kind;
      if (!softCache[key]) softCache[key] = new THREE.LatheGeometry(profiles[kind].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 20);
      var m = mesh(softCache[key], mat, x, y, z, parent);
      m.scale.setScalar(s || 1);
      return m;
    }
    function bookStack(x, y, z, ry, count, parent) {
      var cols = [0xe9e1d3, 0x3e3935, 0xb9a283, 0x8c9784, 0xcdb89d];
      for (var i = 0; i < count; i++) {
        var b = box(0.34 - i * 0.02, 0.05, 0.26 - i * 0.015, std({ color: cols[(i + Math.floor(rnd() * 5)) % 5], roughness: 0.8 }), x, y + 0.025 + i * 0.05, z, parent);
        b.rotation.y = ry + (rnd() - 0.5) * 0.25;
      }
    }
    function branches(x, y, z, parent, mat) {             // dried stems in a vase
      for (var i = 0; i < 7; i++) {
        var a = rnd() * Math.PI * 2, tilt = 0.12 + rnd() * 0.3, len = 0.5 + rnd() * 0.5;
        var st = cyl(0.004, 0.006, len, M.bark, x + Math.sin(a) * Math.sin(tilt) * len / 2, y + len / 2 * Math.cos(tilt), z + Math.cos(a) * Math.sin(tilt) * len / 2, parent, 5);
        st.rotation.set(Math.cos(a) * tilt, 0, -Math.sin(a) * tilt);
        var plume = mesh(new THREE.SphereGeometry(0.05, 8, 6), mat || M.pampas, x + Math.sin(a) * Math.sin(tilt) * len, y + len * Math.cos(tilt), z + Math.cos(a) * Math.sin(tilt) * len, parent);
        plume.scale.set(0.7, 2.2, 0.7); plume.rotation.copy(st.rotation);
      }
    }
    function coffeeTable(x, z, w, d, ry) {
      var g = group(x, 0, z, ry);
      box(w, 0.09, d, M.oak, 0, 0.36, 0, g);
      [-1, 1].forEach(function (s) { box(0.12, 0.32, d - 0.2, M.oakV, s * (w / 2 - 0.25), 0.16, 0, g); });
      bookStack(-w * 0.25, 0.405, 0.05, 0.1, 3, g);
      vase(1, M.ceramic[rnd() < 0.5 ? 3 : 4], w * 0.18, 0.405, -0.1, 1.1, g);
      vase(2, M.ceramic[0], w * 0.32, 0.405, 0.18, 0.9, g);
      contact(w + 0.5, d + 0.5, x, z, ry);
      var c = Math.abs(Math.sin(ry)) > 0.5;
      rect(x - (c ? d : w) / 2, x + (c ? d : w) / 2, z - (c ? w : d) / 2, z + (c ? w : d) / 2);
    }
    function sideTable(x, z, withLamp) {
      cyl(0.26, 0.26, 0.05, M.oak, x, 0.53, z, null, 28);
      cyl(0.09, 0.12, 0.5, M.oakV, x, 0.25, z, null, 16);
      if (withLamp) {
        cyl(0.01, 0.012, 0.28, M.brass, x, 0.7, z, null, 8);
        var dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.brass);
        dome.position.set(x, 0.8, z); dome.castShadow = true; scene.add(dome);
        glow(0xffd7a0, 0.8, 0.55, x, 0.78, z);
      } else vase(0, M.ceramic[Math.floor(rnd() * 3)], x, 0.555, z, 0.8);
      contact(0.8, 0.8, x, z);
      around(x, z, 0.3);
    }
    function lantern(x, y, z, r) {
      var g = group(x, y, z, 0);
      cyl(0.006, 0.006, WALL_H - y, M.frame, 0, (WALL_H - y) / 2, 0, g, 4);
      var l = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), M.paper); l.scale.y = 0.85; g.add(l);
      for (var i = -3; i <= 3; i++) {                               // the paper ribs
        var rr = r * Math.cos(i / 4 * Math.PI / 2) + 0.003;
        var rib = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.004, 4, 40), M.frame);
        rib.rotation.x = Math.PI / 2; rib.position.y = Math.sin(i / 4 * Math.PI / 2) * r * 0.85; g.add(rib);
      }
      glow(0xffdcaa, r * 4.2, 0.45, 0, 0, 0, g);
      return g;
    }
    function oliveTree(x, z, s) {
      var pot = vase(3, M.ceramic[0], x, 0, z, 4.2 * s);
      pot.scale.y = 3.2 * s;
      var top = 0.8 * s;
      var trunks = [[0.15, 0.1], [-0.2, -0.12], [0.05, -0.25]];
      var clusters = [];
      trunks.forEach(function (t) {
        var h = (1.3 + rnd() * 0.5) * s;
        var tr = cyl(0.025 * s, 0.045 * s, h, M.bark, x + t[0] * s * 0.5, top + h / 2, z + t[1] * s * 0.5, null, 7);
        tr.rotation.set(t[1] * 0.9, 0, -t[0] * 0.9);
        clusters.push([x + t[0] * s * 1.3, top + h, z + t[1] * s * 1.3]);
      });
      var leafGeo = new THREE.SphereGeometry(0.07, 6, 4);
      clusters.forEach(function (c) {
        for (var i = 0; i < 70; i++) {
          var a = rnd() * Math.PI * 2, rr = Math.pow(rnd(), 0.6) * 0.55 * s, yy = (rnd() - 0.3) * 0.6 * s;
          var leaf = mesh(leafGeo, M.leaves[Math.floor(rnd() * M.leaves.length)], c[0] + Math.cos(a) * rr, c[1] + yy, c[2] + Math.sin(a) * rr);
          leaf.scale.set(1, 0.22, 0.4);
          leaf.rotation.set((rnd() - 0.5) * 1.2, rnd() * 6.28, (rnd() - 0.5) * 1.2);
        }
      });
      contact(1.3 * s, 1.3 * s, x, z);
      around(x, z, 0.35 * s);
    }
    function floorVase(x, z, mat) {
      vase(0, mat || M.ceramic[1], x, 0, z, 2.6);
      branches(x, 0.84, z, null);
      contact(0.8, 0.8, x, z);
      around(x, z, 0.3);
    }
    function diningChair(g, x, z, ry) {
      var c = group(x, 0, z, ry, g);
      box(0.46, 0.04, 0.44, M.oak, 0, 0.45, 0, c);
      soft(0.42, 0.05, 0.4, 0.02, M.linen, 0, 0.49, 0.01, c);
      seatAt(c, 0, 0.515, 0.02, 0.775, 0.2);
      legs(c, 0.2, 0.19, 0.44, 0.018, M.oakV);
      [-0.2, 0.2].forEach(function (sx) { box(0.03, 0.36, 0.03, M.oakV, sx, 0.63, -0.19, c); });
      var rail = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 6, 20, Math.PI), M.oak);
      rail.rotation.x = Math.PI / 2; rail.position.set(0, 0.8, -0.12); rail.scale.set(1, 0.45, 1); rail.castShadow = true; c.add(rail);
    }
    function longTable(x, z, len) {
      var g = group(x, 0, z, 0);
      box(len, 0.07, 1.35, M.oak, 0, 0.74, 0, g);
      [-1, 1].forEach(function (s) {
        box(0.1, 0.7, 1.0, M.oakV, s * (len / 2 - 0.6), 0.35, 0, g);
      });
      box(len - 1.2, 0.08, 0.1, M.oakV, 0, 0.3, 0, g);
      var n = Math.floor(len / 1.3);
      for (var i = 0; i < n; i++) {
        var cx = -len / 2 + len / n * (i + 0.5);
        diningChair(g, cx, -0.88, 0);
        diningChair(g, cx, 0.88, Math.PI);
        if (i % 2 === 0) bookStack(cx + 0.1, 0.775, -0.25, 0.3, 2, g);
        if (i % 2 === 1) {                                           // open book on the table
          box(0.42, 0.015, 0.3, std({ color: 0xf7f1e6, roughness: 0.9 }), cx, 0.783, 0.3, g).rotation.y = 0.2;
        }
      }
      vase(0, M.ceramic[2], -len * 0.18, 0.775, 0, 1.3, g); branches(x - len * 0.18, 1.2, z, null);
      vase(1, M.ceramic[0], len * 0.2, 0.775, 0.05, 1.2, g);
      contact(len + 1.2, 3.0, x, z);
      rect(x - len / 2 - 0.2, x + len / 2 + 0.2, z - 1.3, z + 1.3);
    }
    function desk(x, z, ry) {
      var g = group(x, 0, z, ry);
      box(1.6, 0.05, 0.8, M.oak, 0, 0.74, 0, g);
      legs(g, 0.74, 0.34, 0.72, 0.022, M.oakV);
      // laptop
      box(0.34, 0.015, 0.24, M.frame, 0.05, 0.775, 0.08, g);
      var lid = box(0.34, 0.22, 0.012, M.frame, 0.05, 0.89, -0.05, g); lid.rotation.x = -0.25;
      var scr = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), M.screen); scr.position.set(0.05, 0.89, -0.042); scr.rotation.x = -0.25; g.add(scr);
      // task lamp
      cyl(0.08, 0.09, 0.02, M.brass, -0.6, 0.775, -0.25, g, 20);
      var arm = cyl(0.008, 0.008, 0.45, M.brass, -0.6, 0.99, -0.25, g, 6);
      var sh = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 20, 1, true), M.brass);
      sh.position.set(-0.6, 1.2, -0.2); sh.rotation.x = 0.4; g.add(sh);
      glow(0xffd7a0, 0.45, 0.5, -0.6, 1.14, -0.16, g);
      bookStack(0.6, 0.765, -0.2, 0.2, 2, g);
      // chair
      var c = group(0, 0, 0.62, Math.PI, g);
      soft(0.5, 0.08, 0.48, 0.03, M.linen, 0, 0.47, 0, c);
      seatAt(c, 0, 0.51, 0.0, 0.765, 0.24, false, true);
      legs(c, 0.21, 0.2, 0.44, 0.018, M.oakV);
      var bk = soft(0.48, 0.34, 0.06, 0.025, M.oak, 0, 0.78, -0.22, c); bk.rotation.x = -0.1;
      contact(2.0, 1.8, x, z, ry);
    }

    /* ---------------------------------------------------------- fireplace */
    (function () {
      var zf = -HD;
      box(5.2, WALL_H, 0.8, M.plasterWarm, 0, WALL_H / 2, zf + 0.4);                    // chimney breast
      var front = zf + 0.8;
      box(0.55, 1.6, 0.22, M.stone, -1.32, 0.8, front + 0.11);                         // stone surround
      box(0.55, 1.6, 0.22, M.stone, 1.32, 0.8, front + 0.11);
      box(3.2, 0.42, 0.24, M.stone, 0, 1.79, front + 0.12);
      box(3.6, 0.08, 0.38, M.stone, 0, 2.04, front + 0.16);                            // mantel shelf
      box(2.1, 1.6, 0.02, M.soot, 0, 0.8, front + 0.01, null, false);                  // firebox
      box(0.05, 1.6, 0.22, M.soot, -1.03, 0.8, front + 0.11, null, false);
      box(0.05, 1.6, 0.22, M.soot, 1.03, 0.8, front + 0.11, null, false);
      box(4.0, 0.08, 0.9, M.stone, 0, 0.04, front + 0.45);                             // hearth
      [[-0.25, 0.4], [0.25, -0.4], [0, 0.1]].forEach(function (l, i) {
        var lg = cyl(0.07, 0.08, 0.9, M.bark, l[0] * 0.6, 0.14 + (i === 2 ? 0.12 : 0), front + 0.14, null, 10);
        lg.rotation.z = Math.PI / 2; lg.rotation.y = l[1];
      });
      for (var i = 0; i < 8; i++) {
        var f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        var fx = -0.45 + i * 0.13 + (rnd() - 0.5) * 0.06;
        var base = 0.28 + rnd() * 0.3 * (1 - Math.abs(fx));
        f.position.set(fx, 0.42, front + 0.12);
        f.scale.set(base * 0.55, base, 1);
        scene.add(f);
        animated.push({ kind: 'flame', obj: f, base: base, x: fx, seed: rnd() * 10 });
      }
      var fireLight = new THREE.PointLight(0xff9a50, 0.8, 8, 1.8);
      fireLight.position.set(0, 0.7, front + 0.8); scene.add(fireLight);
      animated.push({ kind: 'firelight', obj: fireLight });
      animated.push({ kind: 'fireglow', obj: glow(0xff8a40, 1.8, 0.3, 0, 0.5, front + 0.3) });
      // things on the mantel, and a painting leaning above it
      vase(0, M.ceramic[3], -1.4, 2.08, front + 0.16, 1.0); branches(-1.4, 2.42, front + 0.16, null);
      vase(1, M.ceramic[1], -1.05, 2.08, front + 0.16, 0.9);
      vase(3, M.ceramic[4], 1.3, 2.08, front + 0.18, 0.9);
      var art = group(0.15, 2.08, front + 0.12, 0); art.rotation.x = -0.06;
      box(1.5, 1.9, 0.04, M.oak, 0, 0.95, 0, art);
      var cv = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.76), std({ map: paintingTex(), roughness: 0.9 }));
      cv.position.set(0, 0.95, 0.022); art.add(cv);
      contact(4.4, 1.4, 0, front + 0.4);
      rect(-2.7, 2.7, -HD, front + 0.95);
    })();

    /* ------------------------------------------- front doors and the way out */
    var doorLeaves = [], exitHit, exitSignMat;
    (function () {
      var z = HD - 0.03;
      // a bright entrance hall behind the doors, seen when they open
      var hall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.8, 3.2), new THREE.MeshBasicMaterial({ color: 0xfff6e8, side: THREE.BackSide, toneMapped: false }));
      hall.position.set(0, 1.9, HD + 1.6); scene.add(hall); ceilingParts.push(hall);
      // frame
      box(0.14, DOOR_H + 0.12, 0.24, M.oakDark, -DOOR_HW - 0.06, (DOOR_H + 0.12) / 2, z - 0.02);
      box(0.14, DOOR_H + 0.12, 0.24, M.oakDark, DOOR_HW + 0.06, (DOOR_H + 0.12) / 2, z - 0.02);
      box(DOOR_HW * 2 + 0.26, 0.14, 0.24, M.oakDark, 0, DOOR_H + 0.05, z - 0.02);
      // two leaves, hinged at the outer edges, opening outwards
      [-1, 1].forEach(function (side) {
        var hinge = group(side * DOOR_HW, 0, z, 0);
        var w = DOOR_HW - 0.02, cxl = -side * w / 2;
        box(w, DOOR_H - 0.04, 0.05, M.oak, cxl, (DOOR_H - 0.04) / 2, 0, hinge);
        for (var k = 0; k < 9; k++) box(0.02, DOOR_H - 0.3, 0.012, M.oakDark, cxl - w / 2 + 0.12 + k * (w - 0.24) / 8, DOOR_H / 2, -0.032, hinge, false);
        box(0.025, 0.5, 0.04, M.brass, -side * (w - 0.12), 1.15, -0.06, hinge);
        hinge.traverse(function (o) { o.userData.noMerge = true; });
        doorLeaves.push({ g: hinge, side: side });
      });
      // EXIT sign above the doors
      var signTex = canvasTex(768, 210, function (g, w, h) {
        g.fillStyle = '#f5f0e7'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(90,70,50,0.3)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = '#a0714b';                                         // a door with an arrow
        g.fillRect(58, 52, 70, 108); g.fillStyle = '#f5f0e7'; g.fillRect(70, 64, 46, 96);
        g.fillStyle = '#a0714b'; g.beginPath(); g.moveTo(150, 106); g.lineTo(190, 80); g.lineTo(190, 132); g.closePath(); g.fill();
        g.fillRect(150, 98, 70, 16);
        g.fillStyle = '#2f2a25'; g.textAlign = 'left'; g.textBaseline = 'middle';
        try { g.letterSpacing = '10px'; } catch (e) { /* ignore */ }
        g.font = '500 82px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText('EXIT', 262, 92);
        try { g.letterSpacing = '0px'; } catch (e) { /* ignore */ }
        g.font = 'italic 32px Georgia, serif'; g.fillStyle = '#8a6a4c'; g.fillText('back to the welcome hall', 264, 158);
      });
      exitSignMat = std({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.08, roughness: 0.85 });
      var sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.6), exitSignMat);
      sign.position.set(0, DOOR_H + 0.65, z - 0.03); sign.rotation.y = Math.PI; sign.receiveShadow = true; sign.userData.noMerge = true; scene.add(sign);
      box(2.3, 0.7, 0.03, M.oak, 0, DOOR_H + 0.65, z - 0.01, null, false);
      exitHit = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.6, 1.4), new THREE.MeshBasicMaterial());
      exitHit.position.set(0, 2.3, HD - 0.6); exitHit.visible = false; exitHit.userData.noMerge = true; exitHit.userData.exit = true;
      scene.add(exitHit);
      [[-5.5, 1], [5.5, 2]].forEach(function (p) {                           // big framed art either side
        var g = group(p[0], 3.4, z - 0.02, Math.PI);
        box(2.1, 2.7, 0.05, M.oak, 0, 0, 0, g);
        var cv = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5), std({ map: artTex(p[1]), roughness: 0.9 }));
        cv.position.z = 0.03; g.add(cv);
      });
      floorVase(-2.4, HD - 0.6, M.ceramic[3]);
      floorVase(2.4, HD - 0.6, M.ceramic[3]);
    })();
    function openDoors(k) {
      doorLeaves.forEach(function (d) { d.g.rotation.y = d.side * k * 1.35; });
    }
    function setExitGlow(v) { exitSignMat.emissiveIntensity = 0.08 + v * 0.3; }

    /* ----------------------------------------------------------- zones */
    // fireside nook
    rug(6.2, 4.4, 0, -12.4, 0xece4d6);
    armchair(-2.0, -12.6, faceTo(-2.0, -12.6, 0, -13.6), M.boucle);
    armchair(2.0, -12.6, faceTo(2.0, -12.6, 0, -13.6), M.boucle);
    (function () { cyl(0.55, 0.55, 0.08, M.oak, 0, 0.36, -12.2, null, 40); cyl(0.4, 0.45, 0.32, M.oakV, 0, 0.16, -12.2, null, 28);
      bookStack(-0.1, 0.4, -12.2, 0.4, 2); vase(1, M.ceramic[4], 0.25, 0.4, -12.05, 0.9); contact(1.5, 1.5, 0, -12.2); around(0, -12.2, 0.55); })();

    // long reading table under the brass chandelier
    longTable(0, -7.4, 8.2);

    // the big lounge in the middle
    rug(11, 7, 0, 3.6, 0xefe8dc);
    sofa(0, 6.6, Math.PI, 3.0);
    armchair(-3.3, 3.6, Math.PI / 2, M.boucleSand);
    armchair(3.3, 3.6, -Math.PI / 2, M.boucleSand);
    armchair(-1.2, 0.9, 0.15, M.boucle);
    armchair(1.2, 0.9, -0.15, M.boucle);
    coffeeTable(0, 3.7, 2.6, 1.25, 0);
    sideTable(-4.6, 6.0, true);
    sideTable(4.6, 6.0, false);

    // west lounge
    rug(6, 4.6, -10.5, 5.6, 0xd9cdbb);
    sofa(-10.5, 7.4, Math.PI, 2.6, M.boucleSand);
    frameChair(-12.4, 4.4, faceTo(-12.4, 4.4, -10.5, 5.6));
    frameChair(-8.6, 4.4, faceTo(-8.6, 4.4, -10.5, 5.6));
    coffeeTable(-10.5, 5.7, 1.8, 0.9, 0);

    // window nook: two chaise longues in the sun
    function chaise(x, z, ry) {
      var g = group(x, 0, z, ry);
      box(0.72, 0.08, 1.9, M.oak, 0, 0.3, 0, g);
      legs(g, 0.32, 0.88, 0.28, 0.022, M.oakV);
      soft(0.66, 0.12, 1.3, 0.05, M.boucle, 0, 0.4, 0.28, g);
      var back = soft(0.66, 0.12, 0.75, 0.05, M.boucle, 0, 0.6, -0.62, g); back.rotation.x = 0.62;
      var pillow = soft(0.4, 0.12, 0.26, 0.05, M.boucleSand, 0, 0.86, -0.78, g); pillow.rotation.x = 0.62;
      var throwBlanket = soft(0.68, 0.03, 0.5, 0.012, M.linen, 0, 0.475, 0.7, g); throwBlanket.rotation.x = 0.02;
      contact(1.1, 2.3, x, z, ry);
      var c = Math.abs(Math.sin(ry)) > 0.5;
      rect(x - (c ? 1.0 : 0.4), x + (c ? 1.0 : 0.4), z - (c ? 0.4 : 1.0), z + (c ? 0.4 : 1.0));
    }
    chaise(-17.2, 1.0, -Math.PI / 2);
    chaise(-17.2, 3.9, -Math.PI / 2);
    sideTable(-17.0, 2.45, false);
    oliveTree(-20.2, -2.1, 1.15);
    oliveTree(-20.2, 7.2, 1.0);

    // quiet reading corner (back left)
    rug(4.6, 4.0, -10.5, -8.6, 0xe4dacb);
    (function () { cyl(0.6, 0.6, 0.05, M.oak, -10.5, 0.7, -8.6, null, 40); cyl(0.07, 0.1, 0.7, M.oakV, -10.5, 0.35, -8.6, null, 14);
      cyl(0.3, 0.32, 0.04, M.oak, -10.5, 0.02, -8.6, null, 24); vase(0, M.ceramic[5], -10.4, 0.725, -8.6, 1.0); branches(-10.4, 1.06, -8.6, null);
      contact(1.5, 1.5, -10.5, -8.6); around(-10.5, -8.6, 0.6); })();
    [0, 2.1, 4.2].forEach(function (a) {
      var x = -10.5 + Math.sin(a) * 1.25, z = -8.6 + Math.cos(a) * 1.25;
      frameChair(x, z, faceTo(x, z, -10.5, -8.6));
    });

    // work desks (back right)
    rug(5.2, 4.2, 10.2, -7.6, 0xe7ddce);
    desk(9.4, -8.1, Math.PI);
    desk(11.0, -8.1, Math.PI);
    desk(9.4, -7.1, 0);
    desk(11.0, -7.1, 0);
    rect(8.4, 12.0, -9.1, -6.1);

    // east lounge
    rug(5.6, 4.6, 10.4, 5.0, 0xefe8dc);
    armchair(9.0, 4.2, faceTo(9.0, 4.2, 10.4, 5.4), M.boucle);
    armchair(11.8, 4.2, faceTo(11.8, 4.2, 10.4, 5.4), M.boucle);
    sofa(10.4, 7.0, Math.PI, 2.4, M.boucle);
    coffeeTable(10.4, 5.3, 1.4, 1.4, 0);
    sideTable(12.6, 7.0, true);

    floorVase(-7.2, 12.6); floorVase(7.2, 12.6);
    oliveTree(8.7, 14.6, 0.95);
    // a few lanterns and the chandelier
    lantern(0, 5.3, 3.6, 0.6);
    lantern(-10.5, 5.4, 5.6, 0.45);
    lantern(10.4, 5.4, 5.2, 0.45);
    lantern(10.2, 4.9, -7.6, 0.38);
    lantern(-10.5, 4.9, -8.6, 0.38);
    lantern(-2.0, 5.6, -12.4, 0.32); lantern(2.0, 5.6, -12.4, 0.32);
    var lanternLight = new THREE.PointLight(0xffcf93, 1.3, 16, 1.4);
    lanternLight.position.set(0, 4.6, 3.6); scene.add(lanternLight);
    var lanternLight2 = new THREE.PointLight(0xffcf93, 0.95, 12, 1.4);
    lanternLight2.position.set(10.4, 4.7, 5.2); scene.add(lanternLight2);

    // sculptural brass chandelier with little dishes, over the long table
    (function () {
      var g = group(0, WALL_H, -7.4, 0);
      cyl(0.012, 0.012, 2.4, M.brass, 0, -1.2, 0, g, 8);
      var dishGeo = new THREE.CylinderGeometry(0.03, 0.2, 0.07, 24, 1, true);
      [[2.4, 0.95, 6, 0], [2.85, 0.7, 5, 0.6], [3.2, 0.45, 4, 0.2]].forEach(function (tier) {
        var y = -tier[0], len = tier[1], n = tier[2];
        for (var i = 0; i < n; i++) {
          var a = i / n * Math.PI * 2 + tier[3];
          var arm = cyl(0.01, 0.01, len, M.brass, Math.cos(a) * len / 2, y + 0.12, Math.sin(a) * len / 2, g, 6);
          arm.rotation.set(0, -a, Math.PI / 2 - 0.25);
          var dish = new THREE.Mesh(dishGeo, new THREE.MeshStandardMaterial({ color: 0xcaa46a, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }));
          dish.position.set(Math.cos(a) * len, y + 0.25, Math.sin(a) * len); g.add(dish);
          glow(0xffd6a0, 0.5, 0.8, Math.cos(a) * len, y + 0.2, Math.sin(a) * len, g);
        }
      });
      glow(0xffcf98, 3.2, 0.12, 0, -2.9, 0, g);
      var cl = new THREE.PointLight(0xffd6a0, 1.65, 18, 1.4);
      cl.position.set(0, WALL_H - 3.3, -7.4); scene.add(cl);
    })();

    /* =========================================================== bookshelves */
    // 18 shelves, numbered clockwise from the back-left corner.
    var SLOTS = [];
    [-18.6, -12.6, -6.6, 6.6, 12.6, 18.6].forEach(function (x) { SLOTS.push({ x: x, z: -HD + 0.26, r: 0 }); });
    [-12.2, -6.2, -0.2, 5.8, 11.8].forEach(function (z) { SLOTS.push({ x: HW - 0.26, z: z, r: -Math.PI / 2 }); });
    [18.6, 12.6, -12.6, -18.6].forEach(function (x) { SLOTS.push({ x: x, z: HD - 0.26, r: Math.PI }); });
    [11.8, -6.2, -12.2].forEach(function (z) { SLOTS.push({ x: -HW + 0.26, z: z, r: Math.PI / 2 }); });

    var BOOK_COLS = ['#f1ebe0', '#e3d8c5', '#d2c1a4', '#b9a283', '#964832', '#593036', '#244652', '#222930', '#35594a', '#a9b0a0', '#b98262', '#c9a98a'];
    var bookGeo = new THREE.BoxGeometry(1, 1, 1);
    (function () {      // one texture per colour: spine on the left half, cover and pages on the right
      var uv = bookGeo.attributes.uv;
      var region = [[0.5, 0.75], [0.5, 0.75], [0.75, 1], [0.75, 1], [0, 0.5], [0.5, 0.75]];
      for (var f = 0; f < 6; f++) for (var v = 0; v < 4; v++) {
        var i = f * 4 + v;
        uv.setX(i, region[f][0] + uv.getX(i) * (region[f][1] - region[f][0]));
      }
      bookGeo.clearGroups();
    })();
    var bookMats = BOOK_COLS.map(function (col, ci) {
      var t = canvasTex(128, 256, function (g, w, h) {
        g.fillStyle = col; g.fillRect(0, 0, 96, h);
        g.fillStyle = '#f4efe4'; g.fillRect(96, 0, 32, h);
        for (var py = 0; py < h; py += 2) { g.fillStyle = 'rgba(150,130,100,' + (0.06 + rnd() * 0.08) + ')'; g.fillRect(96, py, 32, 1); }
        for (var i = 0; i < 500; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.02 + rnd() * 0.04) + ')'; g.fillRect(rnd() * 64, rnd() * h, 1, 2); }
        var light = ci < 4 || ci === 9 || ci === 11;
        var ink = light ? 'rgba(60,50,40,0.75)' : 'rgba(245,238,225,0.8)';
        g.fillStyle = ink;
        var style = ci % 3;
        if (style === 0) { g.fillRect(0, 22, 64, 2); g.fillRect(0, h - 24, 64, 2); }
        if (style === 1) { g.fillRect(14, 30, 36, 36); g.fillStyle = col; g.fillRect(18, 34, 28, 28); g.fillStyle = ink; }
        for (var k = 0; k < 2 + Math.floor(rnd() * 3); k++) g.fillRect(24 + rnd() * 6, 100 + k * 10, 14 + rnd() * 6, 3);
        g.fillRect(22, h - 52, 20, 3);
        g.fillStyle = col; g.fillRect(0, 90, 64, 85);
        var bevel = g.createLinearGradient(0,0,64,0);
        bevel.addColorStop(0,'#120803aa'); bevel.addColorStop(0.14,'#fff6d944');
        bevel.addColorStop(0.38,'#fff8e500'); bevel.addColorStop(0.85,'#190a0422');
        bevel.addColorStop(1,'#120803bb'); g.fillStyle = bevel; g.fillRect(0,0,64,h);
        var shade = g.createLinearGradient(0,0,0,h);
        shade.addColorStop(0,'#ffe6ab44'); shade.addColorStop(0.42,'#ffdea000');
        shade.addColorStop(0.88,'#17090133'); shade.addColorStop(1,'#170901aa');
        g.fillStyle = shade; g.fillRect(0,0,96,h);
      });
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return std({ map: t, roughness: 0.8, envMapIntensity: 0.8 });
    });
    var bookBuckets = BOOK_COLS.map(function () { return []; });
    var dummy = new THREE.Object3D();
    function addBook(g, ci, x, y, z, w, h, d, rz, ry) {
      dummy.position.set(x, y, z); dummy.rotation.set(0, ry || 0, rz || 0); dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      bookBuckets[ci].push(new THREE.Matrix4().multiplyMatrices(g.matrixWorld, dummy.matrix));
    }

    function signTexture(section, n) {
      var count = (section.courses || []).length;
      return canvasTex(1536, 216, function (g, w, h) {
        g.fillStyle = '#f5f0e7'; g.fillRect(0, 0, w, h);
        speckle(g, w, h, 1800, 0.03);
        g.strokeStyle = 'rgba(90,70,50,0.28)'; g.lineWidth = 3; g.strokeRect(16, 16, w - 32, h - 32);
        var sans = '"Helvetica Neue", Helvetica, Arial, sans-serif';
        g.fillStyle = '#a07a58'; g.textBaseline = 'middle'; g.textAlign = 'left';
        g.font = '300 58px ' + sans;
        g.fillText(('0' + n).slice(-2), 52, h / 2);
        g.fillStyle = 'rgba(90,70,50,0.3)'; g.fillRect(150, 44, 2, h - 88);
        var title = section.title.toUpperCase(), maxW = w - 260, cx = 150 + (w - 150) / 2;
        try { g.letterSpacing = '5px'; } catch (e) { /* older browsers */ }
        g.textAlign = 'center'; g.fillStyle = '#2f2a25';
        var size = 62;
        for (; size >= 46; size -= 2) { g.font = '500 ' + size + 'px ' + sans; if (g.measureText(title).width <= maxW) break; }
        var sub = count ? section.courses.map(function (c) { return c.title; }).join('  ·  ') : 'coming soon';
        if (size >= 46) {
          g.fillText(title, cx, 86);
        } else {                                     // two lines
          g.font = '500 48px ' + sans;
          var words = title.split(' '), line1 = '', i = 0;
          while (i < words.length && g.measureText((line1 + ' ' + words[i]).trim()).width <= maxW * 0.62) { line1 = (line1 + ' ' + words[i]).trim(); i++; }
          g.fillText(line1, cx, 60); g.fillText(words.slice(i).join(' '), cx, 114);
        }
        try { g.letterSpacing = '0px'; } catch (e) { /* ignore */ }
        g.font = 'italic 34px Georgia, "Times New Roman", serif';
        g.fillStyle = count ? '#8a6a4c' : '#857565';
        g.fillText(sub, cx, size >= 46 ? 156 : 168);
      });
    }

    function placeDecor(g, cx, y0, maxH, z) {
      var r = rnd();
      if (r < 0.45) vase(rnd() < 0.5 ? 0 : 1, M.ceramic[Math.floor(rnd() * M.ceramic.length)], cx, y0, z, Math.min(1.2, (maxH - 0.05) / 0.34) * (0.75 + rnd() * 0.3), g);
      else if (r < 0.7) { vase(2, M.ceramic[Math.floor(rnd() * 4)], cx, y0, z, 1.0, g); }
      else if (r < 0.85) {
        for (var p = 0; p < 3; p++) box(0.26 - p * 0.02, 0.04, 0.2, bookMats[Math.floor(rnd() * BOOK_COLS.length)], cx, y0 + 0.02 + p * 0.04, z, g);
        mesh(new THREE.SphereGeometry(0.06, 16, 12), M.ceramic[Math.floor(rnd() * M.ceramic.length)], cx, y0 + 0.18, z, g);
      } else {                                       // a small framed print leaning at the back
        var fr = box(0.3, 0.38, 0.02, M.oak, cx, y0 + 0.19, z - 0.08, g); fr.rotation.x = -0.12;
        var pr = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), M.ceramic[0]); pr.position.set(cx, y0 + 0.19, z - 0.065); pr.rotation.x = -0.12; g.add(pr);
      }
    }

    function fillRow(g, x0, x1, y0, maxH, D, decorChance) {
      var decor = rnd() < decorChance ? (rnd() < 0.5 ? 'start' : 'end') : null;
      var x = x0 + 0.01 + rnd() * 0.03;
      if (decor === 'start') { placeDecor(g, x + 0.17, y0, maxH, 0); x += 0.4; }
      var stop = decor === 'end' ? x1 - 0.42 : x1 - (rnd() < 0.45 ? rnd() * 0.45 : 0.01);
      var fav = Math.floor(rnd() * BOOK_COLS.length);
      while (x < stop - 0.03) {
        if (rnd() < 0.05) {                                   // a little horizontal pile
          var pw = 0.24 + rnd() * 0.06;
          if (x + pw > stop) break;
          for (var p = 0; p < 2 + Math.floor(rnd() * 3); p++) {
            var ph = 0.035 + rnd() * 0.02;
            addBook(g, Math.floor(rnd() * BOOK_COLS.length), x + pw / 2, y0 + p * 0.05 + ph / 2, D / 2 - 0.14, pw - p * 0.02, ph, 0.22 - p * 0.01, 0, (rnd() - 0.5) * 0.15);
          }
          x += pw + 0.03; continue;
        }
        var bw = 0.024 + rnd() * 0.04, bh = Math.min(maxH, 0.27 + rnd() * 0.19), bd = 0.2 + rnd() * 0.12;
        if (x + bw > stop) break;
        var ci = rnd() < 0.4 ? fav : Math.floor(rnd() * BOOK_COLS.length);
        var lean = rnd() < 0.025 ? 0.12 + rnd() * 0.12 : 0;
        addBook(g, ci, x + bw / 2 + lean * bh * 0.5, y0 + bh / 2 * Math.cos(lean), D / 2 - bd / 2 - 0.03 - rnd() * 0.02, bw, bh, bd, -lean, 0);
        x += bw + (lean ? bh * Math.sin(lean) + 0.01 : 0.002 + rnd() * 0.004);
      }
      if (decor === 'end') placeDecor(g, x1 - 0.2, y0, maxH, 0);
    }

    function makeShelf(section, slot, index) {
      var W = 5.6, D = 0.5, PLINTH = 0.12, LOW = 4.5, BAND = 5.35, TOP = WALL_H, LOW_ROWS = 7, UP_ROWS = 2;
      var g = group(slot.x, 0, slot.z, slot.r);
      g.updateMatrixWorld(true);
      var frameMat = M.oak.clone(), sideMat = M.oakV.clone(), ledMat = M.led.clone();
      frameMat.emissive = new THREE.Color(0); sideMat.emissive = new THREE.Color(0);
      box(W, TOP, 0.03, M.oakDark, 0, TOP / 2, -D / 2 + 0.015, g);                      // back panel
      [-W / 2 + 0.03, W / 2 - 0.03].forEach(function (x) { box(0.06, TOP, D, sideMat, x, TOP / 2, 0, g); });
      [-W / 6, W / 6].forEach(function (x) {
        box(0.04, LOW - PLINTH, D - 0.02, sideMat, x, (LOW + PLINTH) / 2, -0.01, g);
        box(0.04, TOP - BAND, D - 0.02, sideMat, x, (TOP + BAND) / 2, -0.01, g);
      });
      box(W, PLINTH, D - 0.04, M.oakDark, 0, PLINTH / 2, -0.02, g);
      var rowH = (LOW - PLINTH) / LOW_ROWS, upH = (TOP - BAND) / UP_ROWS;
      for (var r = 0; r <= LOW_ROWS; r++) box(W - 0.1, 0.035, D, frameMat, 0, PLINTH + r * rowH, 0, g);
      box(W, BAND - LOW, D, frameMat, 0, (LOW + BAND) / 2, 0, g);                         // the band that holds the sign
      for (var u = 1; u < UP_ROWS; u++) box(W - 0.1, 0.035, D, frameMat, 0, BAND + u * upH, 0, g);
      // warm LED strips tucked under each shelf in the lower part
      for (var lr = 1; lr <= LOW_ROWS; lr++) box(W - 0.2, 0.012, 0.02, ledMat, 0, PLINTH + lr * rowH - 0.025, D / 2 - 0.05, g, false);

      // books and a few ceramics
      var bays = [[-W / 2 + 0.06, -W / 6 - 0.02], [-W / 6 + 0.02, W / 6 - 0.02], [W / 6 + 0.02, W / 2 - 0.06]];
      for (var row = 0; row < LOW_ROWS; row++) {
        var y0 = PLINTH + row * rowH + 0.0175;
        bays.forEach(function (b) { fillRow(g, b[0], b[1], y0, rowH - 0.1, D, row === 0 ? 0.05 : 0.3); });
      }
      for (var ur = 0; ur < UP_ROWS; ur++) {
        var uy = BAND + ur * upH + 0.0175;
        bays.forEach(function (b) { fillRow(g, b[0], b[1], uy, Math.min(upH - 0.12, 0.5), D, 0.12); });
      }

      // Projecting rails with brass inlay above and below the nameplate.
      [LOW, BAND].forEach(function(y) {
        box(W, 0.074, 0.09, M.oakDark, 0, y, 0.28, g);
        box(W, 0.016, 0.012, M.brass, 0, y, 0.327, g);
      });
      box(W, 0.15, 0.62, M.oakDark, 0, TOP - 0.08, 0.05, g);
      // the section sign
      var signMat = std({ map: signTexture(section, index + 1), emissive: 0xffffff, roughness: 0.85 });
      signMat.emissiveMap = signMat.map;
      var baseGlow = 0.34;
      signMat.emissiveIntensity = baseGlow;
      var sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.65), signMat);
      sign.position.set(0, (LOW + BAND) / 2, D / 2 + 0.004);
      sign.receiveShadow = true; sign.userData.noMerge = true;
      g.add(sign);

      // invisible box that catches clicks
      var hit = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, TOP, 1.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.set(0, TOP / 2, 0.45);
      g.add(hit);

      var face = new THREE.Vector3(Math.sin(slot.r), 0, Math.cos(slot.r));
      contact(W + 0.6, 1.0, slot.x + face.x * 0.3, slot.z + face.z * 0.3, slot.r);
      var viewPos = new THREE.Vector3(slot.x, EYE, slot.z).addScaledVector(face, 5.4);
      var target = new THREE.Vector3(slot.x, 3.4, slot.z);
      var d = new THREE.Vector3().subVectors(target, viewPos);
      var spotPos = new THREE.Vector3(slot.x, 1.32, slot.z).addScaledVector(face, D / 2 + 0.05);
      var rv = new THREE.Vector3(slot.x, EYE, slot.z).addScaledVector(face, 1.7);
      var rd = new THREE.Vector3().subVectors(spotPos, rv);
      var shelf = {
        section: section,
        number: index + 1,
        face: face,
        returnSpot: spotPos,
        returnView: { pos: rv, yaw: Math.atan2(-rd.x, -rd.z), pitch: Math.atan2(rd.y, Math.hypot(rd.x, rd.z)) },
        pinPos: new THREE.Vector3(slot.x, 6.0, slot.z).addScaledVector(face, 0.7),
        view: { pos: viewPos, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) },
        setGlow: function (v) {
          signMat.emissiveIntensity = baseGlow + v * 0.3;
          ledMat.color.setRGB(1, 0.89 + v * 0.08, 0.74 + v * 0.18);
          frameMat.emissive.setRGB(0.07 * v, 0.045 * v, 0.02 * v);
          sideMat.emissive.copy(frameMat.emissive);
        }
      };
      hit.userData.shelf = shelf;
      hitMeshes.push(hit);
      shelves.push(shelf);
    }

    sections.forEach(function (s, i) {
      if (i < SLOTS.length) makeShelf(s, SLOTS[i], i);
      else if (window.console) console.warn('The library has ' + SLOTS.length + ' shelves; "' + s.title + '" has none. Add a slot in room.js.');
    });
    for (var e = sections.length; e < SLOTS.length; e++) {
      makeShelf({ id: 'empty' + e, title: 'Empty Shelf', blurb: 'Room for a future section.', courses: [] }, SLOTS[e], e);
    }

    // all books in the room: one instanced mesh per colour
    var tint = new THREE.Color();
    bookBuckets.forEach(function (list, ci) {
      if (!list.length) return;
      var im = new THREE.InstancedMesh(bookGeo, bookMats[ci], list.length);
      list.forEach(function (m, k) {
        im.setMatrixAt(k, m);
        var v = 0.88 + rnd() * 0.2; im.setColorAt(k, tint.setRGB(v, v, v));
      });
      im.castShadow = true; im.receiveShadow = true;
      im.frustumCulled = false;                  // instances are spread across the whole room
      scene.add(im);
    });

    // Bake soft contact shadows from the static furniture before merging meshes.
    scene.updateMatrixWorld(true);
    var groundShade = canvasTex(1408,1024,function(ctx,w,h) {
      ctx.fillStyle='white'; ctx.fillRect(0,0,w,h);
      var bounds = new THREE.Box3();
      scene.traverse(function(obj) {
        if (!obj.isMesh || obj.isInstancedMesh || !obj.castShadow || obj.material.transparent) return;
        if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
        bounds.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld);
        var a=bounds.min, b=bounds.max;
        if (a.y>0.85 || b.y<0.02 || b.y>2 || b.x-a.x>5 || b.z-a.z>5) return;
        var blur = 1.6 + 19*Math.max(0,a.y);
        ctx.shadowColor='rgba(0,0,0,0.75)'; ctx.shadowBlur=blur;
        ctx.shadowOffsetX=0; ctx.globalAlpha=0.65/(1+3*a.y);
        ctx.fillStyle='black';
        ctx.fillRect((a.x+HW)*32-blur/3,(a.z+HD)*32-blur/3,(b.x-a.x)*32+blur*0.67,(b.z-a.z)*32+blur*0.67);
      });
    },1,1,false);
    groundShade.wrapS = groundShade.wrapT = THREE.ClampToEdgeWrapping;

    /* ============================================================== people */
    // The students are built and animated in people.js; here we work out where
    // each seat is in the room so they (and you) can sit on them.
    scene.updateMatrixWorld(true);
    seatList.forEach(function (st) {
      st.pos = new THREE.Vector3(); st.obj.getWorldPosition(st.pos);
      var d = new THREE.Vector3(); st.obj.getWorldDirection(d); d.y = 0; d.normalize();
      st.dir = d; st.yaw = Math.atan2(d.x, d.z);
    });

    function laptopAt(st) {
      var y = st.table, g = group(st.pos.x + st.dir.x * 0.5, 0, st.pos.z + st.dir.z * 0.5, st.yaw + Math.PI);
      box(0.34, 0.015, 0.24, M.frame, 0, y + 0.008, 0, g);
      var lid = box(0.34, 0.22, 0.012, M.frame, 0, y + 0.12, -0.125, g); lid.rotation.x = -0.25;
      var scr = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), M.screenOn);
      scr.position.set(0, y + 0.12, -0.117); scr.rotation.x = -0.25; g.add(scr);
    }
    var peopleSys = window.buildLibraryPeople
      ? window.buildLibraryPeople(THREE, { scene: scene, seatList: seatList, seeded: seeded, rnd: rnd, contactMat: contactMat, laptopAt: laptopAt })
      : { update: function () {}, collide: function () {} };

    /* ====================================================== free seat markers */
    var pinTex = canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 30, 64, 64, 64);
      gr.addColorStop(0, 'rgba(160,113,75,0.35)'); gr.addColorStop(1, 'rgba(160,113,75,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#a0714b'; g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#fffaf3'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 28, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#fffaf3';                                         // a little chair
      g.fillRect(50, 46, 7, 32); g.fillRect(50, 62, 28, 7); g.fillRect(71, 62, 7, 18);
    });
    var seatHits = [], freeSeats = [];
    var hitMat = new THREE.MeshBasicMaterial();
    seatList.forEach(function (st) {
      if (st.taken) return;
      var pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: pinTex, transparent: true, depthWrite: false }));
      pin.position.set(st.pos.x, st.pos.y + 0.85, st.pos.z);
      pin.scale.set(0.6, 0.6, 1); pin.visible = false;
      scene.add(pin);
      var hit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.9), hitMat);
      hit.position.set(st.pos.x, 0.65, st.pos.z); hit.rotation.y = st.yaw;
      hit.visible = false;                                             // raycasts still find it
      hit.userData.noMerge = true;
      scene.add(hit);
      st.pin = pin; st.hover = 0; st.index = freeSeats.length;
      hit.userData.seat = st;
      seatHits.push(hit); freeSeats.push(st);
    });
    // a book pin floating in front of the shelf a book must go back to
    var bookPinTex = canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 30, 64, 64, 64);
      gr.addColorStop(0, 'rgba(160,113,75,0.35)'); gr.addColorStop(1, 'rgba(160,113,75,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#a0714b'; g.beginPath(); g.arc(64, 64, 36, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fffaf3'; g.fillRect(46, 44, 16, 40); g.fillRect(66, 44, 16, 40);   // an open book
      g.fillStyle = '#a0714b'; g.fillRect(62, 44, 4, 40);
    });
    var returnPin = new THREE.Sprite(new THREE.SpriteMaterial({ map: bookPinTex, transparent: true, depthWrite: false }));
    returnPin.visible = false; returnPin.scale.set(1.1, 1.1, 1);
    scene.add(returnPin);
    var returnTarget = null;
    function setReturnTarget(shelf) {
      returnTarget = shelf;
      returnPin.visible = !!shelf;
      if (shelf) returnPin.position.copy(shelf.pinPos);
    }

    var seatsOn = false, hoveredSeat = null;
    function setSeatsVisible(on) { seatsOn = on; freeSeats.forEach(function (st) { st.pin.visible = on; }); }
    function setSeatHover(st) { hoveredSeat = st; }

    /* ======================================================= dust in the sun */
    var DUST = 260, dustPos = new Float32Array(DUST * 3), dustSeed = [];
    for (var di = 0; di < DUST; di++) {
      dustPos[di * 3] = -21 + rnd() * 9; dustPos[di * 3 + 1] = 0.3 + rnd() * 6; dustPos[di * 3 + 2] = -1 + rnd() * 7.5;
      dustSeed.push(rnd() * 100);
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowTex, color: 0xfff3dc, size: 0.035, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })));

    /* ============================================================== update */
    function update(t, dt, viewer) {
      peopleSys.update(t, dt || 0.016, viewer || null);
      if (returnTarget) {
        var pk = 1.1 * (1 + 0.08 * Math.sin(t * 3));
        returnPin.scale.set(pk, pk, 1);
        returnPin.position.y = returnTarget.pinPos.y + Math.sin(t * 2) * 0.08;
      }
      if (seatsOn) freeSeats.forEach(function (st, i) {
        st.hover += ((st === hoveredSeat ? 1 : 0) - st.hover) * 0.2;
        var k = 0.6 * (1 + 0.07 * Math.sin(t * 3 + i) + st.hover * 0.45);
        st.pin.scale.set(k, k, 1);
        st.pin.position.y = st.pos.y + 0.85 + Math.sin(t * 2 + i) * 0.03;
      });
      animated.forEach(function (a) {
        if (a.kind === 'flame') {
          var s = a.base * (0.85 + 0.25 * Math.sin(t * 9 + a.seed) * Math.sin(t * 5.3 + a.seed * 2));
          a.obj.scale.set(a.base * 0.55 * (0.9 + 0.1 * Math.sin(t * 7 + a.seed)), s, 1);
          a.obj.position.x = a.x + Math.sin(t * 3 + a.seed) * 0.03;
          a.obj.material.opacity = 0.75 + 0.25 * Math.sin(t * 11 + a.seed);
        } else if (a.kind === 'firelight') {
          a.obj.intensity = 0.75 + Math.sin(t * 7.3) * 0.1 + Math.sin(t * 13.1) * 0.06;
        } else if (a.kind === 'fireglow') {
          a.obj.material.opacity = 0.26 + Math.sin(t * 6.1) * 0.05;
        }
      });
      var arr = dustGeo.attributes.position.array;
      for (var i = 0; i < DUST; i++) {
        arr[i * 3] += Math.sin(t * 0.2 + dustSeed[i]) * 0.0012;
        arr[i * 3 + 1] += 0.0012 * Math.sin(t * 0.13 + dustSeed[i] * 2) + 0.0003;
        if (arr[i * 3 + 1] > 6.3) arr[i * 3 + 1] = 0.3;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }

    /* keep the walker inside the room and out of the furniture */
    function collide(p) {
      p.x = Math.max(-HW + 1.1, Math.min(HW - 1.1, p.x));
      p.z = Math.max(-HD + 1.1, Math.min(HD - 1.1, p.z));
      var R = 0.35;
      colliders.forEach(function (c) {
        if (p.x > c.minX - R && p.x < c.maxX + R && p.z > c.minZ - R && p.z < c.maxZ + R) {
          var dl = p.x - (c.minX - R), dr = (c.maxX + R) - p.x, dn = p.z - (c.minZ - R), df = (c.maxZ + R) - p.z;
          var m = Math.min(dl, dr, dn, df);
          if (m === dl) p.x = c.minX - R; else if (m === dr) p.x = c.maxX + R; else if (m === dn) p.z = c.minZ - R; else p.z = c.maxZ + R;
        }
      });
      peopleSys.collide(p);                         // people are solid too
    }

    /* ============================================ merge static meshes (speed) */
    // Thousands of boards, legs and leaves would cost one draw call each.
    // Meshes that never move and share a material are joined into one mesh.
    (function () {
      scene.updateMatrixWorld(true);
      var skip = new Set();
      ceilingParts.forEach(function (o) { o.traverse(function (c) { skip.add(c); }); });
      var groups = {};
      scene.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || skip.has(o) || o.userData.noMerge || o.userData.shelf) return;
        if (Array.isArray(o.material) || !o.geometry.attributes.uv || !o.geometry.attributes.normal) return;
        var key = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '');
        (groups[key] = groups[key] || []).push(o);
      });
      Object.keys(groups).forEach(function (key) {
        var list = groups[key];
        if (list.length < 2) return;
        var pos = [], nor = [], uv = [];
        list.forEach(function (m) {
          var geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
          geo.applyMatrix4(m.matrixWorld);
          pos.push(geo.attributes.position.array);
          nor.push(geo.attributes.normal.array);
          uv.push(geo.attributes.uv.array);
          m.parent.remove(m);
        });
        function join(parts, size) {
          var n = 0; parts.forEach(function (p) { n += p.length; });
          var out = new Float32Array(n), off = 0;
          parts.forEach(function (p) { out.set(p, off); off += p.length; });
          return new THREE.BufferAttribute(out, size);
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', join(pos, 3));
        g.setAttribute('normal', join(nor, 3));
        g.setAttribute('uv', join(uv, 2));
        var merged = new THREE.Mesh(g, list[0].material);
        merged.castShadow = list[0].castShadow;
        merged.receiveShadow = list[0].receiveShadow;
        scene.add(merged);
      });
    })();

    // Approximate diffuse bounce in room coordinates, including instanced spines.
    // Direct sunlight, lamp highlights and emissive signs stay independent.
    function roomLight(shader) {
      shader.uniforms.groundShade = { value: groundShade };
      shader.vertexShader = 'varying vec3 roomP;\n' + shader.vertexShader.replace('#include <project_vertex>', `
        #include <project_vertex>
        vec4 localP = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          localP = instanceMatrix * localP;
        #endif
        roomP = (modelMatrix * localP).xyz;
      `);
      shader.fragmentShader = 'varying vec3 roomP; uniform sampler2D groundShade;\n' +
        shader.fragmentShader.replace('#include <aomap_fragment>', `
        #include <aomap_fragment>
        vec3 p = roomP;
        vec2 edge = vec2(22.,16.)-abs(p.xz);
        float wallDist = min(edge.x,edge.y);
        float ao = mix(.78,1.,smoothstep(.02,1.7,wallDist));
        ao *= mix(.60,1.,smoothstep(0.,.54,p.y));
        vec3 windowDelta = (p-vec3(-22.,3.8,2.5))/vec3(10.,6.,6.);
        vec3 ambient = vec3(.78,.76,.74) + vec3(1.55,1.92,2.4)*exp(-dot(windowDelta,windowDelta));
        vec2 lamp = vec2(abs(p.x)-10.45, min(abs(p.z-5.4),abs(p.z+8.1)));
        float pools = exp(-dot(lamp,lamp)*.13);
        ambient += vec3(.78,.49,.24)*pools;
        if (p.y < .025) {
          ao = mix(.32,1.,smoothstep(.35,1.9,wallDist));
          ao *= texture2D(groundShade,vec2(.5)+p.xz/vec2(44.,-32.)).r;
        }
        if (wallDist < .58 && p.y < 4.5) {
          float row = fract((p.y-.12)/.6257143);
          float strip = smoothstep(.05,.46,wallDist)*exp(-3.2*(1.-row));
          ambient += vec3(3.6,2.4,1.35)*strip;
        }
        // Low-intensity bounce reaches the upper bookcases and the beam faces.
        ambient += vec3(.26,.17,.09)*smoothstep(3.8,7.6,p.y);
        if (p.y > 7.25) {
      // Warm washes and soft shadows follow the curved ceiling rings.
      float ringRadius = length(vec2(p.x / 1.35, p.z));
      float ringDist = min(min(abs(ringRadius - 3.2), abs(ringRadius - 6.4)), min(abs(ringRadius - 9.6), min(abs(ringRadius - 12.8), abs(ringRadius - 15.1))));
      ao *= mix(.55, 1., smoothstep(.08, .48, ringDist));
      if (p.y > 7.599) totalEmissiveRadiance += vec3(1., .61, .27) * (.075 + 1.05 * exp(-2.4 * ringDist) + .55 * exp(-18. * ringDist));
              }
        reflectedLight.indirectDiffuse *= ambient*ao;
        reflectedLight.indirectSpecular *= mix(.38,1.,ao);
      `);
    }
    scene.traverse(function(o) {
      if (o.material && o.material.isMeshStandardMaterial) o.material.onBeforeCompile = roomLight;
    });

    return {
      scene: scene,
      floor: floor,
      ceilingParts: ceilingParts,
      hitMeshes: hitMeshes,
      shelves: shelves,
      seatHits: seatHits,
      freeSeats: freeSeats,
      setReturnTarget: setReturnTarget,
      exitHit: exitHit,
      setExitGlow: setExitGlow,
      openDoors: openDoors,
      exitView: { pos: new THREE.Vector3(0, EYE, HD - 3.4), yaw: Math.PI, pitch: 0.04 },
      exitOut: new THREE.Vector3(0, EYE, HD + 1.4),
      setSeatsVisible: setSeatsVisible,
      setSeatHover: setSeatHover,
      collide: collide,
      spawn: { pos: new THREE.Vector3(0, EYE, 11.5), yaw: 0 },
      idle: { pos: new THREE.Vector3(0, 2.6, 14.6), yaw: 0, pitch: -0.07 },
      orbit: { dist: 46, min: 20, max: 75, target: new THREE.Vector3(0, 1.5, 0) },
      exposure: 1.14,
      update: update,
      size: { HW: HW, HD: HD, WALL_H: WALL_H, EYE: EYE }
    };
  };
})();
