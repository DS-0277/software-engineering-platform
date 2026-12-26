window.LESSONS.push({
  id: 'cdns',
  title: 'CDNs',
  summary: 'A copy close to the visitor, and who decides how long it counts.',
  sections: [
    {
      heading: 'The speed of light can\'t be bought',
      html: `
<p>From Berlin to Sydney and back, light in the fibre takes about 160 ms at best, in practice 280. A page that needs five round trips would take over a second before anything can be seen. No faster server helps against that. Only this helps: <b>put a copy closer</b>.</p>
<p>A <b>CDN</b>, Content Delivery Network, has servers in hundreds of cities. They are called <b>edge</b> servers. Your own server is the <b>origin</b>.</p>
`
    },
    {
      heading: 'How do you get to the nearest one?',
      html: `
<p>You know both ways already:</p>
<ul><li><b>Anycast</b>: all edges have the same address. BGP leads each visitor to a near one (chapter 13).</li><li><b>DNS</b>: the name server looks at who is asking, and hands out the address of a near edge (chapter 16).</li></ul>
`
    },
    {
      heading: 'Who may keep what, and for how long?',
      html: `
<p>The origin decides, with a header:</p>
<div class="tbl"><table><tr><th><code>Cache-Control</code></th><th>Means</th></tr><tr><td><code>max-age=3600</code></td><td>Browser and CDN may keep it for an hour</td></tr><tr><td><code>s-maxage=86400</code></td><td>Only for the CDN: one day</td></tr><tr><td><code>no-cache</code></td><td>Keep it, but ask every time whether it is still right</td></tr><tr><td><code>no-store</code></td><td>Never keep it. For everything personal</td></tr><tr><td><code>private</code></td><td>Only the browser, not the CDN</td></tr><tr><td><code>immutable</code></td><td>Never changes, never ask</td></tr></table></div>
<p>When the time is over, the edge asks the origin with the ETag: "Is it still the same?" If so, a small <code>304</code> is enough.</p>
`
    },
    {
      heading: 'Two kinds of files',
      html: `
<p>The proven recipe: files with a <b>fingerprint in the name</b>, such as <code>app.3f9a1c.js</code>, never change. If the content changes, the name changes too. They may be kept for a year. The <b>page itself</b> has a fixed name and gets a short time, or <code>no-cache</code>.</p>
`,
      tip: 'The worst accident with a CDN: a page with personal data is kept, and the next visitor sees the shopping basket of somebody else. So for everything behind a login: <code>Cache-Control: private, no-store</code>.'
    }
  ],
  exercises: [
    {
      id: 'cdns-1',
      title: 'The way to Australia',
      instructions: `<p>The shop stands far away: 280 ms there and back. In Anna's city, there is an edge, <code>cdn.birch.example</code>, only 10 ms away.</p>
<ol><li>Load the picture from the origin twice, and stop the time: <code>curl -s -o /dev/null -w "%{time_total}\\n" http://shop.birch.example/pic1.txt</code></li><li>Now from the edge, also twice: <code>curl -s -o /dev/null -D - -w "%{time_total}\\n" http://cdn.birch.example/pic1.txt</code>. Look at the header <code>X-Cache</code>.</li></ol>`,
      kind: 'net',
      net: `laptop anna 10,30 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server ns 10,80 ip=198.51.100.53/24 gw=198.51.100.1 label="DNS server"
switch sw 27,50 label=Switch
router net 48,50 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
server edge 66,82 ip=192.0.2.50/24 gw=192.0.2.1 dns=198.51.100.53 label="Edge, near Anna"
server web 90,28 ip=203.0.113.80/24 gw=203.0.113.1 dns=198.51.100.53 label="Origin, far away"
anna -- sw
ns -- sw
sw -- net:g0/0 ms=2
net:g0/2 -- edge ms=3
net:g0/1 -- web ms=138`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\ncdn 300 A 192.0.2.50\n'}}}},
edge:{files:{'/etc/nginx/conf.d/cdn.conf':'proxy_cache_path /var/cache/nginx keys_zone=cdn:10m;\nserver {\n  listen 80;\n  server_name cdn.birch.example;\n  location / {\n    proxy_pass http://203.0.113.80;\n    proxy_set_header Host shop.birch.example;\n    proxy_cache cdn;\n    proxy_cache_valid 200 1d;\n    add_header X-Cache $upstream_cache_status;\n  }\n}\n'},serve:{nginx:true}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n}\n','/var/www/shop/pic1.txt':'picture 1 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\n','/var/www/shop/prices.html':'chair 89 EUR\n'},serve:{nginx:true}}},
      open: 'anna',
      h: 260,
      cap: 'edge',
      goals: [
      { t: 'The origin answered, slowly', f: function (n, h) { return (h.ran('anna', /curl .*shop\.birch\.example\/pic/)); } },
      { t: 'The edge had to fetch it the first time', f: function (n, h) { return (h.saw('anna', /X-Cache: MISS/i)); } },
      { t: 'The second time, it had it', f: function (n, h) { return (h.saw('anna', /X-Cache: HIT/i)); } }
    ],
      ask: [
      { q: 'Why is even the first load over the edge hardly slower than a direct one?', options: [['The edge guesses the content', 'It fetches it from the origin.'], ['It isn\'t loaded completely', 'It is, every byte.'], ['Only the way between edge and origin is long, and it is walked once', 'The visitor\'s handshake ends nearby. Real CDNs also keep connections to the origin open.']], answer: 2 }
    ],
      hint: '<code>-D -</code> prints the headers, although the content goes to <code>/dev/null</code>.',
      solution: `@anna
curl -s -o /dev/null -w "%{time_total}\\n" http://shop.birch.example/pic1.txt
curl -s -o /dev/null -w "%{time_total}\\n" http://shop.birch.example/pic1.txt
curl -s -o /dev/null -D - -w "%{time_total}\\n" http://cdn.birch.example/pic1.txt
curl -s -o /dev/null -D - -w "%{time_total}\\n" http://cdn.birch.example/pic1.txt`
    },
    {
      id: 'cdns-2',
      title: 'Which header fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['max-age=31536000, immutable', 'no-cache', 'private, no-store'],
      items: [
      { text: 'app.3f9a1c.js', bucket: 'max-age=31536000, immutable', why: '' },
      { text: 'The start page of the shop', bucket: 'no-cache', why: '' },
      { text: 'The shopping basket', bucket: 'private, no-store', why: '' },
      { text: 'logo.88e0d2.svg', bucket: 'max-age=31536000, immutable', why: '' },
      { text: 'The bank statement', bucket: 'private, no-store', why: '' },
      { text: 'The page with the news', bucket: 'no-cache', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'Why does a CDN make a website faster?', options: ['It has faster processors', 'The way to the visitor is shorter', 'It leaves out the encryption', 'It makes pictures nicer'], answer: 1, explain: 'Every round trip gets shorter, and a page needs several.' },
    { q: 'What does no-cache mean?', options: ['Never store', 'Store for one day', 'Store, but ask each time whether it is still right', 'Only for browsers'], answer: 2, explain: '"Never store" is called no-store. The two are often mixed up.' },
    { q: 'Your file is called app.3f9a1c.js. For how long may it be kept?', options: ['For a year, for a new version gets a new name', 'For a minute', 'Not at all', 'Until the browser is closed'], answer: 0, explain: 'The page that refers to it must not be kept for long, otherwise nobody hears of the new name.' },
    { q: 'A shopping basket was kept by the CDN. What was forgotten?', options: ['A larger server', 'A second edge', 'The ETag', 'private, no-store for personal pages'], answer: 3, explain: 'The CDN doesn\'t know what is personal. You have to tell it.' }
  ],
  project:
  {
    id: 'cdns-p',
    title: 'The old price',
    instructions: `<p>Since this morning, the chair costs 79 instead of 89 euros. On the origin, <code>/prices.html</code> is right, but over <code>cdn.birch.example</code>, everybody still sees 89, because the page counts as fresh for a day.</p>
<ol><li>Prove it: compare both with <code>curl -i</code>. Look at <code>Age</code> or <code>X-Cache</code>, and at <code>Cache-Control</code>.</li><li>Correct the rule on the origin (<code>web</code>), so that it can't happen again: <code>/prices.html</code> gets <code>Cache-Control "no-cache"</code>. The pictures may still be kept for a day.</li><li>Empty the memory of the edge once: <code>sudo rm -rf /var/cache/nginx/*</code> on <code>edge</code>.</li></ol>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  root /var/www/shop;
  add_header Cache-Control "max-age=86400";
}
`
  },
    net: `laptop anna 10,30 ip=198.51.100.10/24 gw=198.51.100.1 dns=198.51.100.53 label=Anna
server ns 10,80 ip=198.51.100.53/24 gw=198.51.100.1 label="DNS server"
switch sw 27,50 label=Switch
router net 48,50 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.2.1/24 label=Internet
server edge 66,82 ip=192.0.2.50/24 gw=192.0.2.1 dns=198.51.100.53 label="Edge, near Anna"
server web 90,28 ip=203.0.113.80/24 gw=203.0.113.1 dns=198.51.100.53 label="Origin, far away"
anna -- sw
ns -- sw
sw -- net:g0/0 ms=2
net:g0/2 -- edge ms=3
net:g0/1 -- web ms=138`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\ncdn 300 A 192.0.2.50\n'}}}},
edge:{files:{'/etc/nginx/conf.d/cdn.conf':'proxy_cache_path /var/cache/nginx keys_zone=cdn:10m;\nserver {\n  listen 80;\n  server_name cdn.birch.example;\n  location / {\n    proxy_pass http://203.0.113.80;\n    proxy_set_header Host shop.birch.example;\n    proxy_cache cdn;\n    proxy_cache_valid 200 1d;\n    add_header X-Cache $upstream_cache_status;\n  }\n}\n'},serve:{nginx:true}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/var/www/shop/pic1.txt':'picture 1 xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\n','/var/www/shop/prices.html':'chair 89 EUR\n'},serve:{nginx:true}}},
    open: 'anna',
    h: 260,
    cap: false,
    play: `@anna
curl -s http://cdn.birch.example/prices.html
@web
sed -i 's/89/79/' /var/www/shop/prices.html
@anna`,
    goals: [
    { t: 'You compared both', f: function (n, h) { return (h.ran('anna', /shop\.birch\.example\/prices/) && h.saw('anna', /89 EUR/) && h.saw('anna', /79 EUR/)); } },
    { t: 'Over the CDN, the new price comes', f: function (n, h) { return (/79 EUR/.test(h.web('anna', 'http://cdn.birch.example/prices.html').body || '')); } },
    { t: 'The prices are checked every time, the pictures are kept', f: function (n, h) { return (/no-cache/.test(h.web('anna', 'http://shop.birch.example/prices.html').headers['cache-control'] || '') && /max-age=86400/.test(h.web('anna', 'http://shop.birch.example/pic1.txt').headers['cache-control'] || '')); } }
  ],
    hint: 'In the configuration of <code>web</code>: <code>location = /prices.html { add_header Cache-Control "no-cache"; }</code>',
    solfiles: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  root /var/www/shop;
  add_header Cache-Control "max-age=86400";
  location = /prices.html {
    add_header Cache-Control "no-cache";
  }
}
`
  },
    solution: `@write web:/etc/nginx/conf.d/shop.conf
@anna
curl -i http://cdn.birch.example/prices.html
curl -i http://shop.birch.example/prices.html
@web
nginx -t
sudo nginx -s reload
@edge
sudo rm -rf /var/cache/nginx/*
@anna
curl -i http://cdn.birch.example/prices.html`
  }
});
