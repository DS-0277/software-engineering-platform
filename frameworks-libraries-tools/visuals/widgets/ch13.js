// Chapter 13 · widgets: a utility-class playground, headless vs styled tabs, and a tokens / contrast / motion lab
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }

  // ---- utility class playground (a small hand-made subset, generated live)
  var COLORS = { brand: '#b5562a', teal: '#17807a', ink: '#2b2219', linen: '#f4ead9', oat: '#efe2cf', moss: '#5f8a2e', rose: '#c0566e' };
  function rule(tok) {
    var m;
    if ((m = /^(p|px|py|m|gap)-(\d+)$/.exec(tok))) { var v = (+m[2] / 4) + 'rem', P = { p: 'padding', m: 'margin', gap: 'gap', px: 'padding-inline', py: 'padding-block' }; return P[m[1]] + ': ' + v; }
    if ((m = /^rounded(?:-(sm|md|lg|xl|full))?$/.exec(tok))) return 'border-radius: ' + ({ sm: '4px', md: '6px', lg: '8px', xl: '12px', full: '999px' }[m[1]] || '4px');
    if ((m = /^bg-(\w+)$/.exec(tok)) && COLORS[m[1]]) return 'background: ' + COLORS[m[1]];
    if ((m = /^text-(\w+)$/.exec(tok)) && COLORS[m[1]]) return 'color: ' + COLORS[m[1]];
    if ((m = /^text-(sm|lg|xl|2xl)$/.exec(tok))) return 'font-size: ' + { sm: '14px', lg: '18px', xl: '20px', '2xl': '24px' }[m[1]];
    var S = { flex: 'display: flex', grid: 'display: grid', 'items-center': 'align-items: center', 'justify-between': 'justify-content: space-between', 'font-bold': 'font-weight: 700', 'font-semibold': 'font-weight: 600', shadow: 'box-shadow: 0 4px 14px #6b4a2230', 'text-center': 'text-align: center', underline: 'text-decoration: underline', 'w-full': 'width: 100%', 'flex-col': 'flex-direction: column', border: 'border: 1px solid #d6c3a3', 'opacity-50': 'opacity: .5' };
    return S[tok] || null;
  }
  add('tailwind', 'fw-tw-play', 'Utility class playground', 'How it works', function (host) {
    var w = box(host, '<p class="muted">A small hand-made subset of Tailwind-style utilities (spacing, colours brand/teal/ink/linen/oat/moss/rose, rounded, flex, text sizes) and the <code>hover:</code> and <code>md:</code> variants, generated live like the real engine.</p><input class="win fw-twin" spellcheck="false"><div class="fw-two"><div class="fw-twstage"><div class="fw-twcard"><b>Oak bowl</b><span>€48</span></div></div><pre class="fw-code fw-twcss"></pre></div><p class="muted">Width of this preview: <select class="fw-twwidth"><option value="360">360 px (phone)</option><option value="900" selected>900 px (≥ md)</option></select></p>');
    var input = w.querySelector('.fw-twin'), card = w.querySelector('.fw-twcard'), css = w.querySelector('.fw-twcss'), width = w.querySelector('.fw-twwidth');
    var style = document.createElement('style'); w.appendChild(style);
    input.value = 'flex items-center justify-between gap-4 p-4 rounded-xl bg-oat text-ink shadow hover:bg-brand hover:text-linen md:p-8 md:text-xl';
    var uid = 'tw' + Math.random().toString(36).slice(2, 7);
    card.classList.add(uid);
    function run() {
      var out = [], live = [], unknown = [];
      input.value.split(/\s+/).filter(Boolean).forEach(function (tok) {
        var parts = tok.split(':'), util = parts.pop(), d = rule(util);
        if (!d || parts.some(function (p) { return p !== 'hover' && p !== 'md'; })) { unknown.push(tok); return; }
        var sel = '.' + tok.replace(/:/g, '\\:') + (parts.indexOf('hover') >= 0 ? ':hover' : '');
        var r = sel + ' { ' + d + ' }';
        if (parts.indexOf('md') >= 0) r = '@media (width >= 48rem) {\n  ' + r + '\n}';
        out.push(r);
        var applies = parts.indexOf('md') < 0 || +width.value >= 768;
        if (applies) live.push('.' + uid + (parts.indexOf('hover') >= 0 ? ':hover' : '') + ' { ' + d + ' }');
      });
      css.textContent = out.join('\n') + (unknown.length ? '\n\n/* not generated: ' + unknown.join(' ') + ' */' : '');
      style.textContent = live.map(function (l, i) { return l.replace(' { ', ' { ').replace(/;?\s*}$/, ' !important }'); }).join('\n');
      w.querySelector('.fw-twstage').style.maxWidth = width.value === '360' ? '300px' : '100%';
    }
    input.addEventListener('input', run); width.addEventListener('change', run); run();
  });

  // ---- headless vs styled tabs
  add('uilibs', 'fw-headless', 'One headless tabs component, three looks', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Skin <select class="fw-hlskin"><option value="raw">No styles (headless only)</option><option value="material">"Material-like"</option><option value="brand" selected>Your brand</option></select></label></div><div class="fw-two"><div class="fw-hl"><div class="fw-hllist"><button>Details</button><button>Reviews</button><button>Shipping</button></div><section>Handmade oak bowl, oiled finish.</section><section>4.8 ★ from 120 reviews.</section><section>Ships in 2 days.</section></div><pre class="fw-code fw-ops fw-hlattrs"></pre></div><p class="muted">Click a tab or use the arrow keys. The behaviour and ARIA attributes never change; only CSS selecting <code>[data-state=active]</code> differs.</p>');
    var root = w.querySelector('.fw-hl'), list = root.querySelector('.fw-hllist'), btns = Array.prototype.slice.call(list.querySelectorAll('button')), panels = Array.prototype.slice.call(root.querySelectorAll('section')), out = w.querySelector('.fw-hlattrs');
    list.setAttribute('role', 'tablist');
    btns.forEach(function (b, i) {
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'hl-tab-' + i; b.setAttribute('aria-controls', 'hl-panel-' + i);
      panels[i].setAttribute('role', 'tabpanel'); panels[i].id = 'hl-panel-' + i; panels[i].setAttribute('aria-labelledby', b.id);
      b.addEventListener('click', function () { select(i); });
      b.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % 3, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); select((i + 2) % 3, true); } });
    });
    function select(i, focus) {
      btns.forEach(function (b, j) { var on = i === j; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.dataset.state = on ? 'active' : 'inactive'; panels[j].hidden = !on; });
      if (focus) btns[i].focus();
      out.textContent = btns.map(function (b) { return '<button role="tab" aria-selected="' + b.getAttribute('aria-selected') + '"\n        tabindex="' + b.tabIndex + '" data-state="' + b.dataset.state + '">' + b.textContent + '</button>'; }).join('\n') + '\n\n' + panels.map(function (p, j) { return '<section role="tabpanel"' + (p.hidden ? ' hidden' : '') + '>'; }).join('\n');
    }
    w.querySelector('.fw-hlskin').addEventListener('change', function (e) { root.dataset.skin = e.target.value; });
    root.dataset.skin = 'brand'; select(0);
  });

  // ---- tokens, contrast, motion
  function lum(hex) { var h = hex.replace('#', ''); return [0, 2, 4].map(function (i) { var c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce(function (s, c, i) { return s + c * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  var THEMES = { light: { bg: '#f4ead9', text: '#2b2219', accent: '#b5562a', muted: '#8a7a66' }, dark: { bg: '#2b2219', text: '#f4ead9', accent: '#e08a5a', muted: '#a89680' }, contrast: { bg: '#1a120b', text: '#fffaf0', accent: '#ffb27a', muted: '#e6d8c2' } };
  add('a11yanim', 'fw-tokens-lab', 'Tokens, contrast and motion', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><label>Theme <select class="fw-tktheme"><option value="light">light</option><option value="dark">dark</option><option value="contrast">high contrast</option></select></label><label>Muted text <input type="color" class="fw-tkmuted" value="#8a7a66"></label><label>Accent <input type="color" class="fw-tkaccent" value="#b5562a"></label><label><input type="checkbox" class="fw-tkrm"> prefers-reduced-motion</label><button type="button" class="fw-tkanim">Play "added to cart"</button></div><div class="fw-two"><div class="fw-tkdemo"><h4>Oak bowl</h4><p class="fw-tkm">Hand-turned in Bergen. Ships in 2 days.</p><button type="button" class="fw-tkbtn">Add to cart</button><span class="fw-tkbadge">1</span></div><div class="fw-tkres"></div></div><p class="muted">The light theme\'s muted grey and accent fail AA on purpose: darken them with the colour pickers until every row passes. Dark and high-contrast themes are pre-tuned.</p>');
    var demo = w.querySelector('.fw-tkdemo'), res = w.querySelector('.fw-tkres'), mutedIn = w.querySelector('.fw-tkmuted'), rm = w.querySelector('.fw-tkrm');
    function apply() {
      var t = Object.assign({}, THEMES[w.querySelector('.fw-tktheme').value]);
      if (w.querySelector('.fw-tktheme').value === 'light') { t.muted = mutedIn.value; t.accent = w.querySelector('.fw-tkaccent').value; }
      ['bg', 'text', 'accent', 'muted'].forEach(function (k) { demo.style.setProperty('--tk-' + k, t[k]); });
      var rows = [['Body text on background', t.text, t.bg, 4.5], ['Muted text on background', t.muted, t.bg, 4.5], ['Button text on accent', t.bg, t.accent, 4.5], ['Accent as UI part on bg', t.accent, t.bg, 3]];
      res.innerHTML = '<table class="fw-ngtable">' + rows.map(function (r) { var v = ratio(r[1], r[2]), ok = v >= r[3]; return '<tr><td>' + r[0] + '</td><td><b>' + v.toFixed(2) + ':1</b></td><td><span class="pill ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'AA ✓' : 'fails ' + r[3] + ':1') + '</span></td></tr>'; }).join('') + '</table><pre class="fw-code fw-ops">[data-theme] {\n  --color-bg: ' + t.bg + ';\n  --color-text: ' + t.text + ';\n  --color-accent: ' + t.accent + ';\n  --color-muted: ' + t.muted + ';\n}</pre>';
    }
    w.querySelector('.fw-tktheme').addEventListener('change', apply); mutedIn.addEventListener('input', apply); w.querySelector('.fw-tkaccent').addEventListener('input', apply);
    w.querySelector('.fw-tkanim').addEventListener('click', function () {
      var badge = demo.querySelector('.fw-tkbadge');
      badge.classList.remove('pop', 'still'); void badge.offsetWidth;
      badge.classList.add(rm.checked ? 'still' : 'pop');
      badge.textContent = String(+badge.textContent + 1);
    });
    apply();
  });
})();
