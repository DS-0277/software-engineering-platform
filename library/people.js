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
      m.userData.noMerge = true; m.receiveShadow = true;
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

    // Cross sections from bottom to top: height, half width, depth, forward offset.
    // Share the smooth shapes between figures while retaining the original skeleton.
    function contours(rows, cloth) {
      var pos=[], faces=[], n=20;
      rows.forEach(function(row,i) {
        for(var j=0;j<n;j++) {
          var a=j*2*Math.PI/n, k=i*n+j, next=i*n+(j+1)%n;
          var fold=cloth ? 1+.025*Math.sin(7*a+i*.6)+.013*Math.sin(4*a-i) : 1;
          pos.push(row[1]*Math.sin(a)*fold,row[0],(row[3]||0)+row[2]*Math.cos(a)*fold);
          if(i) faces.push(k-n,next-n,k, k,next-n,next);
        }
      });
      var last=(rows.length-1)*n;
      for(var j=1;j<n-1;j++) faces.push(0,j+1,j,last,last+j,last+j+1);
      var geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setIndex(faces); geo.computeVertexNormals(); return geo;
    }
    var skull=contours([[.04,.022,.034,.052],[.052,.043,.057,.032],[.079,.063,.076,.016],
      [.104,.073,.094,.004],[.136,.081,.099,0],[.157,.079,.097,-.002],[.175,.081,.102,-.002],
      [.206,.082,.099,-.004],[.238,.073,.091,-.007],[.261,.053,.063,-.009],[.273,.018,.028,-.01]]);
    var shirt=contours([[.047,.181,.116],[.068,.186,.12],[.085,.178,.115],[.103,.19,.121],
      [.131,.179,.117],[.18,.168,.108],[.24,.17,.111],[.34,.192,.122,.007],[.41,.212,.12],
      [.463,.218,.101],[.488,.186,.088],[.507,.127,.079],[.53,.068,.065]],true);
    var sleeve=contours([[-.332,.029,.032],[-.31,.053,.052],[-.285,.059,.061],[-.267,.055,.056],
      [-.245,.061,.063],[-.14,.065,.067],[-.043,.075,.078],[.006,.066,.069],[.03,.039,.05],[.035,.01,.01]],true);
    var forearm=contours([[-.227,.038,.04],[-.194,.041,.043],[-.18,.048,.05],[-.16,.046,.047],
      [-.09,.059,.06],[-.051,.056,.059],[-.03,.061,.061],[.016,.048,.049]],true);
    var thigh=contours([[-.49,.045,.047],[-.451,.068,.072],[-.412,.069,.078],[-.389,.065,.073],
      [-.335,.074,.08],[-.19,.088,.099],[-.09,.098,.109],[.039,.095,.104]],true);
    var shin=contours([[-.44,.058,.057],[-.419,.065,.063],[-.402,.058,.059],[-.381,.065,.063],
      [-.352,.058,.059],[-.18,.069,.078,-.009],[-.11,.071,.077,-.009],[-.056,.065,.069],[.022,.067,.071]],true);

    // Local -Y follows the forearm. Bend each digit toward the palm (-side X).
    // Each ring follows the previous one so there are no gaps between joints.
    function handParts(side,skin,holding,typing) {
      var palm=contours([[-.095,.009,.026],[-.086,.014,.036],[-.073,.017,.039],
        [-.05,.019,.038],[-.028,.02,.033],[-.009,.022,.028],[.014,.024,.029],[.042,.028,.031]]);
      var parts=[colored(palm,skin)];
      function digit(start,steps,radii) {
        var path=[start];
        steps.forEach(function(d){ path.push(path[path.length-1].clone().add(d)); });
        var positions=[],indices=[],n=9;
        path.forEach(function(p,i) {
          var axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize();
          var u=new V3().crossVectors(axis,new V3(0,0,1)).normalize();
          var v=new V3().crossVectors(axis,u);
          for(var j=0;j<n;j++) {
            var a=j*2*Math.PI/n, k=i*n+j, next=i*n+(j+1)%n;
            var point=p.clone().addScaledVector(u,radii[i]*Math.cos(a)).addScaledVector(v,radii[i]*Math.sin(a));
            positions.push(point.x,point.y,point.z);
            if(i) indices.push(k-n,next-n,k,k,next-n,next);
          }
        });
        var geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        geo.setIndex(indices); geo.computeVertexNormals(); parts.push(colored(geo,skin));
      }
      [.064,.077,.083,.076].forEach(function(len,j) {
        var radius=[.0076,.0086,.009,.0088][j];
        var curl=holding?1.32:typing ? .72:.87-j*.12;
        var steps=[.41,.31,.19,.065,.025].map(function(f,k) {
          var a=curl*[.17,.76,1.26,1.35,1.35][k];
          return new V3(-side*Math.sin(a),-Math.cos(a),(j-1.5)*.028).multiplyScalar(len*f);
        });
        digit(new V3(0,j===0?-.072:-.08,(j-1.5)*.018),steps,
          [radius*1.13,radius,radius*.89,radius*.79,radius*.55,0]);
      });
      // Opposed thumb and the pad at the base of the thumb.
      parts.push(colored(sph,skin,M4(-side*.011,-.044,.021,-.4,0,0,.014,.031,.017)));
      digit(new V3(-side*.012,-.036,.021),[
        new V3(-side*.012,-.02,.018),new V3(-side*.009,-.021,.009),
        new V3(-side*.004,-.019,holding?-.011:-.002),new V3(0,-.006,-.002),new V3(0,-.002,0)],
        [.015,.013,.011,.009,.006,0]);
      return parts;
    }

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
        colored(shirt,top),
        colored(tube,darker(top,.68),M4(0,.532,0,0,0,0,.069,.02,.065)),
        colored(tube,darker(top,.8),M4(0,.062,0,0,0,0,.183,.026,.12))
      ];
      if (opts.book) torso = torso.concat(heldBook(BOOK_BASE, pick(BOOKS)));
      partMesh(J.spine, torso);

      // head with a face: eyes, brows, nose, mouth and ears
      J.head = new THREE.Group(); J.head.position.y = 0.53; J.spine.add(J.head);
      var hp = [
        colored(tube,skinShade,M4(0,.042,0,0,0,0,.051,.101,.05)),
        colored(skull,skin),
        colored(sph,skin,M4(0,.142,.099,-.32,0,0,.010,.027,.012)),
        colored(sph,skinShade,M4(0,.123,.106,0,0,0,.014,.008,.011)),
        colored(sph,darker(skin,.54),M4(0,.092,.096,0,0,0,.021,.0027,.004)),
        colored(sph,new THREE.Color(skin).lerp(new THREE.Color('#933828'),.38),M4(0,.088,.095,0,0,0,.018,.003,.004)),
        colored(sph,hair,M4(0,.192,-.026,0,0,0,.091,.098,.098)),
        colored(sph,hair,M4(0,.24,.021,0,0,-.15,.084,.054,.083))
      ];
      [1,-1].forEach(function(s){
        hp.push(colored(sph,skinShade,M4(s*.08,.139,-.009,0,0,0,.012,.029,.016)));
        hp.push(colored(sph,'#dbcac0',M4(s*.031,.152,.087,0,s*.37,0,.015,.0055,.006)));
        hp.push(colored(sph,eye,M4(s*.031,.152,.092,0,s*.37,0,.005,.005,.002)));
        hp.push(colored(sph,darker(hair,.53),M4(s*.031,.157,.089,0,s*.37,.035*s,.016,.0016,.004)));
        hp.push(colored(sph,hair,M4(s*.032,.172,.09,0,s*.42,-s*.095,.021,.0035,.004)));
        hp.push(colored(sph,hair,M4(s*.077,.193,.018,.22,0,0,.012,.045,.039)));
      });
      for(var lock=-4;lock<=4;lock++) {
        hp.push(colored(sph,darker(hair,.88+.16*Math.cos(lock*3)),M4(lock*.016,.251-.0016*lock*lock,.036,
          .19,-lock*.09,-.5,.022,.043,.066)));
      }
      if(hairStyle===1) hp.push(colored(sph,hair,M4(0,.239,-.107,0,0,0,.055,.049,.051)));
      if(hairStyle===2) hp.push(colored(cap(.09,.148),hair,M4(0,.11,-.074,0,0,0,1.08,1,.62)));
      partMesh(J.head, hp);

      [1, -1].forEach(function (s) {
        var side = s > 0 ? 'L' : 'R';
        var sh = new THREE.Group(); sh.position.set(s * 0.2, 0.46, 0); J.spine.add(sh);
        partMesh(sh, [colored(sleeve,top)]);
        var el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
        partMesh(el, [colored(forearm,top), colored(tube,darker(top,.76),M4(0,-.212,0,0,0,0,.041,.033,.043))]);
        var wr = new THREE.Group(); wr.position.y = -0.25; el.add(wr);
        partMesh(wr, handParts(s,skin,opts.book,opts.typing));
        var hip = new THREE.Group(); hip.position.x = s * 0.09; J.pelvis.add(hip);
        partMesh(hip, [colored(thigh,pants)]);
        var kn = new THREE.Group(); kn.position.y = -0.44; hip.add(kn);
        partMesh(kn, [colored(shin,pants)]);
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
      var p = makePerson({ book: act === 'read', typing: act === 'type' });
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
    // Walkers on the path outside the left window.
    stander(-26.2, 0.2, 0, 'walk', [{x:-26.2, z:50}]); people[people.length - 1].recycle = -50;
    stander(-26.8, 18, Math.PI, 'walk', [{x:-26.8, z:-50}]); people[people.length - 1].recycle = 50;
    var dogWalker = people[people.length - 1], dog = new THREE.Group(), dogLegs = [];
    dog.position.set(0.65, 0, 0.35); dogWalker.p.root.add(dog); blob(dog);
    var fur = new THREE.MeshStandardMaterial({color:0xa97c50, roughness:1}), darkFur = new THREE.MeshStandardMaterial({color:0x594132, roughness:1});
    function dogPart(parent, mat, x, y, z, sx, sy, sz) { var m = new THREE.Mesh(sph, mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.userData.noMerge = true; parent.add(m); return m; }
    dogPart(dog, fur, 0, .43, 0, .20, .21, .39);
    dogPart(dog, fur, 0, .48, .20, .21, .22, .23);
    dogPart(dog, fur, 0, .64, .39, .14, .14, .16);
    dogPart(dog, fur, 0, .60, .56, .10, .075, .17); dogPart(dog, darkFur, 0, .61, .72, .07, .05, .045);
    dogPart(dog, darkFur, -.125, .62, .37, .045, .115, .075); dogPart(dog, darkFur, .125, .62, .37, .045, .115, .075);
    dogPart(dog, darkFur, -.105, .69, .51, .018, .018, .018); dogPart(dog, darkFur, .105, .69, .51, .018, .018, .018);
    dogPart(dog, fur, 0, .48, -.43, .05, .055, .24).rotation.x = -.6;
    [[-.14,-.24],[.14,-.24],[-.14,.24],[.14,.24]].forEach(function(v) { var leg = new THREE.Group(); leg.position.set(v[0], .34, v[1]); dog.add(leg); dogPart(leg, fur, 0, -.10, 0, .065, .14, .07); dogPart(leg, fur, 0, -.24, 0, .045, .13, .05); dogPart(leg, fur, 0, -.32, .04, .065, .04, .10); dogLegs.push(leg); });
    dogWalker.dogLegs = dogLegs;
    var leash = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(.27,.95,.1), new V3(.65,.5,.72)]), new THREE.LineBasicMaterial({color:0x594132})); leash.userData.noMerge = true; dogWalker.p.root.add(leash);
    stander(-26.2, -19, 0, 'walk', [{x:-26.2, z:50}]); people[people.length - 1].recycle = -50;
    stander(-26.8, 34, Math.PI, 'walk', [{x:-26.8, z:-50}]); people[people.length - 1].recycle = 50;
    stander(-26.2, -38, 0, 'walk', [{x:-26.2, z:50}]); people[people.length - 1].recycle = -50;
    stander(-26.8, 50, Math.PI, 'walk', [{x:-26.8, z:-50}]); people[people.length - 1].recycle = 50;
    // A child plays with a ball on the grass beside the path.
    stander(-24.3, 1.3, 0, 'walk', [{x:-24.3, z:50}]); people[people.length - 1].recycle = -50;
    var player = people[people.length - 1], ball = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshStandardMaterial({color:0xe78d56, roughness:.6}));
    player.p.root.scale.setScalar(.76); ball.position.set(.22, .22, .65); ball.userData.noMerge = true; player.p.root.add(ball); player.ball = ball;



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
          armWorld(p, side, v1, side * -1.48);
        });
      } else if (o.act === 'read') {
        var turn = Math.max(0, Math.sin(t * 0.9 + s * 3) - 0.92) * 6;       // now and then a page turns
        armLocal(p, 1, v1.set(0.15, 0.11, 0.25), 1.2);
        armLocal(p, -1, v1.set(-0.15 + turn * 0.08, 0.11 + turn * 0.04, 0.25), -1.2);
      } else if (o.act === 'talk') {
        var speaking = o.speaking;
        p.pelvis.updateWorldMatrix(true, false);
        v1.set(0.105, 0.115, 0.255); p.pelvis.localToWorld(v1); armWorld(p, 1, v1, -1.48);  // hand on the knee
        if (speaking) {
          armLocal(p, -1, v1.set(-0.2, 0.3 + 0.07 * Math.sin(t * 2.1 + s), 0.32 + 0.05 * Math.sin(t * 2.7 + s)), -0.8);
        } else {
          p.pelvis.updateWorldMatrix(true, false);
          v1.set(-0.105, 0.115, 0.255); p.pelvis.localToWorld(v1); armWorld(p, -1, v1, 1.48);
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
        if (o.recycle !== undefined && Math.abs(pos.z - o.path[0].z) < 0.05) pos.z = o.recycle;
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
        if (o.ball) { o.ball.position.y = .22 + .12 * Math.abs(Math.sin(o.phase * 2)) * o.amp; o.ball.rotation.x += dt * 4 * o.amp; }
        if (o.dogLegs) o.dogLegs.forEach(function(leg, k) { leg.rotation.x = Math.sin(o.phase * 2 + (k === 0 || k === 3 ? 0 : Math.PI)) * .45 * o.amp; });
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
