/* bin.js: loads the packed binaries (vendor/<name>-N.js) only when a lesson needs them.
   OPSBINARY.load('optools', 2, progress) → Promise<Uint8Array> */
(function () {
  'use strict';
  var base = (document.currentScript && document.currentScript.src || '').replace(/engine\/[^/]*$/, '');
  function script(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { s.remove(); ok(); };
      s.onerror = function () { no(new Error('Could not load ' + src.split('/').pop())); };
      document.head.appendChild(s);
    });
  }
  function bytes(b64) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b64);
    var s = atob(b64), u = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }
  var scripts = {};
  window.OPSBINARY = {
    base: base,
    script: function (file) { return scripts[file] || (scripts[file] = script(base + file)); },
    load: function (name, parts, progress) {
      var got = [], i = 0;
      function next() {
        if (i === parts) {
          var n = got.reduce(function (a, b) { return a + b.length; }, 0), out = new Uint8Array(n), at = 0;
          got.forEach(function (g) { out.set(g, at); at += g.length; });
          return out;
        }
        i++;
        var key = name + '-' + i;
        return script(base + 'vendor/' + key + '.js').then(function () {
          got.push(bytes(window.OPSBIN[key]));
          delete window.OPSBIN[key];
          if (progress) progress(i / parts);
          return next();
        });
      }
      return Promise.resolve().then(next);
    }
  };
})();
