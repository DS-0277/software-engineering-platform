/*
 * 00-fw-kit.js — the course's backend kit, for Part 3 (backend frameworks).
 *
 * A real Express server needs Node, so code exercises get a small in-browser look-alike instead:
 *   const express = require('express');     express(), express.Router(), express.json()
 *   app.use / app.get / app.post / app.put / app.patch / app.delete / app.all / app.listen
 *   req.params, req.query, req.body, req.headers, req.get(name), req.method, req.path, req.baseUrl
 *   res.status(), res.json(), res.send(), res.set(), res.sendStatus(), res.end(), res.locals
 *   error middleware (err, req, res, next); async handlers that throw go to the error handler (Express 5)
 * and a test helper, like Fastify's:
 *   const res = await inject(app, 'GET', '/users/1', { headers: { authorization: 'Bearer t' }, body: { ... } })
 *   → { status, headers, body, text }
 *
 * window.COURSE_PRELUDE runs before every code example and exercise. It only declares
 * `require` and `inject`, so learner code can still declare any other name.
 */
(function () {
  function kit() {
    function compile(pattern, end) {
      if (pattern instanceof RegExp) return { re: pattern, keys: [] };
      var keys = [];
      var src = String(pattern).replace(/\/+$/, '').replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\/:(\w+)(\?)?/g, function (_, k, opt) { keys.push(k); return opt ? '(?:/([^/]+))?' : '/([^/]+)'; })
        .replace(/\*/g, function () { keys.push('0'); return '(.*)'; });
      return { re: new RegExp('^' + src + (end ? '/?$' : '(?=/|$)'), 'i'), keys: keys };
    }
    function HttpError(status, message) { var e = new Error(message); e.status = status; e.statusCode = status; return e; }
    var STATUS = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 409: 'Conflict', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error' };

    function makeRouter(isApp) {
      var stack = [], settings = {};
      function add(method, path, fns) {
        fns = [].concat.apply([], fns);
        fns.forEach(function (fn) {
          if (typeof fn !== 'function') throw new TypeError((method || 'use') + '() requires a middleware function but got a ' + typeof fn);
          stack.push({ method: method, path: path, fn: fn, m: compile(path, !!method), isRouter: !!fn.__isRouter });
        });
      }
      function router(req, res, done) { handle(req, res, done); }
      router.__isRouter = true;
      router.use = function (path) {
        var args = [].slice.call(arguments);
        if (typeof path !== 'string' && !(path instanceof RegExp)) { args.unshift('/'); }
        add(null, args[0] === '/' ? '' : args[0], args.slice(1));
        return router;
      };
      ['get', 'post', 'put', 'patch', 'delete', 'all', 'options', 'head'].forEach(function (m) {
        router[m] = function (path) {
          if (isApp && m === 'get' && arguments.length === 1) return settings[path];
          add(m === 'all' ? '*' : m.toUpperCase(), path, [].slice.call(arguments, 1));
          return router;
        };
      });
      router.route = function (path) {
        var r = {};
        ['get', 'post', 'put', 'patch', 'delete', 'all'].forEach(function (m) { r[m] = function () { router[m].apply(null, [path].concat([].slice.call(arguments))); return r; }; });
        return r;
      };
      router.stack = stack;
      function handle(req, res, done) {
        var i = 0, baseUrl = req.baseUrl || '', fullPath = req.path;
        function next(err) {
          if (err === 'route') err = undefined;
          if (res.headersSent && !err) return;
          var layer = stack[i++];
          if (!layer) { req.baseUrl = baseUrl; req.path = fullPath; return done(err); }
          var path = fullPath.slice(0) || '/';
          if (layer.method && layer.method !== '*' && layer.method !== req.method && !(layer.method === 'GET' && req.method === 'HEAD')) return next(err);
          var hit = layer.m.re.exec(path === '' ? '/' : path);
          if (!hit && layer.path === '') hit = ['', ''];
          if (!hit) return next(err);
          var params = Object.assign({}, req.params);
          layer.m.keys.forEach(function (k, j) { if (hit[j + 1] !== undefined) params[k] = decodeURIComponent(hit[j + 1]); });
          var isErrorFn = layer.fn.length === 4;
          if (err && !isErrorFn) return next(err);
          if (!err && isErrorFn) return next();
          req.params = params;
          try {
            var out;
            if (!layer.method) {
              var matched = hit[0];
              req.baseUrl = baseUrl + matched;
              req.path = fullPath.slice(matched.length) || '/';
              if (layer.isRouter) {
                return layer.fn(req, res, function (e) { req.baseUrl = baseUrl; req.path = fullPath; next(e); });
              }
              out = err ? layer.fn(err, req, res, restore) : layer.fn(req, res, restore);
            } else {
              out = err ? layer.fn(err, req, res, next) : layer.fn(req, res, next);
            }
            if (out && typeof out.then === 'function') out.then(null, function (e) { next(e || new Error('Rejected')); });
          } catch (e) { next(e); }
          function restore(e) { req.baseUrl = baseUrl; req.path = fullPath; next(e); }
        }
        next();
      }
      router.handle = handle;
      router.set = function (k, v) { settings[k] = v; return router; };
      router.settings = settings;
      return router;
    }

    function express() {
      var app = makeRouter(true);
      app.listen = function (port, cb) {
        var server = { port: port, listening: true, close: function (fn) { server.listening = false; if (fn) fn(); } };
        if (typeof console !== 'undefined') console.log('(simulated) Server listening on http://localhost:' + port);
        if (cb) cb();
        return server;
      };
      return app;
    }
    express.Router = function () { return makeRouter(false); };
    express.json = function (opts) {
      opts = opts || {};
      return function jsonParser(req, res, next) {
        var ct = String(req.headers['content-type'] || '');
        if (req._rawBody === undefined || !/json/.test(ct)) return next();
        if (opts.limit && String(req._rawBody).length > opts.limit) return next(HttpError(413, 'request entity too large'));
        try { req.body = req._rawBody === '' ? {} : JSON.parse(req._rawBody); next(); }
        catch (e) { var err = HttpError(400, 'Unexpected token in JSON'); err.type = 'entity.parse.failed'; next(err); }
      };
    };
    express.urlencoded = function () { return function (req, res, next) { next(); }; };
    express.HttpError = HttpError;

    function inject(app, method, url, opts) {
      opts = opts || {};
      return new Promise(function (resolve) {
        var q = url.split('?'), headers = {}, resHeaders = {}, finished = false;
        Object.keys(opts.headers || {}).forEach(function (k) { headers[k.toLowerCase()] = String(opts.headers[k]); });
        var raw;
        if (opts.body !== undefined) {
          raw = typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body);
          if (!headers['content-type']) headers['content-type'] = 'application/json';
        }
        var query = {};
        new URLSearchParams(q[1] || '').forEach(function (v, k) { query[k] = v; });
        var req = { method: method.toUpperCase(), url: url, originalUrl: url, path: q[0] || '/', query: query, headers: headers, params: {}, body: undefined, _rawBody: raw, baseUrl: '', app: app, ip: opts.ip || '127.0.0.1',
          get: function (n) { return headers[String(n).toLowerCase()]; }, header: function (n) { return headers[String(n).toLowerCase()]; } };
        var res = {
          statusCode: 200, headersSent: false, locals: {}, req: req,
          status: function (c) { res.statusCode = c; return res; },
          set: function (k, v) { if (typeof k === 'object') Object.keys(k).forEach(function (x) { resHeaders[x.toLowerCase()] = String(k[x]); }); else resHeaders[k.toLowerCase()] = String(v); return res; },
          get: function (k) { return resHeaders[k.toLowerCase()]; },
          json: function (b) { if (!resHeaders['content-type']) resHeaders['content-type'] = 'application/json; charset=utf-8'; return finish(b === undefined ? '' : JSON.stringify(b)); },
          send: function (b) {
            if (b !== null && typeof b === 'object') return res.json(b);
            if (typeof b === 'number') { res.statusCode = b; b = STATUS[b] || String(b); }
            if (!resHeaders['content-type']) resHeaders['content-type'] = 'text/html; charset=utf-8';
            return finish(b === undefined ? '' : String(b));
          },
          sendStatus: function (c) { res.statusCode = c; resHeaders['content-type'] = 'text/plain; charset=utf-8'; return finish(STATUS[c] || String(c)); },
          end: function (b) { return finish(b === undefined ? '' : String(b)); },
          on: function () { return res; }
        };
        res.header = res.set; res.setHeader = res.set; res.getHeader = res.get;
        function finish(text) {
          if (finished) throw new Error('Cannot set headers after they are sent to the client');
          finished = true; res.headersSent = true;
          var body = text;
          if (/json/.test(resHeaders['content-type'] || '') && text !== '') { try { body = JSON.parse(text); } catch (e) { /* keep text */ } }
          if (res.statusCode === 204) { body = ''; text = ''; }
          setTimeout(function () { resolve({ status: res.statusCode, headers: resHeaders, body: body, text: text }); }, 0);
          return res;
        }
        app(req, res, function (err) {
          if (finished) return;
          if (err) {
            var st = err.status || err.statusCode || 500;
            res.statusCode = st >= 400 && st < 600 ? st : 500;
            resHeaders['content-type'] = 'text/html; charset=utf-8';
            finish(res.statusCode === 500 ? 'Internal Server Error' : (err.message || STATUS[res.statusCode]));
          } else {
            res.statusCode = 404; resHeaders['content-type'] = 'text/html; charset=utf-8';
            finish('Cannot ' + req.method + ' ' + req.path);
          }
        });
        setTimeout(function () { if (!finished) { finished = true; resolve({ status: 0, headers: {}, body: undefined, text: '', timedOut: true }); } }, opts.timeout || 300);
      });
    }
    return { express: express, inject: inject };
  }

  var src = '(' + kit.toString() + ')()';
  window.COURSE_PRELUDE = 'var __fwkit = ' + src + ';\n' +
    'function require(name) { if (name === "express") return __fwkit.express; throw new Error("Module not found: \'" + name + "\'. In this course\'s exercises only require(\'express\') is available (a small look-alike)."); }\n' +
    'function inject(app, method, url, opts) { return __fwkit.inject(app, method, url, opts); }';
  window.FWKIT = kit();
})();

/* Dart code in lesson files: fl`...` keeps backslashes and $name as they are; write \${x} for Dart's ${x}. */
window.fl = function () {
  return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`').replace(/^\n/, '').replace(/\s+$/, '') + '\n';
};

/* Lesson text for the Flutter chapter: fm`...` turns short notation into HTML.
 *   blank line = new paragraph · "- " list · "1. " numbered list · **bold** · ‹code› · ~~~ code block ~~~
 *   [[id|words]] links to a lesson of the Dart course, [[kt:id|words]] of the Kotlin course, [[#id|words]] to a lesson of this course, [words](https://...) to a site */
window.fm = function () {
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function inline(s) {
    return s.replace(/‹([^›]*)›/g, function (m, c) { return '<code>' + esc(c) + '</code>'; })
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\[\[#([a-z0-9-]+)\|([^\]]+)\]\]/g, '<a href="#/lesson/$1">$2</a>')
      .replace(/\[\[kt:([a-z0-9-]+)\|([^\]]+)\]\]/g, '<a href="../kotlin/index.html#/lesson/$1">$2</a>')
      .replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, '<a href="../dart/index.html#/lesson/$1">$2</a>')
      .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  return window.fl.apply(null, arguments).split(/^~~~\n?/m).map(function (part, i) {
    if (i % 2) return '<pre><code>' + esc(part.replace(/\n$/, '')) + '</code></pre>';
    return part.split(/\n\s*\n/).map(function (b) {
      b = b.trim();
      if (!b) return '';
      var kind = /^- /.test(b) ? 'ul' : /^1\. /.test(b) ? 'ol' : '';
      if (kind) return '<' + kind + '>' + b.split(/\n(?=- |\d+\. )/).map(function (x) { return '<li>' + inline(x.replace(/^(- |\d+\. )/, '').replace(/\n/g, ' ')) + '</li>'; }).join('') + '</' + kind + '>';
      return /^<(table|div|ul|h\d)/.test(b) ? inline(b) : '<p>' + inline(b.replace(/\n/g, ' ')) + '</p>';
    }).join('');
  }).join('');
};
/* The first lines of most example apps: ${flApp('OrderPage()', 'teal')} inside fl`...` */
window.flApp = function (home, seed) {
  return "import 'package:material_ui/material_ui.dart';\n\nvoid main() => runApp(MaterialApp(\n      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors." + (seed || 'brown') +
    ", surface: const Color(0xFFF3EADB))),\n      home: const " + home + ',\n    ));';
};
