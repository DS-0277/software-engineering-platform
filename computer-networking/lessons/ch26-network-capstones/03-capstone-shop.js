window.LESSONS.push({
  id: 'capstone-shop',
  title: 'Put a shop on the internet',
  summary: 'A name, a certificate, two servers, two providers. And customers who notice nothing when something breaks.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>Lena wants to sell chairs worldwide. "It should have a proper address, a padlock, and it must not be down on the Saturday before Christmas." That is a complete specification, if you listen closely:</p>
<div class="tbl"><table><tr><th>What Lena says</th><th>What it means</th></tr><tr><td>A proper address</td><td>A zone with a record for <code>shop</code></td></tr><tr><td>A padlock</td><td>HTTPS with a certificate that renews itself</td></tr><tr><td>Not down on Saturday</td><td>No part that everything depends on: two servers, two providers</td></tr><tr><td>Fast, also with many pictures</td><td>A cache in front, close to the visitors</td></tr></table></div>
`
    },
    {
      heading: 'The order of the work',
      html: `
<p>Build it from the outside in, exactly the way a visitor comes: <b>name, way, lock, page.</b> After each step you can test from outside, with one command each:</p>
<ul><li><code>dig shop.birch.example</code> : is the name right?</li><li><code>ping</code> or <code>mtr</code> : does the way work?</li><li><code>curl -v https://…</code> : are the certificate and the page right?</li></ul>
`,
      tip: 'Look for the "single point of failure": the one part that takes all others down with it. After every repair, there is a new one. At some point you stop, because the next one costs more than the damage. Write down which one it is.'
    }
  ],
  exercises: [
    {
      id: 'capstone-shop-1',
      title: 'Stage 1: name and padlock',
      instructions: `<p>The web server is running, but it has neither a name nor a certificate.</p>
<ol><li>On <code>ns1</code>: complete the zone with <code>shop</code>, pointing to <code>203.0.113.80</code>, and with a CAA record that only permits <code>opengate.example</code>. Raise the serial number, then <code>rndc reload</code>.</li><li>On <code>web</code>: get a certificate, <code>sudo certbot certonly --webroot -w /var/www/shop -d shop.birch.example</code></li><li>In <code>shop.conf</code>: a server block for port 443 with this certificate. Port 80 answers with a redirect, except for <code>/.well-known/acme-challenge/</code>, so that renewing keeps working.</li><li>Test and load: <code>nginx -t</code>, <code>sudo nginx -s reload</code></li></ol>`,
      kind: 'net',
      files: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011101  ; serial number
                1h 10m 1w 5m )
@       NS   ns1
ns1     A    203.0.113.53

`,
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  root /var/www/shop;
}

`
    },
      net: `laptop anna 8,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 os=linux label="A customer"
router net 32,46 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label="Internet"
switch sw 58,46 label="Shop's network"
server web 88,16 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="web, nginx"
server ns1 32,78 ip=203.0.113.53/24 gw=203.0.113.1 label="ns1"
server ca 60,78 ip=192.0.3.40/24 gw=192.0.3.1 dns=203.0.113.53 label="Authority"
anna -- net:g0/0 ms=12
net:g0/1 -- sw
sw -- web
sw -- ns1
net:g0/2 -- ca ms=9`,
      more: {ns1:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\nzone "opengate.example" { type primary; file "/etc/bind/opengate.example.zone"; };\n','/etc/bind/opengate.example.zone':'$TTL 1h\n@ SOA ns hostmaster 1 1h 10m 1w 5m\n@ NS ns\nns A 203.0.113.53\nacme A 192.0.3.40\n','/etc/bind/birch.example.zone':'$TTL 1h\n@       IN SOA  ns1 hostmaster (\n                2027011101  ; serial number\n                1h 10m 1w 5m )\n@       NS   ns1\nns1     A    203.0.113.53\n'},serve:{dns:{conf:true}}},
ca:{serve:{acme:true}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n<p>Chairs, tables, lamps.</p>\n'},serve:{nginx:true}}},
      open: 'web',
      h: 300,
      cap: false,
      tab: 'code',
      goals: [
      { t: 'The name points to the web server', f: function (n, h) { return (h.dns('anna', 'shop.birch.example', 'A').join() === '203.0.113.80'); } },
      { t: 'Only Opengate may issue certificates', f: function (n, h) { return (/issue "opengate\.example"/.test(h.show('anna', 'dig birch.example CAA'))); } },
      { t: 'The shop opens over HTTPS', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200); } },
      { t: 'Whoever comes over HTTP is sent on', f: function (n, h) { return (/301/.test(h.show('anna', 'curl -sI http://shop.birch.example/')) && /https:\/\/shop\.birch\.example/.test(h.show('anna', 'curl -sI http://shop.birch.example/'))); } },
      { t: 'The renewal has been tried out', f: function (n, h) { return (h.ran('web', /certbot renew.*dry-run/)); } }
    ],
      hint: 'In the zone: <code>@  CAA  0 issue "opengate.example"</code><br>The files are called <code>/etc/letsencrypt/live/shop.birch.example/fullchain.pem</code> and <code>privkey.pem</code>.<br>At the end: <code>sudo certbot renew --dry-run</code>',
      solfiles: {
      'ns1:/etc/bind/birch.example.zone': `$TTL 1h
@       IN SOA  ns1 hostmaster (
                2027011102  ; serial number
                1h 10m 1w 5m )
@       NS   ns1
ns1     A    203.0.113.53
shop    A    203.0.113.80
@       CAA  0 issue "opengate.example"

`,
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  location /.well-known/acme-challenge/ { root /var/www/shop; }
  location / { return 301 https://$host$request_uri; }
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/letsencrypt/live/shop.birch.example/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/shop.birch.example/privkey.pem;
  root /var/www/shop;
}

`
    },
      solution: `@ns1
@write ns1:/etc/bind/birch.example.zone
named-checkzone birch.example /etc/bind/birch.example.zone
rndc reload
@web
sudo certbot certonly --webroot -w /var/www/shop -d shop.birch.example
@write web:/etc/nginx/conf.d/shop.conf
nginx -t
sudo nginx -s reload
sudo certbot renew --dry-run
@anna
curl -I http://shop.birch.example/
curl https://shop.birch.example/`
    },
    {
      id: 'capstone-shop-2',
      title: 'Stage 2: more than one server',
      instructions: `<p>Now the shop itself runs on App 1 and App 2, on port 8080. <code>web</code> is only the front door. (The certificate is already in place.)</p>
<ol><li>Add App 2 to the group, <code>203.0.113.92:8080</code>, and the old server <code>203.0.113.93:8080</code> as <code>backup</code>.</li><li>Pictures don't change every minute: in <code>location /pictures/</code>, use the cache <code>pictures</code>, keep answers with status 200 for one day, and show with the header <code>X-Cache</code> where they came from (<code>$upstream_cache_status</code>).</li><li>Load, and try it as a customer: the page four times, a picture twice with <code>curl -i</code>.</li><li>Then switch off App 1 with a tap on the device and <b>Power</b>, and try the shop again.</li></ol>`,
      kind: 'net',
      files: {
      'web:/etc/nginx/conf.d/shop.conf': `proxy_cache_path /var/cache/nginx keys_zone=pictures:10m;

upstream shop_apps {
  server 203.0.113.91:8080;
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop.pem;
  ssl_certificate_key /etc/ssl/shop.key;

  location / {
    proxy_pass http://shop_apps;
    proxy_set_header Host $host;
  }

  location /pictures/ {
    proxy_pass http://shop_apps;
    # keep pictures for a day, and say in X-Cache where they came from
  }
}

`
    },
      net: `laptop anna 8,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 os=linux label="A customer"
router net 32,46 count=3 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label="Internet"
switch sw 58,46 label="Shop's network"
server web 88,16 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="web, nginx"
server ns1 32,78 ip=203.0.113.53/24 gw=203.0.113.1 label="ns1"
server app1 88,44 ip=203.0.113.91/24 gw=203.0.113.1 label="App 1"
server app2 82,80 ip=203.0.113.92/24 gw=203.0.113.1 label="App 2"
server app3 60,78 ip=203.0.113.93/24 gw=203.0.113.1 label="Old server"
anna -- net:g0/0 ms=12
net:g0/1 -- sw
sw -- web
sw -- ns1
sw -- app1
sw -- app2
sw -- app3`,
      more: {ns1:{files:{'/etc/bind/named.conf':'options { directory "/etc/bind"; recursion no; };\nzone "birch.example" { type primary; file "/etc/bind/birch.example.zone"; };\nzone "opengate.example" { type primary; file "/etc/bind/opengate.example.zone"; };\n','/etc/bind/opengate.example.zone':'$TTL 1h\n@ SOA ns hostmaster 1 1h 10m 1w 5m\n@ NS ns\nns A 203.0.113.53\nacme A 192.0.3.40\n','/etc/bind/birch.example.zone':'$TTL 1h\n@       IN SOA  ns1 hostmaster (\n                2027011102  ; serial number\n                1h 10m 1w 5m )\n@       NS   ns1\nns1     A    203.0.113.53\nshop    A    203.0.113.80\n@       CAA  0 issue "opengate.example"\n'},serve:{dns:{conf:true}}},
app1:{serve:{http:{port:8080,pages:{'/':'<h1>Shop, from App 1</h1>\n','/pictures/chair.txt':'A picture of a chair\n'}}}},
app2:{serve:{http:{port:8080,pages:{'/':'<h1>Shop, from App 2</h1>\n','/pictures/chair.txt':'A picture of a chair\n'}}}},
app3:{serve:{http:{port:8080,pages:{'/':'<h1>Shop, from the old server</h1>\n','/pictures/chair.txt':'A picture of a chair\n'}}}},
web:{certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example']}},serve:{nginx:true}}},
      open: 'web',
      h: 300,
      cap: false,
      tab: 'code',
      goals: [
      { t: 'Both servers take their turn', f: function (n, h) { return (h.saw('anna', /from App 1/) && h.saw('anna', /from App 2/)); } },
      { t: 'The second picture comes from the cache', f: function (n, h) { return (h.saw('anna', /X-Cache: HIT/i)); } },
      { t: 'If App 1 fails, customers don\'t notice', f: function (n, h) { return ([1, 2, 3].every(function (k) { return /Shop, from App 2/.test(h.py('anna', 'curl -s https://shop.birch.example/?' + k, { play: '@power app1 off' }).out); })); } },
      { t: 'If both fail, the old server helps out', f: function (n, h) { return (/from the old server/.test(h.py('anna', 'curl -s https://shop.birch.example/', { play: '@power app1 off\n@power app2 off' }).out)); } },
      { t: 'You have seen the shop without App 1', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /curl/.test(l.line) && /from App 2/.test(l.out); }) && h.dev('app1').power === false); } }
    ],
      hint: 'Three lines belong into the location: <code>proxy_cache pictures;</code>, <code>proxy_cache_valid 200 1d;</code>, <code>add_header X-Cache $upstream_cache_status;</code>',
      solfiles: {
      'web:/etc/nginx/conf.d/shop.conf': `proxy_cache_path /var/cache/nginx keys_zone=pictures:10m;

upstream shop_apps {
  server 203.0.113.91:8080;
  server 203.0.113.92:8080;
  server 203.0.113.93:8080 backup;
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop.pem;
  ssl_certificate_key /etc/ssl/shop.key;

  location / {
    proxy_pass http://shop_apps;
    proxy_set_header Host $host;
  }

  location /pictures/ {
    proxy_pass http://shop_apps;
    proxy_cache pictures;
    proxy_cache_valid 200 1d;
    add_header X-Cache $upstream_cache_status;
  }
}

`
    },
      solution: `@write web:/etc/nginx/conf.d/shop.conf
@web
nginx -t
sudo nginx -s reload
@anna
curl "https://shop.birch.example/?[1-4]"
curl -i https://shop.birch.example/pictures/chair.txt
curl -i https://shop.birch.example/pictures/chair.txt
@power app1 off
@anna
curl https://shop.birch.example/`
    }
  ],
  quiz: [
    { q: 'Two app servers, one front door, two providers. What is the single point of failure now?', options: ['The provider A', 'App 1', 'The front door, the server with nginx', 'The certificate authority'], answer: 2, explain: 'If it breaks, both apps can\'t be reached. The next step would be a second one with a shared address (VRRP), or several front doors in different places.' },
    { q: 'Why does port 80 stay open, although everything runs over HTTPS?', options: ['Because HTTPS needs port 80', 'For the redirect, and so that the authority can check the name when renewing', 'For faster pictures', 'So that search engines find the shop'], answer: 1, explain: 'Whoever closes it often only notices weeks later, when the certificate has expired.' },
    { q: 'What would happen without the prefix list <code>MINE</code>?', options: ['The shop would be unreachable', 'BGP wouldn\'t start', 'The two providers could send their traffic for each other through your small line', 'The customers would get wrong certificates'], answer: 2, explain: 'That is a route leak. The big providers filter it, but don\'t rely on others.' }
  ],
  project:
  {
    id: 'capstone-shop-p',
    title: 'Stage 3: two providers',
    instructions: `<p>The shop has a network of its own, <code>203.0.113.0/24</code>, and a number of its own, AS64500. Provider A is at <code>10.1.0.1</code> (AS64501), provider B at <code>10.2.0.1</code> (AS64502). On r1, build all of it:</p>
<ol><li><code>router bgp 64500</code>, router ID <code>203.0.113.1</code>, announce the network, both neighbours.</li><li><b>Never become the way through</b>: a prefix list <code>MINE</code> that only permits your own network, <code>out</code> to both.</li><li>A is the main line: route map <code>FROM-A</code> with local preference <code>200</code>, <code>in</code>.</li><li>The answers of the customers should come in over A as well: towards B, make the path longer, with a route map <code>TO-B</code> that puts your own number in front twice.</li><li>Save, then cut the line to A (tap on it) and see whether the customer still reaches the shop. Connect it again.</li></ol>`,
    kind: 'net',
    net: `server web 7,50 ip=203.0.113.80/24 gw=203.0.113.1 label="The shop"
router r1 26,50 g0/0=203.0.113.1/24 g0/1=10.1.0.2/30 g0/2=10.2.0.2/30 host=R1 label="r1, AS64500"
router pa 50,16 g0/0=10.1.0.1/30 g0/1=10.9.1.1/30 host=A label="A, AS64501"
router pb 50,78 g0/0=10.2.0.1/30 g0/1=10.9.2.1/30 host=B label="B, AS64502"
router far 74,50 g0/0=10.9.1.2/30 g0/1=10.9.2.2/30 g0/2=198.51.100.1/24 host=FAR label="Customers, AS64510"
laptop anna 88,50 ip=198.51.100.10/24 gw=198.51.100.1 os=linux label="A customer"
web -- r1:g0/0
r1:g0/1 -- pa:g0/0 ms=4
r1:g0/2 -- pb:g0/0 ms=4
pa:g0/1 -- far:g0/0 ms=6
pb:g0/1 -- far:g0/1 ms=6
far:g0/2 -- anna
config pa
router bgp 64501
 bgp router-id 10.1.0.1
 neighbor 10.1.0.2 remote-as 64500
 neighbor 10.9.1.2 remote-as 64510
end
config pb
router bgp 64502
 bgp router-id 10.2.0.1
 neighbor 10.2.0.2 remote-as 64500
 neighbor 10.9.2.2 remote-as 64510
end
config far
router bgp 64510
 network 198.51.100.0
 neighbor 10.9.1.1 remote-as 64501
 neighbor 10.9.2.1 remote-as 64502
end`,
    open: 'r1',
    h: 310,
    cap: false,
    tools: {"cable":true},
    keep: true,
    goals: [
    { t: 'The customer reaches the shop, over A', f: function (n, h) { return (h.path('anna', '203.0.113.80').includes('10.9.1.1') && h.path('web', '198.51.100.10').includes('10.1.0.1')); } },
    { t: 'If A fails, B takes over', f: function (n, h) { return (h.without('@unwire r1:g0/1', 'anna', '203.0.113.80')); } },
    { t: 'If B fails, nothing happens', f: function (n, h) { return (h.without('@unwire r1:g0/2', 'anna', '203.0.113.80')); } },
    { t: 'No provider learns foreign networks from you', f: function (n, h) { return (/203\.0\.113\.0/.test(h.show('pa', 'show ip bgp')) && !/ 64500 6450[12]/.test(h.show('pa', 'show ip bgp') + h.show('pb', 'show ip bgp')) && (h.config('r1').match(/prefix-list MINE out/g) || []).length === 2); } },
    { t: 'The settings are saved, and the line to A is connected', f: function (n, h) { return (/router bgp 64500/.test(h.show('r1', 'show startup-config')) && h.linked('r1', 'pa')); } }
  ],
    hint: 'Prefix list and route map can both stand at the same neighbour, <code>out</code>.<br>After changes to rules: <code>clear ip bgp * soft</code>',
    solution: `@r1
enable
configure terminal
ip prefix-list MINE permit 203.0.113.0/24
route-map FROM-A permit 10
set local-preference 200
route-map TO-B permit 10
set as-path prepend 64500 64500
router bgp 64500
bgp router-id 203.0.113.1
network 203.0.113.0
neighbor 10.1.0.1 remote-as 64501
neighbor 10.1.0.1 prefix-list MINE out
neighbor 10.1.0.1 route-map FROM-A in
neighbor 10.2.0.1 remote-as 64502
neighbor 10.2.0.1 prefix-list MINE out
neighbor 10.2.0.1 route-map TO-B out
end
clear ip bgp * soft
write
@wait 20
show ip bgp
@anna
ping -c 2 203.0.113.80
@unwire r1:g0/1
@wait 10
@anna
ping -c 2 203.0.113.80
@wire r1:g0/1 pa:g0/0
@wait 10`
  }
});
