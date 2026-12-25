/* optools.js: the real tools, compiled to WebAssembly (tools/devops-optools):
   Helm 4 and Kustomize, the Kubernetes API types, the Dockerfile parser, actionlint,
   Prometheus' query engine, CEL, and an OpenTofu-compatible planner for the pretend cloud.
   OPSTOOLS.ready() → Promise; then OPSTOOLS.call('helm.render', {...}) answers at once. */
(function () {
  'use strict';
  var loading = null;
  function clean() { ['process', 'fs', 'path'].forEach(function (k) { try { delete window[k]; } catch (e) { } }); }
  window.OPSTOOLS = {
    PARTS: 2,
    ready: function (progress) {
      if (window.OPTOOLS) return Promise.resolve();
      return loading || (loading = Promise.all([
        OPSBINARY.script('vendor/fzstd.js'), OPSBINARY.script('vendor/wasm_exec.js'),
        OPSBINARY.load('optools', window.OPSTOOLS.PARTS, progress)
      ]).then(function (r) {
        // Go leaves stand-ins for Node's own objects behind, which would confuse other libraries
        var go = new window.Go();
        return WebAssembly.instantiate(window.fzstd.decompress(r[2]), go.importObject).then(function (w) {
          go.run(w.instance);
          return new Promise(function (ok) {
            (function wait() { if (window.OPTOOLS) { clean(); ok(); } else setTimeout(wait, 5); })();
          });
        });
      }).catch(function (e) { loading = null; throw e; }));
    },
    call: function (name, arg) { return JSON.parse(window.OPTOOLS(name, JSON.stringify(arg || {}))); }
  };
})();
