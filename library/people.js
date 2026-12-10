/*
 * people.js: the students in the Code Library.
 *
 *   var people = buildLibraryPeople(THREE, ctx);   // called from room.js
 *   people.update(t, dt, viewer);   // every frame; viewer = your position (or null)
 *   people.collide(pos);            // pushes you out of anyone standing or walking
 *
 * Each figure is a small jointed body (pelvis, spine, head, shoulders, elbows,
 * wrists, hips, knees, ankles). Arms and legs are placed with a two-bone solver,
 * so hands rest on tables and books and feet rest on the floor instead of
 * passing through furniture. Walkers use a heel-to-toe walk cycle.
 * Anyone you come close to stops or turns and looks at you for a few seconds.
 */
(function () {
  'use strict';

  window.buildLibraryPeople = function (THREE, ctx) {
    var scene = ctx.scene, seatList = ctx.seatList, seeded = ctx.seeded, rnd = ctx.rnd;
    var V3 = THREE.Vector3;

    /* ---------------------------------------------------------- geometry */
    var personMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
    function colored(geo, col, matrix) {
      var g = geo.index ? geo.toNonIndexed() : geo.clone();
      if (matrix) g.applyMatrix4(matrix);
      var c = new THREE.Color(col), n = g.attributes.position.count, arr = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      return g;
    }
    function mergeParts(parts) {
      function join(name) {
        var n = 0; parts.forEach(function (p) { n += p.attributes[name].array.length; });
        var out = new Float32Array(n), off = 0;
        parts.forEach(function (p) { out.set(p.attributes[name].array, off); off += p.attributes[name].array.length; });
        return new THREE.BufferAttribute(out, 3);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', join('position'));
      g.setAttribute('normal', join('normal'));
      g.setAttribute('color', join('color'));
      return g;
    }
    function partMesh(joint, parts) {
      var m = new THREE.Mesh(mergeParts(parts), personMat);
      m.userData.noMerge = true;
      joint.add(m);
    }
    function M4(x, y, z, rx, ry, rz, sx, sy, sz) {
      return new THREE.Matrix4().compose(new V3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)),
        new V3(sx || 1, sy || 1, sz || 1));
    }
    var capCache = {};
    function cap(r, len) { var k = r + ',' + len; return capCache[k] || (capCache[k] = new THREE.CapsuleGeometry(r, len, 4, 10)); }
    var sph = new THREE.SphereGeometry(1, 18, 14), cube = new THREE.BoxGeometry(1, 1, 1), tube = new THREE.CylinderGeometry(1, 1, 1, 12);
    function darker(hex, k) { return new THREE.Color(hex).multiplyScalar(k); }

    var SKIN = ['#f2cfb0', '#e3b48f', '#c68b63', '#9a6446', '#6e4630', '#f6d9c0'];
    var HAIR = ['#2b211b', '#4a3326', '#1c1a19', '#7a5636', '#b48a5a', '#8c8580', '#3a2a22'];
    var EYES = ['#3b2a20', '#2c3b4a', '#3e4a2f', '#2a2421'];
    var TOPS = ['#e8e1d3', '#a7ad98', '#3f4a5a', '#b07a5a', '#3a3633', '#d9c7a8', '#7f8f9a', '#f4f1ea', '#c9a36b'];
    var PANTS = ['#3c4656', '#2e2b28', '#c9b89b', '#6b5a48', '#55606b', '#8a8174'];
    var SHOES = ['#2a2623', '#ece6dc', '#6b4a33', '#3a3f46'];
    var BOOKS = ['#b98262', '#3e3935', '#8c9784', '#e9e1d3', '#3f4a5a', '#c9a98a'];

    function heldBook(base, color) {          // an open book (part of the torso mesh)
      return [
        colored(cube, color, base.clone().multiply(M4(-0.08, 0, 0, 0, 0, 0.12, 0.16, 0.012, 0.23))),
        colored(cube, color, base.clone().multiply(M4(0.08, 0, 0, 0, 0, -0.12, 0.16, 0.012, 0.23))),
        colored(cube, '#f7f2e8', base.clone().multiply(M4(-0.075, 0.012, 0, 0, 0, 0.12, 0.145, 0.014, 0.21))),
        colored(cube, '#f7f2e8', base.clone().multiply(M4(0.075, 0.012, 0, 0, 0, -0.12, 0.145, 0.014, 0.21)))
      ];
    }
    var BOOK_BASE = M4(0, 0.2, 0.3, -0.95, 0, 0);

    /* ------------------------------------------------------------ a person */
    var personSeed = 300;
    function makePerson(opts) {
      var r = seeded(personSeed++);
      function pick(a) { return a[Math.floor(r() * a.length)]; }
      var skin = pick(SKIN), hair = pick(HAIR), top = pick(TOPS), pants = pick(PANTS), shoe = pick(SHOES), eye = pick(EYES);
      var skinShade = darker(skin, 0.86), sole = new THREE.Color(shoe).getHSL({}).l > 0.5 ? '#d8d0c4' : '#1b1917';
      var hairStyle = Math.floor(r() * 3);
      var J = { root: new THREE.Group(), body: new THREE.Group() };
      J.root.add(J.body);
      J.sc = 0.93 + r() * 0.12;
      J.body.scale.setScalar(J.sc);
      J.pelvis = new THREE.Group(); J.pelvis.position.y = 0.96; J.body.add(J.pelvis);
      J.spine = new THREE.Group(); J.pelvis.add(J.spine);

      // torso: hips, chest and rounded shoulders (and a book for readers)
      var torso = [
        colored(cap(0.12, 0.16), pants, M4(0, 0.03, 0, 0, 0, Math.PI / 2, 1, 1, 0.85)),
        colored(cap(0.15, 0.24), top, M4(0, 0.3, 0, 0, 0, 0, 1.12, 1, 0.72)),
        colored(sph, top, M4(0.18, 0.45, 0, 0, 0, 0, 0.065, 0.06, 0.07)),
        colored(sph, top, M4(-0.18, 0.45, 0, 0, 0, 0, 0.065, 0.06, 0.07))
      ];
      if (opts.book) torso = torso.concat(heldBook(BOOK_BASE, pick(BOOKS)));
      partMesh(J.spine, torso);

      // head with a face: eyes, brows, nose, mouth and ears
      J.head = new THREE.Group(); J.head.position.y = 0.53; J.spine.add(J.head);
      var hp = [
        colored(tube, skin, M4(0, 0.03, 0, 0, 0, 0, 0.045, 0.1, 0.045)),
        colored(sph, skin, M4(0, 0.16, 0, 0, 0, 0, 0.1, 0.118, 0.106)),
        colored(sph, skin, M4(0, 0.1, 0.028, 0, 0, 0, 0.075, 0.062, 0.072)),
        colored(sph, skinShade, M4(0, 0.145, 0.104, -0.25, 0, 0, 0.014, 0.03, 0.02)),
        colored(cube, darker(skin, 0.62), M4(0, 0.113, 0.1, 0, 0, 0, 0.032, 0.006, 0.008))
      ];
      [1, -1].forEach(function (s) {
        hp.push(colored(sph, skinShade, M4(s * 0.103, 0.155, -0.005, 0, 0, 0, 0.017, 0.03, 0.022)));   // ear
        hp.push(colored(sph, '#f6f1ea', M4(s * 0.036, 0.168, 0.092, 0, 0, 0, 0.02, 0.012, 0.01)));     // eye
        hp.push(colored(sph, eye, M4(s * 0.036, 0.168, 0.1, 0, 0, 0, 0.0095, 0.0105, 0.006)));          // iris
        hp.push(colored(cube, hair, M4(s * 0.037, 0.193, 0.098, 0, 0, -s * 0.12, 0.034, 0.007, 0.01))); // brow
      });
      hp.push(colored(sph, hair, M4(0, 0.195, -0.018, 0, 0, 0, 0.107, 0.104, 0.108)));
      if (hairStyle === 1) hp.push(colored(sph, hair, M4(0, 0.27, -0.075, 0, 0, 0, 0.05, 0.05, 0.05)));
      if (hairStyle === 2) hp.push(colored(cap(0.09, 0.16), hair, M4(0, 0.11, -0.065, 0, 0, 0, 1.12, 1, 0.6)));
      partMesh(J.head, hp);

      [1, -1].forEach(function (s) {
        var side = s > 0 ? 'L' : 'R';
        var sh = new THREE.Group(); sh.position.set(s * 0.2, 0.46, 0); J.spine.add(sh);
        partMesh(sh, [colored(cap(0.048, 0.2), top, M4(0, -0.14, 0))]);
        var el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
        partMesh(el, [colored(cap(0.042, 0.17), top, M4(0, -0.11, 0)), colored(tube, skin, M4(0, -0.235, 0, 0, 0, 0, 0.03, 0.04, 0.03))]);
        var wr = new THREE.Group(); wr.position.y = -0.25; el.add(wr);
        partMesh(wr, [                                                          // hand: palm, fingers, thumb
          colored(sph, skin, M4(0, -0.05, 0.004, 0, 0, 0, 0.024, 0.055, 0.045)),
          colored(cap(0.017, 0.045), skin, M4(0, -0.112, 0.004, 0.15, 0, 0, 0.95, 1, 1.75)),
          colored(cap(0.014, 0.03), skin, M4(-s * 0.012, -0.045, 0.046, -0.55, 0, 0))
        ]);
        var hip = new THREE.Group(); hip.position.x = s * 0.09; J.pelvis.add(hip);
        partMesh(hip, [colored(cap(0.068, 0.3), pants, M4(0, -0.22, 0))]);
        var kn = new THREE.Group(); kn.position.y = -0.44; hip.add(kn);
        partMesh(kn, [colored(cap(0.055, 0.33), pants, M4(0, -0.22, 0))]);
        var an = new THREE.Group(); an.position.y = -0.44; kn.add(an);
        partMesh(an, [                                                          // shoe: upper and sole
          colored(cap(0.045, 0.14), shoe, M4(0, -0.036, 0.05, Math.PI / 2, 0, 0, 1.1, 1, 0.75)),
          colored(cube, sole, M4(0, -0.071, 0.05, 0, 0, 0, 0.1, 0.02, 0.25))
        ]);
        J['sh' + side] = sh; J['el' + side] = el; J['wr' + side] = wr;
        J['hip' + side] = hip; J['kn' + side] = kn; J['an' + side] = an;
      });
      return J;
    }

    var JOINTS = ['spine', 'head', 'shL', 'shR', 'elL', 'elR', 'wrL', 'wrR', 'hipL', 'hipR', 'knL', 'knR', 'anL', 'anR'];
    function resetPose(p) { JOINTS.forEach(function (k) { p[k].rotation.set(0, 0, 0); }); }

    /* ------------------------------------------------ two-bone arm solver */
    // Places the hand at a target given in the spine's own space.
    var tA = new V3(), tB = new V3(), tC = new V3(), tD = new V3(), tE = new V3(), tF = new V3(), tM = new THREE.Matrix4();
    var L1 = 0.29, L2 = 0.3;
    function armLocal(p, s, t, twist) {
      var sh = s > 0 ? p.shL : p.shR, el = s > 0 ? p.elL : p.elR, wr = s > 0 ? p.wrL : p.wrR;
      var d = tA.subVectors(t, sh.position), D = Math.min(Math.max(d.length(), 0.08), L1 + L2 - 0.002);
      d.normalize();
      var a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
      var pole = tB.set(s * 0.45, -1, -0.35);                 // elbows point down, out and back
      pole.addScaledVector(d, -pole.dot(d)).normalize();
      var up = tC.copy(d).multiplyScalar(Math.cos(a)).addScaledVector(pole, Math.sin(a)).normalize();
      var elbow = tD.copy(sh.position).addScaledVector(up, L1);
      var fore = tE.subVectors(t, elbow).normalize();
      var y = tF.copy(up).negate();
      var z = tB.copy(fore).addScaledVector(up, -fore.dot(up));
      if (z.lengthSq() < 1e-6) z.set(0, 0, 1);
      z.normalize();
      var x = tD.crossVectors(y, z);
      tM.makeBasis(x, y, z);
      sh.quaternion.setFromRotationMatrix(tM);
      el.rotation.set(-Math.acos(Math.max(-1, Math.min(1, up.dot(fore)))), 0, 0);
      wr.rotation.set(0, twist || 0, 0);
    }
    var tW = new V3();
    function armWorld(p, s, world, twist) {
      p.spine.updateWorldMatrix(true, false);
      tW.copy(world).applyMatrix4(tM.copy(p.spine.matrixWorld).invert());
      armLocal(p, s, tW, twist);
    }

    /* -------------------------------------------------------------- sitting */
    // Thighs rest on the cushion, knees just past its front edge, shins straight
    // down and feet flat on the floor.
    function poseSit(p, st) {
      var H = (st.pos.y + 0.075) / p.sc;
      var cosT = Math.max(-0.2, Math.min(0.97, (H - 0.52) / 0.44));
      var th = Math.acos(cosT), reach = 0.44 * Math.sin(th);
      var hipZ = Math.max(-0.1, (st.front + 0.08) / p.sc - reach);
      p.pelvis.position.set(0, H, hipZ);
      [['hipL', 'knL', 'anL', 1], ['hipR', 'knR', 'anR', -1]].forEach(function (q) {
        p[q[0]].rotation.set(-th, 0, q[3] * 0.05);
        p[q[1]].rotation.set(th - 0.08, 0, 0);
        p[q[2]].rotation.set(0.08, 0, 0);
      });
    }

    /* ------------------------------------------------------------ walking */
    function bump(u, c, w) { var d = Math.abs(Math.atan2(Math.sin(u - c), Math.cos(u - c))); return d < w ? Math.cos(d / w * Math.PI / 2) : 0; }
    function walkPose(p, ph, amp) {
      [['hipL', 'knL', 'anL', 0], ['hipR', 'knR', 'anR', Math.PI]].forEach(function (q) {
        var u = ph + q[3];
        var thigh = 0.42 * Math.sin(u) * amp;                                       // + = leg behind
        var knee = (0.06 + 0.85 * Math.pow(Math.max(0, Math.sin(u - Math.PI / 2 + 0.1)), 1.3)) * amp;   // most bend mid-swing
        var foot = (0.32 * bump(u, Math.PI / 2 + 0.15, 0.7) - 0.22 * bump(u, 3 * Math.PI / 2 - 0.1, 0.5)) * amp;
        p[q[0]].rotation.set(thigh, 0, 0);
        p[q[1]].rotation.set(knee, 0, 0);
        p[q[2]].rotation.set(foot - thigh - knee, 0, 0);                           // keeps the sole flat in stance
      });
      var sL = Math.sin(ph);
      p.pelvis.position.set(0, 0.955 - 0.065 * sL * sL * amp, 0);
      p.pelvis.rotation.set(0, 0.07 * sL * amp, 0);
      p.spine.rotation.set(0.03 * amp, -0.1 * sL * amp, 0);
      p.shL.rotation.set(-0.4 * sL * amp, 0, 0.08);
      p.shR.rotation.set(0.4 * sL * amp, 0, -0.08);
      p.elL.rotation.set(-0.18 - 0.22 * Math.max(0, sL) * amp, 0, 0);
      p.elR.rotation.set(-0.18 - 0.22 * Math.max(0, -sL) * amp, 0, 0);
      p.wrL.rotation.set(0, 0, 0); p.wrR.rotation.set(0, 0, 0);
      p.head.rotation.set(-0.02, 0.06 * sL * amp, 0);
    }

    /* ------------------------------------------------------- placing people */
    var people = [];
    function blob(root) {
      var b = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), ctx.contactMat);
      b.rotation.x = -Math.PI / 2; b.position.y = 0.014; b.userData.noMerge = true; root.add(b);
    }
    function seatNear(x, z) {
      var best = null, bd = 1e9;
      seatList.forEach(function (st) {
        if (st.taken) return;
        var d = Math.hypot(st.pos.x - x, st.pos.z - z);
        if (d < bd) { bd = d; best = st; }
      });
      return best;
    }
    function base(o) { o.seed = rnd() * 10; o.lookT = 0; o.lookCool = 0; o.look = 0; return o; }
    function sitter(x, z, act, talkGroup) {
      var st = seatNear(x, z);
      if (!st) return;
      st.taken = true;
      var p = makePerson({ book: act === 'read' });
      p.root.position.set(st.pos.x, 0, st.pos.z);
      p.root.rotation.y = st.yaw;
      scene.add(p.root);
      poseSit(p, st);
      if (act === 'type' && st.table > 0 && !st.ownLaptop) ctx.laptopAt(st);
      var o = base({ p: p, act: act, seat: st, group: talkGroup || null, seated: true });
      if (talkGroup) talkGroup.push(o);
      people.push(o);
    }
    function stander(x, z, yaw, act, path) {
      var p = makePerson({});
      p.root.position.set(x, 0, z); p.root.rotation.y = yaw;
      blob(p.root);
      scene.add(p.root);
      people.push(base({ p: p, act: act, path: path || null, wp: 0, pause: 0, phase: 0, amp: 0, face: yaw }));
    }

    var talkA = [], talkB = [];
    sitter(-0.94, 6.6, 'talk', talkA); sitter(0.31, 6.6, 'talk', talkA); sitter(-3.3, 3.6, 'talk', talkA);
    sitter(-11.2, 7.4, 'talk', talkB); sitter(-9.8, 7.4, 'talk', talkB); sitter(-12.4, 4.4, 'talk', talkB);
    sitter(-2.0, -12.6, 'read'); sitter(9.0, 4.2, 'read'); sitter(-10.5, -7.35, 'read');
    sitter(-0.68, -6.52, 'read'); sitter(3.42, -8.28, 'read');
    sitter(-2.05, -8.28, 'type'); sitter(2.05, -6.52, 'type'); sitter(9.4, -8.72, 'type'); sitter(11.0, -6.48, 'type');
    stander(12.6, 14.8, 0, 'browse');
    stander(-20.8, -12.2, -Math.PI / 2, 'browse');
    var loopA = [
      { x: -15, z: -10.6 }, { x: -12.6, z: -10.6 }, { x: -12.6, z: -14.8, face: Math.PI, wait: 6 }, { x: -12.6, z: -10.6 },
      { x: 6.6, z: -10.6 }, { x: 6.6, z: -14.8, face: Math.PI, wait: 5 }, { x: 6.6, z: -10.6 }, { x: 15.5, z: -10.6 },
      { x: 15.5, z: -0.2 }, { x: 20.8, z: -0.2, face: Math.PI / 2, wait: 6 }, { x: 15.5, z: -0.2 },
      { x: 15.5, z: 10.2 }, { x: -15, z: 10.2 }, { x: -15, z: 0.5 }];
    var loopB = [
      { x: -13, z: -3 }, { x: 13, z: -3 }, { x: 20.8, z: -6.2, face: Math.PI / 2, wait: 7 }, { x: 13, z: -3 },
      { x: -13, z: -3 }, { x: -20.8, z: -6.2, face: -Math.PI / 2, wait: 6 }];
    stander(-15, -10.6, 0, 'walk', loopA);
    var w2 = loopA.slice(7).concat(loopA.slice(0, 7));
    stander(w2[0].x, w2[0].z, 0, 'walk', w2);
    stander(-13, -3, 0, 'walk', loopB);

    /* ------------------------------------------------------------ updating */
    function wrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
    var v1 = new V3(), v2 = new V3(), headW = new V3();

    function seatedArms(o, t) {
      var p = o.p, st = o.seat, s = o.seed;
      var lat = v2.set(st.dir.z, 0, -st.dir.x);
      if (o.act === 'type') {
        var reach = st.ownLaptop ? 0.47 : 0.44, busy = Math.sin(t * 0.35 + s) < 0.6;
        [1, -1].forEach(function (side, k) {
          var tap = busy ? 0.012 * Math.max(0, Math.sin(t * (14 + k * 3) + s + k)) : 0;
          v1.copy(st.pos).addScaledVector(st.dir, reach).addScaledVector(lat, side * 0.11);
          v1.y = st.table + 0.035 + tap;
          armWorld(p, side, v1, side * 1.45);
        });
      } else if (o.act === 'read') {
        var turn = Math.max(0, Math.sin(t * 0.9 + s * 3) - 0.92) * 6;       // now and then a page turns
        armLocal(p, 1, v1.set(0.15, 0.11, 0.25), 1.2);
        armLocal(p, -1, v1.set(-0.15 + turn * 0.08, 0.11 + turn * 0.04, 0.25), -1.2);
      } else if (o.act === 'talk') {
        var speaking = o.speaking;
        p.pelvis.updateWorldMatrix(true, false);
        v1.set(0.11, 0.1, 0.3); p.pelvis.localToWorld(v1); armWorld(p, 1, v1, 1.4);  // hand on the knee
        if (speaking) {
          armLocal(p, -1, v1.set(-0.2, 0.3 + 0.07 * Math.sin(t * 2.1 + s), 0.32 + 0.05 * Math.sin(t * 2.7 + s)), -0.8);
        } else {
          p.pelvis.updateWorldMatrix(true, false);
          v1.set(-0.11, 0.1, 0.3); p.pelvis.localToWorld(v1); armWorld(p, -1, v1, -1.4);
        }
      }
    }

    function update(t, dt, viewer) {
      people.forEach(function (o) {
        var p = o.p, s = o.seed, pos = p.root.position;

        // do I notice you?
        var dist = viewer ? Math.hypot(viewer.x - pos.x, viewer.z - pos.z) : 99;
        o.lookCool -= dt;
        if (dist < (o.seated ? 2.4 : 2.2) && o.lookCool <= 0) { o.lookT = 3.2; o.lookCool = 10; }
        if (dist > 4) o.lookCool = Math.min(o.lookCool, 1.5);
        o.lookT -= dt;
        o.look += ((o.lookT > 0 ? 1 : 0) - o.look) * Math.min(1, dt * 3.5);

        if (o.seated) {
          if (o.act === 'talk') {
            var grp = o.group, speaker = grp[Math.floor((t + 2) / 4.5) % grp.length];
            o.speaking = speaker === o;
            var target = v1.set(0, 0, 0);
            if (!o.speaking) target.copy(speaker.p.root.position);
            else { grp.forEach(function (m) { if (m !== o) target.add(m.p.root.position); }); target.multiplyScalar(1 / (grp.length - 1)); }
            var lk = Math.max(-1.2, Math.min(1.2, wrap(Math.atan2(target.x - pos.x, target.z - pos.z) - p.root.rotation.y)));
            p.spine.rotation.set(-0.1, lk * 0.3, 0);
            p.head.rotation.set(0.04 + (o.speaking ? 0 : Math.max(0, Math.sin(t * 2.2 + s)) * 0.08), lk * 0.5, 0);
          } else if (o.act === 'read') {
            p.spine.rotation.set(o.seat.lounge ? -0.1 : 0.02, 0, 0);
            p.head.rotation.set(0.42 + Math.sin(t * 0.5 + s) * 0.04, Math.sin(t * 0.3 + s) * 0.08, 0);
          } else if (o.act === 'type') {
            p.spine.rotation.set(0.12, 0, 0);
            p.head.rotation.set(0.32 + Math.sin(t * 0.4 + s) * 0.05, Math.sin(t * 0.23 + s) * 0.1, 0);
          }
          lookAt(o, viewer);
          seatedArms(o, t);
          return;
        }

        if (o.act === 'browse') {
          resetPose(p); walkPose(p, 0, 0);
          browseArms(p, t, s);
          lookAt(o, viewer);
          return;
        }

        // walkers
        var wp = o.path[o.wp];
        var noticing = o.lookT > 0 && viewer;
        var dxv = viewer ? viewer.x - pos.x : 0, dzv = viewer ? viewer.z - pos.z : 0;
        var heading = p.root.rotation.y;
        var blocked = viewer && dist < 1.1 && (Math.sin(heading) * dxv + Math.cos(heading) * dzv) > 0;
        var moving = !noticing && !blocked && o.pause <= 0;
        o.amp += ((moving ? 1 : 0) - o.amp) * Math.min(1, dt * 4);
        if (noticing) {
          p.root.rotation.y += wrap(Math.atan2(dxv, dzv) - p.root.rotation.y) * Math.min(1, dt * 3);
        } else if (o.pause > 0) {
          o.pause -= dt;
          p.root.rotation.y += wrap(wp.face - p.root.rotation.y) * Math.min(1, dt * 4);
          if (o.pause <= 0) o.wp = (o.wp + 1) % o.path.length;
        } else if (moving || o.amp > 0.05) {
          var dx = wp.x - pos.x, dz = wp.z - pos.z, dd = Math.hypot(dx, dz);
          var step = 1.1 * o.amp * dt;
          if (dd <= Math.max(step, 0.02)) {
            pos.x = wp.x; pos.z = wp.z;
            if (wp.wait) o.pause = wp.wait; else o.wp = (o.wp + 1) % o.path.length;
          } else {
            pos.x += dx / dd * step; pos.z += dz / dd * step;
            p.root.rotation.y += wrap(Math.atan2(dx, dz) - p.root.rotation.y) * Math.min(1, dt * 5);
          }
          o.phase += step * Math.PI / 0.72;
        }
        walkPose(p, o.phase, o.amp);
        if (o.pause > 0 && o.amp < 0.3) browseArms(p, t, s);
        lookAt(o, viewer);
      });
    }

    function browseArms(p, t, s) {
      var reach = 0.5 + 0.5 * Math.sin(t * 0.7 + s);
      p.head.rotation.set(-0.2 + 0.12 * Math.sin(t * 0.4 + s), Math.sin(t * 0.25 + s) * 0.3, 0);
      p.root.updateMatrixWorld(true);
      armLocal(p, -1, v1.set(-0.12, 0.45 + reach * 0.35, 0.45), -0.3);
      armLocal(p, 1, v1.set(0.1, 0.16, 0.3), 1.3);
    }

    // turn the head (and a little of the upper body) toward you
    function lookAt(o, viewer) {
      if (!viewer || o.look < 0.01) return;
      var p = o.p;
      p.head.updateWorldMatrix(true, false);
      headW.setFromMatrixPosition(p.head.matrixWorld);
      var yaw = wrap(Math.atan2(viewer.x - headW.x, viewer.z - headW.z) - p.root.rotation.y - p.spine.rotation.y);
      yaw = Math.max(-1.1, Math.min(1.1, yaw));
      var pitch = -Math.atan2((viewer.y || 1.7) - (headW.y + 0.15), Math.max(0.3, Math.hypot(viewer.x - headW.x, viewer.z - headW.z)));
      pitch = Math.max(-0.45, Math.min(0.45, pitch));
      p.head.rotation.y += (yaw - p.head.rotation.y) * o.look;
      p.head.rotation.x += (pitch - p.head.rotation.x) * o.look;
      if (o.seated) p.spine.rotation.y += yaw * 0.25 * o.look;
    }

    // keep you from walking through anyone who is standing or walking
    function collide(pos) {
      people.forEach(function (o) {
        if (o.seated) return;
        var q = o.p.root.position, dx = pos.x - q.x, dz = pos.z - q.z, d = Math.hypot(dx, dz), R = 0.6;
        if (d < R) {
          if (d < 1e-4) { dx = 1; dz = 0; d = 1; }
          pos.x = q.x + dx / d * R; pos.z = q.z + dz / d * R;
        }
      });
    }

    update(0, 0.016, null);
    return { update: update, collide: collide, count: people.length };
  };
})();
