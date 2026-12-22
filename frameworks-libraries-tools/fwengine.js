/*
 * fwengine.js — lets this course's "dom" exercises be written like real framework code.
 *
 * Before a preview runs, learner code goes through Sucrase (JSX, TypeScript syntax and
 * import/export become plain JavaScript). If the code uses React or Vue, the real library
 * (vendor/*-src.js) is pasted into the preview frame first, plus a few helpers:
 *   require('react' | 'react-dom/client' | 'vue')  so  import { useState } from 'react'  works
 *   mount(<App />)      renders into #root synchronously (React)
 *   render(Component, props, plugins)   mounts a Vue component synchronously into a new element (Vue);
 *                       plugins: [plugin] or [[plugin, options]]
 *   click(el), type(el, text)   fire events and flush React updates at once, for checks
 * Plain JavaScript exercises are unaffected.
 */
(function () {
  var V = window.FW_VENDOR || {};
  function uses(code, name) {
    if (name === 'react') return /from\s+['"]react|React\.|ReactDOM|<[A-Za-z][^>]*>/.test(code) && !/from\s+['"]vue['"]|Vue\./.test(code);
    return /from\s+['"](vue|vue-router|pinia)['"]|Vue\.|VueRouter\.|Pinia\./.test(code);
  }
  var HELPERS = [
    'var exports = {}; var module = { exports: exports };',
    'function require(name) {',
    '  if (name === "react") return window.React;',
    '  if (name === "react-dom/client" || name === "react-dom") return window.ReactDOM;',
    '  if (name === "vue") return window.Vue;',
    '  if (name === "vue-router") return window.VueRouter;',
    '  if (name === "pinia") return window.Pinia;',
    '  throw new Error("Module not found: \'" + name + "\'. Only react, react-dom, vue, vue-router and pinia are available in this preview.");',
    '}',
    'var __root = null;',
    'function mount(el) {',
    '  var host = document.getElementById("root") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "root" }));',
    '  if (!__root) __root = ReactDOM.createRoot(host);',
    '  ReactDOM.flushSync(function () { __root.render(el); });',
    '  return host;',
    '}',
    'function render(Component, props, plugins) {',
    '  var el = document.body.appendChild(document.createElement("div"));',
    '  var app = Vue.createApp(Component, props || null);',
    '  (plugins || []).forEach(function (p) { if (Array.isArray(p)) app.use.apply(app, p); else app.use(p); });',
    '  var vm = app.mount(el);',
    '  return { el: el, vm: vm, app: app };',
    '}',
    'function click(el) { if (!el) throw new Error("click(): element not found"); if (window.ReactDOM) ReactDOM.flushSync(function () { el.click(); }); else el.click(); }',
    'function type(el, text) {',
    '  if (!el) throw new Error("type(): element not found");',
    '  var proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;',
    '  var set = Object.getOwnPropertyDescriptor(proto, "value").set;',
    '  var fire = function () { set.call(el, text); el.dispatchEvent(new Event("input", { bubbles: true })); };',
    '  if (window.ReactDOM) ReactDOM.flushSync(fire); else fire();',
    '}'
  ].join('\n');

  function toJs(code) {
    try {
      var out = window.Sucrase.transform(code, { transforms: ['typescript', 'jsx', 'imports'], production: true, jsxPragma: 'React.createElement', jsxFragmentPragma: 'React.Fragment' }).code;
      var lib = uses(code, 'vue') ? V.vue : uses(code, 'react') ? V.react : '';
      return Promise.resolve({ js: (lib ? lib + '\n' : '') + HELPERS + '\n' + out });
    } catch (e) {
      var m = String(e && e.message || e).replace(/\s*\(\d+:\d+\)$/, '');
      var loc = e && e.loc ? ' (line ' + e.loc.line + ')' : '';
      return Promise.resolve({ error: 'SyntaxError: ' + m + loc });
    }
  }

  // Widgets on the lesson page can ask for the real libraries too.
  var loaded = {};
  function load(name) {
    if (loaded[name]) return true;
    if (!V[name]) return false;
    (0, eval)(V[name]);
    loaded[name] = true;
    return true;
  }

  window.FWENG = { toJs: toJs, load: load, transform: function (code) { return window.Sucrase.transform(code, { transforms: ['typescript', 'jsx'], production: true }).code; } };
  window.LANG_ENGINE = {
    isReady: function () { return true; },
    preload: function () {},
    onStatus: function () {},
    toJs: toJs
  };
})();
