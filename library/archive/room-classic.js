/*
 * room.js: builds the realistic library room for the Code Library.
 *
 *   var room = buildLibraryRoom(THREE, renderer, courses);
 *
 * Everything (wood, wallpaper, rug, book spines, sky, fire) is drawn with
 * <canvas> at start-up, so there are no image files and it works offline.
 * Returns the scene plus what library.js needs for picking and walking.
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

  window.buildLibraryRoom = function (THREE, renderer, courses) {
    var HW = 14, HD = 11, WALL_H = 6, EYE = 1.7;
    var rnd = seeded(2024);
    var aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0807);
    scene.fog = new THREE.Fog(0x0b0807, 30, 75);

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
    function speckle(g, w, h, count, alpha) {
      for (var i = 0; i < count; i++) {
        g.fillStyle = rnd() < 0.55 ? 'rgba(0,0,0,' + alpha + ')' : 'rgba(255,240,220,' + alpha * 0.6 + ')';
        g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
      }
    }
    // wavy wood grain inside a rectangle
    function grain(g, x, y, w, h, hue, sat, light, vertical) {
      g.save();
      g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = 'hsl(' + hue + ',' + sat + '%,' + light + '%)';
      g.fillRect(x, y, w, h);
      var span = vertical ? w : h, lines = Math.max(6, Math.floor(span / 2.5));
      for (var i = 0; i < lines; i++) {
        var a = 0.04 + rnd() * 0.12, dark = rnd() < 0.72;
        g.strokeStyle = dark ? 'rgba(25,12,4,' + a + ')' : 'rgba(255,215,160,' + a * 0.45 + ')';
        g.lineWidth = 0.5 + rnd() * 1.8;
        var off = rnd() * span, amp = 0.5 + rnd() * 3.5, freq = 0.004 + rnd() * 0.02, ph = rnd() * 6.28;
        g.beginPath();
        var len = vertical ? h : w;
        for (var s = 0; s <= len; s += 6) {
          var o = off + Math.sin(s * freq + ph) * amp;
          if (vertical) { if (s === 0) g.moveTo(x + o, y + s); else g.lineTo(x + o, y + s); }
          else { if (s === 0) g.moveTo(x + s, y + o); else g.lineTo(x + s, y + o); }
        }
        g.stroke();
      }
      // a knot now and then
      if (rnd() < 0.35) {
        var kx = x + rnd() * w, ky = y + rnd() * h, kr = 3 + rnd() * 6;
        var kg = g.createRadialGradient(kx, ky, 0, kx, ky, kr * 2.5);
        kg.addColorStop(0, 'rgba(30,14,5,0.55)'); kg.addColorStop(1, 'rgba(30,14,5,0)');
        g.fillStyle = kg; g.fillRect(kx - kr * 3, ky - kr * 3, kr * 6, kr * 6);
      }
      g.restore();
    }
    function std(params) { return new THREE.MeshStandardMaterial(params); }
    function box(w, h, d, mat, x, y, z, parent, shadow) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
      (parent || scene).add(m);
      return m;
    }
    function cyl(rt, rb, h, mat, x, y, z, parent, seg) {
      var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 24), mat);
      m.position.set(x, y, z);
      m.castShadow = true; m.receiveShadow = true;
      (parent || scene).add(m);
      return m;
    }
    function rect(minX, maxX, minZ, maxZ) { colliders.push({ minX: minX, maxX: maxX, minZ: minZ, maxZ: maxZ }); }

    /* soft round glow, used for every light bulb and flame (a cheap "bloom") */
    var glowTex = canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.2, 'rgba(255,255,255,0.55)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.12)');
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
    /* dark soft patch under furniture so it sits on the floor */
    var contactTex = canvasTex(128, 128, function (g) {
      var gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    });
    var contactMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    function contact(w, d, x, z, rotY) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), contactMat);
      m.rotation.set(-Math.PI / 2, 0, rotY || 0);
      m.position.set(x, 0.012, z);
      scene.add(m);
    }

    /* ======================================================== environment */
    // A tiny glowing "room" rendered into a reflection map, so varnish, brass
    // and leather pick up warm reflections (the same trick as RoomEnvironment).
    (function () {
      var env = new THREE.Scene();
      var shell = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.035, 0.02), side: THREE.BackSide }));
      env.add(shell);
      function panel(w, h, d, r, g2, b, x, y, z) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g2, b) }));
        m.position.set(x, y, z); env.add(m);
      }
      panel(6, 0.3, 3, 4.0, 2.6, 1.4, 0, 5.6, -1);      // chandelier
      panel(2, 0.3, 2, 2.6, 1.7, 0.9, -7, 5.4, -3);     // pendants
      panel(2, 0.3, 2, 2.6, 1.7, 0.9, 7, 5.4, -3);
      panel(3, 1.4, 0.3, 4.0, 1.6, 0.45, 0, 0.8, 11.5); // fireplace
      panel(2.2, 3.2, 0.3, 0.12, 0.16, 0.35, -7, 3, 11.8); // night windows
      panel(2.2, 3.2, 0.3, 0.12, 0.16, 0.35, 7, 3, 11.8);
      var pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(env, 0.04).texture;
      pmrem.dispose();
    })();

    /* ============================================================= textures */
    var floorRoughCanvas = null;
    var floorTex = canvasTex(1024, 1024, function (g, w, h) {
      var rc = document.createElement('canvas'); rc.width = w; rc.height = h;
      var rg = rc.getContext('2d');
      rg.fillStyle = 'rgb(110,110,110)'; rg.fillRect(0, 0, w, h);
      var rows = 8, rh = h / rows;
      for (var r = 0; r < rows; r++) {
        var x = -rnd() * 400;
        while (x < w) {
          var len = 280 + rnd() * 380;
          grain(g, x, r * rh, len, rh, 24 + rnd() * 5, 40 + rnd() * 8, 19 + rnd() * 5, false);
          var rv = 100 + rnd() * 30;
          rg.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')';
          rg.fillRect(x, r * rh, len, rh);
          g.fillStyle = 'rgba(8,4,2,0.75)';
          g.fillRect(x, r * rh, 2, rh);
          rg.fillStyle = 'rgb(210,210,210)'; rg.fillRect(x, r * rh, 2, rh);
          x += len;
        }
        g.fillStyle = 'rgba(8,4,2,0.8)';
        g.fillRect(0, r * rh, w, 2);
        rg.fillStyle = 'rgb(220,220,220)'; rg.fillRect(0, r * rh, w, 2);
      }
      speckle(g, w, h, 9000, 0.06);
      floorRoughCanvas = rc;
    }, 19, 15);
    var floorRough = new THREE.CanvasTexture(floorRoughCanvas);
    floorRough.wrapS = floorRough.wrapT = THREE.RepeatWrapping;
    floorRough.repeat.set(19, 15);

    function woodTex(vertical, hue, light) {
      return canvasTex(512, 512, function (g, w, h) {
        grain(g, 0, 0, w, h, hue, 42, light, vertical);
        speckle(g, w, h, 3000, 0.05);
      });
    }
    var walnutH = woodTex(false, 22, 20), walnutV = woodTex(true, 22, 20), darkWood = woodTex(false, 18, 12);

    var wainscotTex = canvasTex(512, 256, function (g, w, h) {
      grain(g, 0, 0, w, h, 20, 40, 16, false);
      for (var p = 0; p < 2; p++) {
        var x0 = p * 256 + 22, y0 = 26, pw = 212, ph = 204;
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x0, y0, pw, ph);
        grain(g, x0 + 10, y0 + 10, pw - 20, ph - 20, 22, 42, 19, true);
        g.strokeStyle = 'rgba(255,210,150,0.18)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(x0, y0 + ph); g.lineTo(x0, y0); g.lineTo(x0 + pw, y0); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,0.55)';
        g.beginPath(); g.moveTo(x0 + pw, y0); g.lineTo(x0 + pw, y0 + ph); g.lineTo(x0, y0 + ph); g.stroke();
      }
    });

    var wallpaperTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#26382d'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.015)'; g.fillRect(i * 44, 0, 20, h); }
      g.strokeStyle = 'rgba(214,190,130,0.07)'; g.fillStyle = 'rgba(214,190,130,0.04)'; g.lineWidth = 1.5;
      var spots = [[64, 64], [192, 192], [192, -64], [64, 320], [-64, 192], [320, 64]];
      spots.forEach(function (p) {
        g.save(); g.translate(p[0], p[1]);
        for (var k = 0; k < 4; k++) {
          g.rotate(Math.PI / 2);
          g.beginPath(); g.ellipse(0, 26, 10, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
          g.beginPath(); g.arc(18, 18, 6, 0, Math.PI * 2); g.stroke();
        }
        g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
        g.restore();
      });
      speckle(g, w, h, 1500, 0.04);
    }, 35, 6);

    var rugTex = canvasTex(1024, 680, function (g, w, h) {
      g.fillStyle = '#4a1316'; g.fillRect(0, 0, w, h);
      function band(inset, width, color) { g.strokeStyle = color; g.lineWidth = width; g.strokeRect(inset + width / 2, inset + width / 2, w - inset * 2 - width, h - inset * 2 - width); }
      band(0, 56, '#18203a'); band(56, 8, '#8f6b33'); band(64, 34, '#5a2020'); band(98, 6, '#8f6b33');
      // little diamonds in the border
      g.fillStyle = '#9c7a44';
      for (var bx = 30; bx < w; bx += 40) { diamond(bx, 28, 9); diamond(bx, h - 28, 9); }
      for (var by = 30; by < h; by += 40) { diamond(28, by, 9); diamond(w - 28, by, 9); }
      function diamond(x, y, s) { g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); }
      // field motifs
      for (var fy = 140; fy < h - 120; fy += 46) for (var fx = 140; fx < w - 120; fx += 46) {
        g.fillStyle = ((fx + fy) / 46) % 2 ? 'rgba(170,135,80,0.28)' : 'rgba(27,36,64,0.45)';
        diamond(fx, fy, 6);
      }
      // centre medallion
      g.save(); g.translate(w / 2, h / 2);
      [[230, 150, '#18203a'], [210, 135, '#8f6b33'], [196, 124, '#5a2020'], [140, 90, '#18203a'], [100, 64, '#a8916a'], [70, 44, '#4a1316']].forEach(function (e) {
        g.fillStyle = e[2]; g.beginPath(); g.ellipse(0, 0, e[0], e[1], 0, 0, Math.PI * 2); g.fill();
      });
      g.fillStyle = '#c9a45a';
      for (var k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, 105, 10, 26, 0, 0, Math.PI * 2); g.fill(); }
      g.restore();
      // wool texture
      for (var i = 0; i < 26000; i++) {
        g.fillStyle = rnd() < 0.6 ? 'rgba(0,0,0,0.12)' : 'rgba(255,230,200,0.04)';
        g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 2);
      }
    });

    var leatherTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 9000; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.03 + rnd() * 0.08) + ')'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); }
      for (var c = 0; c < 40; c++) {
        g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1;
        g.beginPath(); var x = rnd() * w, y = rnd() * h; g.moveTo(x, y);
        for (var s = 0; s < 4; s++) { x += (rnd() - 0.5) * 30; y += (rnd() - 0.5) * 30; g.lineTo(x, y); }
        g.stroke();
      }
    }, 2, 2);

    var brickTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = '#3a2f2a'; g.fillRect(0, 0, w, h);
      var bh = 32, bw = 96;
      for (var r = 0; r < h / bh; r++) for (var c = -1; c < w / bw + 1; c++) {
        var x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh;
        var l = 16 + rnd() * 9;
        g.fillStyle = 'hsl(' + (10 + rnd() * 10) + ',' + (25 + rnd() * 12) + '%,' + l + '%)';
        g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      }
      speckle(g, w, h, 6000, 0.1);
    }, 2, 1.4);

    var pagesTex = canvasTex(64, 64, function (g, w, h) {
      g.fillStyle = '#eadfc4'; g.fillRect(0, 0, w, h);
      for (var y = 0; y < h; y += 2) { g.fillStyle = 'rgba(120,100,70,' + (0.08 + rnd() * 0.1) + ')'; g.fillRect(0, y, w, 1); }
    });

    var skyTex = canvasTex(256, 512, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#070b1c'); gr.addColorStop(0.55, '#16204a'); gr.addColorStop(0.8, '#3b2d52'); gr.addColorStop(1, '#6a3f3a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.7) + ')'; var s = rnd() < 0.1 ? 2 : 1; g.fillRect(rnd() * w, rnd() * h * 0.7, s, s); }
      // distant rooftops and trees with warm windows
      g.fillStyle = '#0a0a12';
      for (var x = 0; x < w; x += 18 + rnd() * 30) {
        var bh = 40 + rnd() * 70, bw = 24 + rnd() * 40;
        g.fillRect(x, h - bh, bw, bh);
        for (var wy = h - bh + 8; wy < h - 6; wy += 12) for (var wx = x + 5; wx < x + bw - 6; wx += 10)
          if (rnd() < 0.25) { g.fillStyle = 'rgba(255,190,100,0.85)'; g.fillRect(wx, wy, 4, 5); g.fillStyle = '#0a0a12'; }
      }
      for (var t = 0; t < 12; t++) { g.beginPath(); g.arc(rnd() * w, h - 40 - rnd() * 30, 18 + rnd() * 22, 0, Math.PI * 2); g.fill(); }
    });

    var flameTex = canvasTex(128, 256, function (g, w, h) {
      var gr = g.createRadialGradient(64, 200, 4, 64, 170, 120);
      gr.addColorStop(0, 'rgba(255,250,220,1)');
      gr.addColorStop(0.2, 'rgba(255,200,90,0.95)');
      gr.addColorStop(0.5, 'rgba(255,110,30,0.6)');
      gr.addColorStop(1, 'rgba(160,30,0,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(64, 10);
      g.bezierCurveTo(110, 110, 120, 200, 64, 250);
      g.bezierCurveTo(8, 200, 18, 110, 64, 10);
      g.fill();
    });

    function paintingTex() {
      return canvasTex(512, 340, function (g, w, h) {
        var gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#e9b872'); gr.addColorStop(0.45, '#c8734a'); gr.addColorStop(1, '#3d2a2a');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(255,240,200,0.9)'; g.beginPath(); g.arc(w * 0.68, h * 0.42, 30, 0, Math.PI * 2); g.fill();
        [['#5b3b34', 0.62], ['#3e2a2a', 0.72], ['#241a1c', 0.84]].forEach(function (l) {
          g.fillStyle = l[0]; g.beginPath(); g.moveTo(0, h);
          for (var x = 0; x <= w; x += 16) g.lineTo(x, h * l[1] + Math.sin(x * 0.012 + l[1] * 9) * 26 + Math.sin(x * 0.04) * 8);
          g.lineTo(w, h); g.fill();
        });
        for (var i = 0; i < 5000; i++) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(rnd() * w, rnd() * h, 2, 1); }
      });
    }

    /* ============================================================ materials */
    var M = {
      floor: std({ map: floorTex, roughnessMap: floorRough, roughness: 0.72, metalness: 0, envMapIntensity: 0.7 }),
      walnut: std({ map: walnutH, roughness: 0.5, envMapIntensity: 0.6 }),
      walnutV: std({ map: walnutV, roughness: 0.5, envMapIntensity: 0.6 }),
      dark: std({ map: darkWood, roughness: 0.6, envMapIntensity: 0.4 }),
      ceiling: std({ color: 0x2a1d15, roughness: 0.9 }),
      brass: std({ color: 0xc9a25a, metalness: 1, roughness: 0.32 }),
      leather: std({ color: 0x5a2c18, map: leatherTex, roughness: 0.42, envMapIntensity: 0.9 }),
      leatherGreen: std({ color: 0x1f3d2a, map: leatherTex, roughness: 0.5 }),
      brick: std({ map: brickTex, roughness: 0.95 }),
      stone: std({ color: 0x3b3531, roughness: 0.85 }),
      black: std({ color: 0x0a0807, roughness: 1 }),
      rug: std({ map: rugTex, roughness: 1, envMapIntensity: 0.2 }),
      velvet: std({ color: 0x5a1218, roughness: 0.85 }),
      pages: std({ map: pagesTex, roughness: 0.9 }),
      cream: std({ color: 0xf1e6cf, roughness: 0.7 }),
      plant: [0x2f5a2c, 0x3b6b33, 0x27492a, 0x467a3a].map(function (c) { return std({ color: c, roughness: 0.65, side: THREE.DoubleSide }); }),
      pot: std({ color: 0x8a4b32, roughness: 0.8 }),
      shadeGlass: std({ color: 0x1d5a34, emissive: 0x2f8a4e, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }),
      fabricShade: std({ color: 0xf4e3c0, emissive: 0xffc078, emissiveIntensity: 0.7, roughness: 0.9, side: THREE.DoubleSide }),
      bulb: new THREE.MeshBasicMaterial({ color: 0xffe2b0 })
    };

    /* ================================================================ room */
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), M.floor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), M.ceiling);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = WALL_H;
    scene.add(ceiling); ceilingParts.push(ceiling);
    for (var bz = -HD + 2.2; bz < HD; bz += 3.6) {
      var beam = box(HW * 2, 0.32, 0.36, M.dark, 0, WALL_H - 0.16, bz, null, false);
      ceilingParts.push(beam);
    }

    // walls: wood panelling below a chair rail, wallpaper above, crown moulding on top
    var PANEL_H = 1.15;
    function wall(len, x, z, ry) {
      var g = new THREE.Group();
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      var wp = wallpaperTex.clone(); wp.needsUpdate = true; wp.repeat.set(len / 0.8, (WALL_H - PANEL_H) / 0.8);
      var upper = new THREE.Mesh(new THREE.PlaneGeometry(len, WALL_H - PANEL_H), std({ map: wp, roughness: 0.9, envMapIntensity: 0.3 }));
      upper.position.y = PANEL_H + (WALL_H - PANEL_H) / 2; upper.receiveShadow = true; g.add(upper);
      var ws = wainscotTex.clone(); ws.needsUpdate = true; ws.repeat.set(len / 2.3, 1);
      var lower = new THREE.Mesh(new THREE.PlaneGeometry(len, PANEL_H), std({ map: ws, roughness: 0.55, envMapIntensity: 0.5 }));
      lower.position.y = PANEL_H / 2; lower.receiveShadow = true; g.add(lower);
      box(len, 0.07, 0.07, M.walnut, 0, PANEL_H, 0.035, g, false);          // chair rail
      box(len, 0.18, 0.05, M.dark, 0, 0.09, 0.025, g, false);              // skirting board
      box(len, 0.22, 0.14, M.walnut, 0, WALL_H - 0.11, 0.07, g, false);    // crown moulding
    }
    wall(HW * 2, 0, -HD, 0);
    wall(HW * 2, 0, HD, Math.PI);
    wall(HD * 2, -HW, 0, Math.PI / 2);
    wall(HD * 2, HW, 0, -Math.PI / 2);

    /* ============================================================ lighting */
    scene.add(new THREE.HemisphereLight(0xffd9b0, 0x2a1a10, 0.35));

    // chandelier over the desk: the light that casts soft shadows
    var key = new THREE.SpotLight(0xffc690, 1.6, 26, 1.2, 0.85, 1);
    key.position.set(0, WALL_H - 0.5, -1);
    key.target.position.set(0, 0, -1);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 24;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
    scene.add(key); scene.add(key.target);

    var fill = new THREE.PointLight(0xffb878, 0.55, 30, 1.2);
    fill.position.set(0, 4.2, -1); scene.add(fill);

    // chandelier body
    (function () {
      var g = new THREE.Group(); g.position.set(0, WALL_H, -1); scene.add(g); ceilingParts.push(g);
      cyl(0.015, 0.015, 1.0, M.brass, 0, -0.5, 0, g, 8);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 10, 40), M.brass);
      ring.rotation.x = Math.PI / 2; ring.position.y = -1.15; g.add(ring);
      for (var i = 0; i < 8; i++) {
        var a = i / 8 * Math.PI * 2, x = Math.cos(a) * 0.75, z = Math.sin(a) * 0.75;
        cyl(0.035, 0.035, 0.16, M.cream, x, -1.06, z, g, 10);
        var b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M.bulb); b.position.set(x, -0.95, z); g.add(b);
        glow(0xffc98a, 0.55, 0.85, x, -0.95, z, g);
      }
      glow(0xffb870, 3.2, 0.25, 0, -1.0, 0, g);
    })();

    // pendant lamps over the side aisles
    [[-7.5, -3.5], [7.5, -3.5], [-7.5, 3.5], [7.5, 3.5]].forEach(function (p, i) {
      var g = new THREE.Group(); g.position.set(p[0], WALL_H, p[1]); scene.add(g); ceilingParts.push(g);
      cyl(0.01, 0.01, 1.4, M.black, 0, -0.7, 0, g, 6);
      var shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.42, 0.34, 28, 1, true), M.brass);
      shade.position.y = -1.55; g.add(shade);
      var b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), M.bulb); b.position.y = -1.68; g.add(b);
      glow(0xffc27a, 1.4, 0.75, 0, -1.72, 0, g);
      if (i < 2) {                                  // only two real lights, to keep it fast
        var l = new THREE.PointLight(0xffb468, 0.85, 20, 1.3);
        l.position.set(p[0], WALL_H - 1.8, p[1] + 3.5); scene.add(l);
      }
    });

    // cool moonlight through the windows, for a little contrast
    var moon = new THREE.DirectionalLight(0x7d8fd0, 0.18);
    moon.position.set(-4, 6, 14); scene.add(moon);

    /* ================================================================ rugs */
    var rug = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 5.6), M.rug);
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.008, -1); rug.receiveShadow = true; scene.add(rug);
    var rug2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.4), M.rug);
    rug2.rotation.x = -Math.PI / 2; rug2.position.set(0, 0.008, 8.1); rug2.receiveShadow = true; scene.add(rug2);

    /* ================================================================ desk */
    (function () {
      var g = new THREE.Group(); g.position.set(0, 0, -1); scene.add(g);
      box(3.2, 0.07, 1.6, M.walnut, 0, 0.78, 0, g);
      var inlay = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.15), M.leatherGreen);
      inlay.rotation.x = -Math.PI / 2; inlay.position.set(0, 0.818, 0); inlay.receiveShadow = true; g.add(inlay);
      [-1.12, 1.12].forEach(function (x) {
        box(0.86, 0.74, 1.45, M.walnutV, x, 0.38, 0, g);
        for (var d = 0; d < 3; d++) {
          box(0.74, 0.2, 0.02, M.walnut, x, 0.16 + d * 0.23, 0.735, g, false);
          cyl(0.012, 0.012, 0.12, M.brass, x, 0.16 + d * 0.23, 0.76, g, 8).rotation.z = Math.PI / 2;
        }
      });
      // banker's lamp
      cyl(0.11, 0.13, 0.04, M.brass, 0.95, 0.835, -0.35, g, 24);
      cyl(0.012, 0.012, 0.38, M.brass, 0.95, 1.03, -0.35, g, 8);
      var shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 24, 1, true, 0, Math.PI), M.shadeGlass);
      shade.rotation.z = Math.PI / 2; shade.rotation.y = 0; shade.position.set(0.95, 1.2, -0.3); g.add(shade);
      var lampLight = new THREE.PointLight(0xffc98a, 0.9, 6, 2);
      lampLight.position.set(0.95, 1.12, -0.25); g.add(lampLight);
      glow(0xffcf8a, 0.9, 0.7, 0.95, 1.1, -0.25, g);
      // books on the desk
      var stack = [0x5b1a1a, 0x1f3350, 0x264a2e, 0x6b4a2a];
      stack.forEach(function (c, i) {
        var b = box(0.42 - i * 0.03, 0.07, 0.3 - i * 0.02, std({ color: c, roughness: 0.7 }), -1.05, 0.855 + i * 0.07, -0.25, g);
        b.rotation.y = (rnd() - 0.5) * 0.4;
      });
      // open book
      [-1, 1].forEach(function (side) {
        var p = box(0.32, 0.02, 0.44, M.pages, side * 0.17, 0.84, 0.15, g);
        p.rotation.z = -side * 0.08;
      });
      // inkwell and pen
      cyl(0.05, 0.06, 0.08, std({ color: 0x101820, roughness: 0.1, metalness: 0.2 }), 0.55, 0.86, 0.35, g, 16);
      var pen = cyl(0.008, 0.008, 0.28, M.black, 0.4, 0.83, 0.42, g, 8); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5;
      // chair behind the desk
      var chair = new THREE.Group(); chair.position.set(0, 0, -1.25); g.add(chair);
      box(0.6, 0.08, 0.55, M.leather, 0, 0.5, 0, chair);
      [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24]].forEach(function (q) { box(0.05, 0.5, 0.05, M.walnutV, q[0], 0.25, q[1], chair); });
      box(0.6, 0.6, 0.06, M.leather, 0, 0.85, -0.26, chair);
      contact(4.2, 2.6, 0, -1);
      rect(-1.8, 1.8, -2.4, -0.1);
    })();

    /* ========================================================== fireplace */
    (function () {
      var z = HD - 0.35;
      box(3.9, 2.7, 0.7, M.brick, 0, 1.35, z);
      box(4.4, 0.14, 0.85, M.walnut, 0, 2.75, z - 0.05);                 // mantel
      box(2.1, 1.35, 0.06, M.black, 0, 0.72, z - 0.37, null, false);      // the opening
      box(4.6, 0.08, 1.2, M.stone, 0, 0.04, z - 0.85);                   // hearth
      // glowing embers at the back
      var ember = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xff6a20, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
      ember.position.set(0, 0.32, z - 0.39); ember.rotation.y = Math.PI; scene.add(ember);
      // logs
      [[-0.35, 0.2, 0.4], [0.35, 0.2, -0.4], [0, 0.36, 0.1]].forEach(function (l) {
        var log = cyl(0.11, 0.12, 1.2, std({ color: 0x3a2418, roughness: 1 }), l[0] * 0.3, l[1], z - 0.55, null, 12);
        log.rotation.z = Math.PI / 2; log.rotation.y = l[2];
      });
      // flames (sprites always face you, so the fire looks round from any angle)
      for (var i = 0; i < 11; i++) {
        var f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        var fx = -0.6 + i * 0.12 + (rnd() - 0.5) * 0.08;
        f.position.set(fx, 0.6, z - 0.5 + (rnd() - 0.5) * 0.12);
        var base = 0.35 + rnd() * 0.4 * (1 - Math.abs(fx));
        f.scale.set(base * 0.55, base, 1);
        scene.add(f);
        animated.push({ kind: 'flame', obj: f, base: base, x: fx, seed: rnd() * 10 });
      }
      var fireLight = new THREE.PointLight(0xff7a30, 1.6, 13, 1.6);
      fireLight.position.set(0, 0.8, z - 1.0); scene.add(fireLight);
      animated.push({ kind: 'firelight', obj: fireLight });
      var fireGlow = glow(0xff7a30, 3.0, 0.35, 0, 0.7, z - 0.7);
      animated.push({ kind: 'fireglow', obj: fireGlow });
      // candles and a clock on the mantel
      [-1.7, -1.45, 1.55].forEach(function (x, i) {
        var h = 0.22 + i * 0.06;
        cyl(0.035, 0.035, h, M.cream, x, 2.82 + h / 2, z - 0.1, null, 12);
        var fl = glow(0xffc070, 0.32, 0.9, x, 2.86 + h, z - 0.1);
        animated.push({ kind: 'candle', obj: fl, seed: rnd() * 10 });
      });
      box(0.4, 0.36, 0.16, M.dark, 0.6, 3.0, z - 0.1);
      var face = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), M.cream); face.position.set(0.6, 3.02, z - 0.19); face.rotation.y = Math.PI; scene.add(face);
      // painting above
      box(2.5, 1.7, 0.06, M.brass, 0, 4.25, HD - 0.05);
      var art = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.45), std({ map: paintingTex(), roughness: 0.8 }));
      art.position.set(0, 4.25, HD - 0.085); art.rotation.y = Math.PI; scene.add(art);
      contact(4.6, 1.6, 0, z - 0.6);
      rect(-2.4, 2.4, HD - 1.55, HD);
    })();

    /* ============================================================ windows */
    [-7.5, 7.5].forEach(function (x) {
      var z = HD - 0.04;
      var glass = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshBasicMaterial({ map: skyTex, fog: false }));
      glass.position.set(x, 3.05, z); glass.rotation.y = Math.PI; scene.add(glass);
      var fz = z - 0.06;
      box(2.4, 0.12, 0.14, M.walnut, x, 4.7, fz); box(2.4, 0.12, 0.14, M.walnut, x, 1.4, fz);
      box(0.12, 3.4, 0.14, M.walnut, x - 1.14, 3.05, fz); box(0.12, 3.4, 0.14, M.walnut, x + 1.14, 3.05, fz);
      box(0.05, 3.2, 0.08, M.walnut, x, 3.05, fz); box(2.2, 0.05, 0.08, M.walnut, x, 3.3, fz);
      box(2.6, 0.08, 0.35, M.walnut, x, 1.36, z - 0.18);                  // sill
      // velvet curtains with folds
      [-1, 1].forEach(function (s) {
        for (var k = 0; k < 4; k++) {
          var c = cyl(0.12, 0.14, 4.6, M.velvet, x + s * (1.3 + k * 0.17), 2.55, z - 0.28 - (k % 2) * 0.05, null, 10);
          c.castShadow = false;
        }
      });
      var rod = cyl(0.025, 0.025, 3.6, M.brass, x, 4.95, z - 0.28, null, 8); rod.rotation.z = Math.PI / 2;
      glow(0x6f86d0, 3.4, 0.08, x, 3.0, z - 0.1);
    });

    /* ==================================================== armchairs by fire */
    function armchair(x, z, ry) {
      var g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      box(1.0, 0.36, 0.95, M.leather, 0, 0.26, 0, g);
      box(0.78, 0.16, 0.78, M.leather, 0, 0.52, 0.06, g);
      box(1.0, 0.78, 0.24, M.leather, 0, 0.82, -0.36, g);
      var top = cyl(0.13, 0.13, 1.0, M.leather, 0, 1.2, -0.36, g, 16); top.rotation.z = Math.PI / 2;
      [-0.44, 0.44].forEach(function (ax) {
        box(0.2, 0.42, 0.95, M.leather, ax, 0.55, 0, g);
        var roll = cyl(0.12, 0.12, 0.95, M.leather, ax, 0.78, 0, g, 16); roll.rotation.x = Math.PI / 2;
      });
      [[-0.42, -0.4], [0.42, -0.4], [-0.42, 0.4], [0.42, 0.4]].forEach(function (q) { cyl(0.04, 0.03, 0.1, M.dark, q[0], 0.05, q[1], g, 8); });
      contact(1.7, 1.7, x, z, ry);
      rect(x - 0.75, x + 0.75, z - 0.75, z + 0.75);
    }
    armchair(-2.3, 7.3, 0.62);
    armchair(2.3, 7.3, -0.62);
    // little side table with a candle and a teacup
    cyl(0.42, 0.42, 0.04, M.walnut, 0, 0.6, 7.7, null, 32);
    cyl(0.05, 0.08, 0.58, M.walnutV, 0, 0.29, 7.7, null, 12);
    cyl(0.25, 0.28, 0.03, M.walnut, 0, 0.015, 7.7, null, 24);
    cyl(0.045, 0.045, 0.16, M.cream, 0.15, 0.7, 7.62, null, 12);
    var tcandle = glow(0xffc070, 0.35, 0.9, 0.15, 0.82, 7.62);
    animated.push({ kind: 'candle', obj: tcandle, seed: 3 });
    cyl(0.05, 0.04, 0.07, M.cream, -0.15, 0.655, 7.78, null, 16);
    contact(1.1, 1.1, 0, 7.7);
    rect(-0.5, 0.5, 7.2, 8.2);

    /* ======================================================== floor lamps */
    [[-12.6, 9.9], [12.6, 9.9]].forEach(function (p) {
      cyl(0.18, 0.2, 0.04, M.brass, p[0], 0.02, p[1], null, 20);
      cyl(0.015, 0.015, 1.7, M.brass, p[0], 0.87, p[1], null, 8);
      var shade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.38, 28, 1, true), M.fabricShade);
      shade.position.set(p[0], 1.85, p[1]); scene.add(shade);
      glow(0xffc27a, 1.6, 0.55, p[0], 1.85, p[1]);
      var l = new THREE.PointLight(0xffb060, 0.55, 8, 1.8);
      l.position.set(p[0], 1.7, p[1] - 0.3); scene.add(l);
      contact(0.9, 0.9, p[0], p[1]);
      rect(p[0] - 0.4, p[0] + 0.4, p[1] - 0.4, p[1] + 0.4);
    });

    /* ============================================================== plants */
    [[-12.5, -9.6], [12.5, -9.6]].forEach(function (p) {
      cyl(0.34, 0.26, 0.6, M.pot, p[0], 0.3, p[1], null, 20);
      var leafGeo = new THREE.SphereGeometry(0.22, 10, 6);
      for (var i = 0; i < 46; i++) {
        var a = rnd() * Math.PI * 2, h = 0.8 + rnd() * 1.6, r = 0.1 + rnd() * (0.25 + h * 0.18);
        var leaf = new THREE.Mesh(leafGeo, M.plant[Math.floor(rnd() * M.plant.length)]);
        leaf.position.set(p[0] + Math.cos(a) * r, h, p[1] + Math.sin(a) * r);
        leaf.scale.set(1, 0.12, 0.55 + rnd() * 0.3);
        leaf.rotation.set((rnd() - 0.5) * 0.9, a, (rnd() - 0.5) * 0.9);
        leaf.castShadow = true;
        scene.add(leaf);
      }
      cyl(0.02, 0.03, 1.8, M.dark, p[0], 1.2, p[1], null, 6);
      contact(1.2, 1.2, p[0], p[1]);
      rect(p[0] - 0.5, p[0] + 0.5, p[1] - 0.5, p[1] + 0.5);
    });

    /* ========================================================== bookshelves */
    var SLOTS = [
      { x: -8, z: -HD + 0.24, r: 0 }, { x: 0, z: -HD + 0.24, r: 0 }, { x: 8, z: -HD + 0.24, r: 0 },
      { x: -HW + 0.24, z: -3.5, r: Math.PI / 2 }, { x: -HW + 0.24, z: 4.5, r: Math.PI / 2 },
      { x: HW - 0.24, z: -3.5, r: -Math.PI / 2 }, { x: HW - 0.24, z: 4.5, r: -Math.PI / 2 }
    ];
    var LEATHER = ['#5b1a1a', '#1f3350', '#264a2e', '#4a2f1d', '#1c1a18', '#6b4a2a', '#3d2a4f', '#7a5a2e', '#2c4f5b', '#8c2f2f', '#d9cba8', '#3a3a3a'];
    // One texture per cover colour holds the spine (left half), the plain cover and
    // the page edges side by side, so each colour of book is a single draw call.
    var bookGeo = new THREE.BoxGeometry(1, 1, 1);
    (function () {
      var uv = bookGeo.attributes.uv;
      var region = [[0.5, 0.75], [0.5, 0.75], [0.75, 1], [0.75, 1], [0, 0.5], [0.5, 0.75]]; // +x -x +y -y +z(spine) -z
      for (var f = 0; f < 6; f++) for (var v = 0; v < 4; v++) {
        var i = f * 4 + v;
        uv.setX(i, region[f][0] + uv.getX(i) * (region[f][1] - region[f][0]));
      }
      bookGeo.clearGroups();
    })();
    var bookMats = LEATHER.map(function (col, ci) {
      var style = ci % 3;
      var spine = canvasTex(128, 256, function (g2, W2, h) {
        // cover and page edges on the right half
        g2.fillStyle = col; g2.fillRect(64, 0, 32, h);
        g2.fillStyle = '#eadfc4'; g2.fillRect(96, 0, 32, h);
        for (var py = 0; py < h; py += 2) { g2.fillStyle = 'rgba(120,100,70,' + (0.08 + rnd() * 0.1) + ')'; g2.fillRect(96, py, 32, 1); }
        g2.save(); g2.beginPath(); g2.rect(0, 0, 64, h); g2.clip();
        var g = g2, w = 64;
        g.fillStyle = col; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 900; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.04 + rnd() * 0.08) + ')'; g.fillRect(rnd() * w, rnd() * h, 1, 2); }
        var gold = col === '#d9cba8' ? '#6b4a2a' : '#c9a45a';
        g.fillStyle = gold;
        if (style === 0) { g.fillRect(0, 18, w, 5); g.fillRect(0, 27, w, 2); g.fillRect(0, h - 23, w, 5); g.fillRect(0, h - 29, w, 2); }
        if (style === 1) { for (var r = 0; r < 4; r++) g.fillRect(0, 40 + r * 52, w, 3); }
        if (style === 2) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(6, 60, w - 12, 60); g.strokeStyle = gold; g.lineWidth = 2; g.strokeRect(8, 62, w - 16, 56); g.fillStyle = gold; g.fillRect(14, 84, w - 28, 3); g.fillRect(18, 94, w - 36, 2); }
        // a few lines of "title" text
        g.fillStyle = gold; g.globalAlpha = 0.8;
        for (var t = 0; t < 2 + Math.floor(rnd() * 3); t++) g.fillRect(16 + rnd() * 8, 140 + t * 9, w - 40 + rnd() * 8, 2);
        g.globalAlpha = 1;
        g2.restore();
      });
      spine.wrapS = spine.wrapT = THREE.ClampToEdgeWrapping;
      return std({ map: spine, roughness: 0.65, envMapIntensity: 0.6 });
    });

    function plaqueTexture(course) {
      return canvasTex(1024, 192, function (g, w, h) {
        grain(g, 0, 0, w, h, 20, 40, 12, false);
        g.strokeStyle = '#c9a45a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
        g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
        var gold = g.createLinearGradient(0, 40, 0, 150);
        gold.addColorStop(0, '#f3d58e'); gold.addColorStop(0.5, '#c9a45a'); gold.addColorStop(1, '#8f6b2c');
        g.fillStyle = gold;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '600 78px Georgia, "Times New Roman", serif';
        g.fillText(course.title, w / 2, course.ready ? 84 : 78, w - 120);
        g.font = 'italic 34px Georgia, serif';
        g.fillStyle = course.ready ? '#e8c77a' : '#9a8a6a';
        g.fillText(course.ready ? '~ open the course ~' : '~ coming soon ~', w / 2, 146);
      }, 1, 1);
    }

    function makeShelf(course, slot, index) {
      var W = 6, H = 4.7, D = 0.45, ROWS = 8, PLINTH = 0.22;
      var g = new THREE.Group();
      g.position.set(slot.x, 0, slot.z); g.rotation.y = slot.r; scene.add(g);
      var frameMat = M.walnut.clone(); frameMat.emissive = new THREE.Color(0x000000);
      var sideMat = M.walnutV.clone(); sideMat.emissive = new THREE.Color(0x000000);
      box(W, H, 0.04, M.dark, 0, H / 2, -D / 2 + 0.02, g);                 // back
      [-W / 2 + 0.04, -1, 1, W / 2 - 0.04].forEach(function (x, i) {        // sides and dividers
        box(i === 0 || i === 3 ? 0.08 : 0.05, H, D, sideMat, x, H / 2, 0, g);
      });
      box(W + 0.1, PLINTH, D + 0.06, M.dark, 0, PLINTH / 2, 0.02, g);         // plinth
      var rowH = (H - PLINTH - 0.06) / ROWS;
      for (var r = 0; r <= ROWS; r++) box(W, 0.035, D, frameMat, 0, PLINTH + r * rowH, 0, g);
      box(W + 0.24, 0.12, D + 0.14, frameMat, 0, H + 0.06, 0.04, g);          // cornice
      box(W + 0.1, 0.62, 0.05, frameMat, 0, H + 0.43, 0.2, g);                // fascia that holds the plaque

      // books, bay by bay, row by row (instanced so thousands stay fast)
      var buckets = LEATHER.map(function () { return []; });
      var bays = [[-W / 2 + 0.08, -1.025], [-0.975, 0.975], [1.025, W / 2 - 0.08]];
      for (var row = 0; row < ROWS; row++) {
        var y0 = PLINTH + row * rowH + 0.0175;
        bays.forEach(function (bay) {
          var x = bay[0] + 0.01 + rnd() * 0.05;
          var favourite = Math.floor(rnd() * LEATHER.length);
          while (x < bay[1] - 0.04) {
            if (rnd() < 0.04) {                       // a small horizontal pile
              var pileW = 0.26 + rnd() * 0.06;
              if (x + pileW > bay[1]) break;
              for (var p = 0; p < 2 + Math.floor(rnd() * 3); p++) {
                var ph = 0.035 + rnd() * 0.02;
                buckets[Math.floor(rnd() * LEATHER.length)].push({ x: x + pileW / 2, y: y0 + p * 0.05 + ph / 2, w: pileW - p * 0.02, h: ph, d: 0.24 - p * 0.01, rz: 0, ry: (rnd() - 0.5) * 0.15 });
              }
              x += pileW + 0.02;
              continue;
            }
            if (rnd() < 0.035) { x += 0.1 + rnd() * 0.15; continue; }   // a gap
            var bw = 0.025 + rnd() * 0.045, bh = Math.min(rowH - 0.05, 0.24 + rnd() * 0.2), bd = 0.22 + rnd() * 0.12;
            if (x + bw > bay[1]) break;
            var ci = rnd() < 0.35 ? favourite : Math.floor(rnd() * LEATHER.length);
            var lean = 0;
            if (rnd() < 0.03) { lean = 0.12 + rnd() * 0.1; }
            buckets[ci].push({ x: x + bw / 2 + lean * bh * 0.5, y: y0 + bh / 2 * Math.cos(lean), w: bw, h: bh, d: bd, rz: -lean, ry: 0, z: D / 2 - bd / 2 - 0.02 - rnd() * 0.03 });
            x += bw + (lean ? bh * Math.sin(lean) + 0.01 : 0.002 + rnd() * 0.004);
          }
        });
      }
      var dummy = new THREE.Object3D(), tint = new THREE.Color();
      buckets.forEach(function (list, ci) {
        if (!list.length) return;
        var im = new THREE.InstancedMesh(bookGeo, bookMats[ci], list.length);
        list.forEach(function (b, k) {
          dummy.position.set(b.x, b.y, b.z !== undefined ? b.z : D / 2 - b.d / 2 - 0.03);
          dummy.rotation.set(0, b.ry || 0, b.rz || 0);
          dummy.scale.set(b.w, b.h, b.d);
          dummy.updateMatrix();
          im.setMatrixAt(k, dummy.matrix);
          var v = 0.82 + rnd() * 0.3; im.setColorAt(k, tint.setRGB(v, v, v));
        });
        im.castShadow = true; im.receiveShadow = true;
        g.add(im);
      });

      // brass-framed plaque with the course name, and a picture light above it
      var plaqueMat = std({ map: plaqueTexture(course), emissive: 0xffffff, roughness: 0.5 });
      plaqueMat.emissiveMap = plaqueMat.map;
      var baseGlow = course.ready ? 0.42 : 0.16;
      plaqueMat.emissiveIntensity = baseGlow;
      var plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.56), plaqueMat);
      plaque.position.set(0, H + 0.45, 0.236); g.add(plaque);
      box(3.1, 0.64, 0.02, M.brass, 0, H + 0.45, 0.225, g, false);
      var arm = cyl(0.015, 0.015, 0.3, M.brass, 0, H + 0.86, 0.32, g, 8); arm.rotation.x = Math.PI / 2.6;
      var lampBar = cyl(0.05, 0.05, 1.6, M.brass, 0, H + 0.92, 0.46, g, 16); lampBar.rotation.z = Math.PI / 2;
      var lampGlow = glow(0xffc98a, 1.0, course.ready ? 0.55 : 0.12, 0, H + 0.84, 0.5, g);
      lampGlow.scale.set(2.2, 0.55, 1);

      // invisible box that catches clicks
      var hit = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 5.8, 1.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.set(0, 2.9, 0.45);
      g.add(hit);

      var face = new THREE.Vector3(Math.sin(slot.r), 0, Math.cos(slot.r));
      contact(W + 0.6, 1.2, slot.x + face.x * 0.3, slot.z + face.z * 0.3, slot.r);
      var viewPos = new THREE.Vector3(slot.x, EYE, slot.z).addScaledVector(face, 5.2);
      var target = new THREE.Vector3(slot.x, 3.0, slot.z);
      var d = new THREE.Vector3().subVectors(target, viewPos);
      var shelf = {
        course: course,
        view: { pos: viewPos, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) },
        setGlow: function (v) {
          plaqueMat.emissiveIntensity = baseGlow + v * 0.5;
          lampGlow.material.opacity = (course.ready ? 0.55 : 0.12) + v * 0.4;
          frameMat.emissive.setRGB(0.09 * v, 0.05 * v, 0.02 * v);
          sideMat.emissive.copy(frameMat.emissive);
        }
      };
      hit.userData.shelf = shelf;
      hitMeshes.push(hit);
      shelves.push(shelf);
    }

    courses.forEach(function (c, i) {
      if (i < SLOTS.length) makeShelf(c, SLOTS[i], i);
      else if (window.console) console.warn('Library has only ' + SLOTS.length + ' shelves; "' + c.title + '" has none. Add a slot in room.js.');
    });
    for (var e = courses.length; e < SLOTS.length; e++) {
      makeShelf({ id: 'empty' + e, title: 'Empty Shelf', badge: '+', color: 0x5a6288, ready: false, blurb: 'Room for a future course.' }, SLOTS[e], e);
    }

    // a rolling library ladder on its brass rail
    var rail = cyl(0.02, 0.02, 22.6, M.brass, 0, 4.4, -HD + 0.56, null, 8); rail.rotation.z = Math.PI / 2;
    (function () {
      var g = new THREE.Group(); g.position.set(-4.75, 0, -9.65); g.rotation.x = -0.19; scene.add(g);
      [-0.28, 0.28].forEach(function (x) { box(0.05, 4.5, 0.07, M.walnutV, x, 2.25, 0, g); });
      for (var y = 0.35; y < 4.4; y += 0.36) box(0.56, 0.035, 0.06, M.walnut, 0, y, 0, g);
      contact(1, 0.8, -4.75, -9.6);
    })();

    /* ========================================================== dust motes */
    var DUST = 380, dustPos = new Float32Array(DUST * 3), dustSeed = [];
    for (var di = 0; di < DUST; di++) {
      dustPos[di * 3] = (rnd() - 0.5) * 18; dustPos[di * 3 + 1] = 0.4 + rnd() * 4.8; dustPos[di * 3 + 2] = (rnd() - 0.5) * 16;
      dustSeed.push(rnd() * 100);
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowTex, color: 0xffd9a0, size: 0.04, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(dust);

    /* ============================================================== update */
    function update(t, dt) {
      animated.forEach(function (a) {
        if (a.kind === 'flame') {
          var s = a.base * (0.85 + 0.25 * Math.sin(t * 9 + a.seed) * Math.sin(t * 5.3 + a.seed * 2));
          a.obj.scale.set(a.base * 0.55 * (0.9 + 0.1 * Math.sin(t * 7 + a.seed)), s, 1);
          a.obj.position.x = a.x + Math.sin(t * 3 + a.seed) * 0.03;
          a.obj.material.opacity = 0.75 + 0.25 * Math.sin(t * 11 + a.seed);
        } else if (a.kind === 'firelight') {
          a.obj.intensity = 1.45 + Math.sin(t * 7.3) * 0.18 + Math.sin(t * 13.1) * 0.12 + Math.sin(t * 2.1) * 0.1;
        } else if (a.kind === 'fireglow') {
          a.obj.material.opacity = 0.3 + Math.sin(t * 6.1) * 0.05;
        } else if (a.kind === 'candle') {
          a.obj.material.opacity = 0.75 + Math.sin(t * 12 + a.seed) * 0.12 + Math.sin(t * 7 + a.seed) * 0.08;
        }
      });
      var arr = dustGeo.attributes.position.array;
      for (var i = 0; i < DUST; i++) {
        arr[i * 3] += Math.sin(t * 0.2 + dustSeed[i]) * 0.0015;
        arr[i * 3 + 1] += 0.0016 * Math.sin(t * 0.13 + dustSeed[i] * 2) + 0.0004;
        if (arr[i * 3 + 1] > 5.3) arr[i * 3 + 1] = 0.4;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }

    /* keep the walker inside the room and out of the furniture */
    function collide(p) {
      p.x = Math.max(-HW + 1.15, Math.min(HW - 1.15, p.x));
      p.z = Math.max(-HD + 1.1, Math.min(HD - 1.0, p.z));
      var R = 0.35;
      colliders.forEach(function (c) {
        if (p.x > c.minX - R && p.x < c.maxX + R && p.z > c.minZ - R && p.z < c.maxZ + R) {
          var dl = p.x - (c.minX - R), dr = (c.maxX + R) - p.x, dn = p.z - (c.minZ - R), df = (c.maxZ + R) - p.z;
          var m = Math.min(dl, dr, dn, df);
          if (m === dl) p.x = c.minX - R; else if (m === dr) p.x = c.maxX + R; else if (m === dn) p.z = c.minZ - R; else p.z = c.maxZ + R;
        }
      });
    }

    /* ============================================ merge static meshes (speed) */
    // Hundreds of separate boards, legs and leaves cost one draw call each.
    // Meshes that never move and share a material are joined into one mesh.
    floor.userData.noMerge = true;
    (function () {
      scene.updateMatrixWorld(true);
      var skip = new Set();
      ceilingParts.forEach(function (o) { o.traverse(function (c) { skip.add(c); }); });
      var groups = {};
      scene.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || skip.has(o) || o.userData.noMerge || o.userData.shelf) return;
        if (Array.isArray(o.material) || !o.geometry.attributes.uv) return;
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

    return {
      scene: scene,
      floor: floor,
      ceilingParts: ceilingParts,
      hitMeshes: hitMeshes,
      shelves: shelves,
      collide: collide,
      spawn: { pos: new THREE.Vector3(0, EYE, 4.6), yaw: 0 },
      idle: { pos: new THREE.Vector3(0, 2.15, 9.4), yaw: 0, pitch: -0.06 },
      update: update,
      size: { HW: HW, HD: HD, WALL_H: WALL_H, EYE: EYE }
    };
  };
})();
