window.LESSONS.push({
  id: 'fix-tls',
  title: 'Break-fix: certificates',
  summary: 'Five warnings that keep customers away, and what is behind them.',
  sections: [
    {
      heading: 'Read the message, it is honest',
      html: `
<p>With TLS, the message almost always names the real fault. So the first step is to read it word for word, with <code>curl -v</code> or <code>openssl s_client</code>, and not to click it away.</p>
<ol><li><b>Does TCP reach port 443 at all?</b> If not, it isn't TLS: firewall, or the web server isn't running.</li><li><b>What does the client complain about?</b> Date, name, chain, or a method that both sides know?</li><li><b>What does the server really hand out?</b> Not the file on the disk counts, but what comes over the line.</li><li><b>Has it loaded the file?</b> After every change: <code>nginx -t</code>, then reload.</li><li><b>Is it only this one computer?</b> Then look at its clock and at its list of trusted roots.</li></ol>
`,
      tip: '<code>curl -k</code> and "Continue anyway" switch off the check, not the fault. They are fine for looking, never for a solution. A program with <code>verify=False</code> in its code talks to anybody who claims to be the server.'
    }
  ],
  exercises: [
    {
      id: 'fix-tls-1',
      title: 'Ticket 1: expired, but it isn\'t',
      instructions: `<p>"The browser says that our certificate has expired. But I copied the new one onto the server yesterday! The file is called <code>/etc/ssl/shop.pem</code>."</p>`,
      kind: 'net',
      net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 443 ssl;\n  server_name shop.birch.example;\n  ssl_certificate     /etc/ssl/shop.pem;\n  ssl_certificate_key /etc/ssl/shop.key;\n  root /var/www/shop;\n}\n'},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example'],from:'2026-10-12',to:'2027-01-10'},'/home/tom/shop.pem':{names:['shop.birch.example'],keyfile:'/home/tom/shop.key'}},serve:{nginx:true}}},
      open: 'anna',
      h: 230,
      cap: false,
      play: `@web
cp /home/tom/shop.pem /etc/ssl/shop.pem
cp /home/tom/shop.key /etc/ssl/shop.key
@anna`,
      goals: [
      { t: 'You compared the file and what comes over the line', f: function (n, h) { return (h.ran('web', /openssl x509/) && (h.ran('anna', /s_client|curl .*-\w*v/) || h.ran('web', /s_client/))); } },
      { t: 'The shop opens again', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200); } }
    ],
      ask: [
      { q: 'What was it?', options: [['The new certificate is broken', '<code>openssl x509 -in /etc/ssl/shop.pem -noout -dates</code> shows that it is fine.'], ['nginx still had the old one in its memory', 'It reads the file only at the start and on a reload.'], ['Anna\'s clock is wrong', 'Then other websites would complain too.']], answer: 1 }
    ],
      hint: 'On the web server: <code>openssl x509 -in /etc/ssl/shop.pem -noout -dates</code>. On Anna\'s laptop: <code>curl -v https://shop.birch.example/</code>',
      solution: `@anna
curl -v https://shop.birch.example/
@web
openssl x509 -in /etc/ssl/shop.pem -noout -dates
sudo systemctl reload nginx
@anna
curl https://shop.birch.example/`
    },
    {
      id: 'fix-tls-2',
      title: 'Ticket 2: only with www',
      instructions: `<p>"<code>https://shop.birch.example</code> works. But some customers type <code>www.birch.example</code>, and get a warning." Both names should work, with one certificate. It comes from certbot, with the folder <code>/var/www/shop</code>.</p>`,
      kind: 'net',
      net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
server ca 58,86 ip=192.0.3.40/24 gw=192.0.3.1 dns=203.0.113.53 label="Authority"
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
net:g0/2 -- ca ms=15
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n','opengate.example':'acme 300 A 192.0.3.40\n'}}}},
ca:{serve:{acme:true}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example www.birch.example;\n  root /var/www/shop;\n}\nserver {\n  listen 443 ssl;\n  server_name shop.birch.example www.birch.example;\n  ssl_certificate     /etc/letsencrypt/live/shop.birch.example/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/shop.birch.example/privkey.pem;\n  root /var/www/shop;\n}\n'},certs:{'/etc/letsencrypt/live/shop.birch.example/fullchain.pem':{names:['shop.birch.example'],keyfile:'/etc/letsencrypt/live/shop.birch.example/privkey.pem'}},serve:{nginx:true}}},
      open: 'anna',
      h: 260,
      cap: false,
      goals: [
      { t: 'You saw what is wrong', f: function (n, h) { return (h.ran('anna', /www\.birch\.example/) && h.saw('anna', /no alternative certificate subject name matches|hostname mismatch/i)); } },
      { t: 'Both names open without a warning', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200 && h.web('anna', 'https://www.birch.example/').status === 200); } }
    ],
      hint: 'A certificate only counts for the names in it. Request a new one with both: <code>-d shop.birch.example -d www.birch.example</code><br>And then let nginx load it.',
      solution: `@anna
curl https://www.birch.example/
@web
sudo certbot certonly --webroot -w /var/www/shop -d shop.birch.example -d www.birch.example
sudo nginx -s reload
@anna
curl https://www.birch.example/`
    },
    {
      id: 'fix-tls-3',
      title: 'Ticket 3: the web server no longer starts',
      instructions: `<p>"I have put in the certificate for 2027 and restarted nginx. Now nothing works any more, not even the old page!" In <code>/etc/ssl</code>, there are several keys.</p>`,
      kind: 'net',
      files: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop-2027.pem;
  ssl_certificate_key /etc/ssl/shop-2026.key;
  root /var/www/shop;
}
`
    },
      net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':''},certs:{'/etc/ssl/shop-2026.pem':{names:['shop.birch.example'],from:'2026-10-16',to:'2027-01-14'},'/etc/ssl/shop-2027.pem':{names:['shop.birch.example']}},serve:{nginx:true}}},
      open: 'web',
      h: 230,
      cap: false,
      goals: [
      { t: 'You read why nginx doesn\'t start', f: function (n, h) { return (h.saw('web', /key values mismatch/)); } },
      { t: 'It runs again, with the certificate of 2027', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200 && /Not ?After ?: (?!Jan)/.test(h.show('anna', 'openssl s_client -connect shop.birch.example:443 </dev/null'))); } }
    ],
      ask: [
      { q: 'How can you see whether a key belongs to a certificate?', options: [['By the date of the file', 'That only tells you when somebody copied it.'], ['By the file name', 'Names are given by people, and people make mistakes.'], ['By the public key, which must be the same in both', '<code>openssl x509 -in FILE.pem -noout -pubkey</code> and <code>openssl pkey -in FILE.key -pubout</code> have to print the same thing.']], answer: 2 }
    ],
      hint: '<code>nginx -t</code> or <code>systemctl status nginx</code> names the reason.<br>The certificate of 2027 needs the key of 2027. Then <code>sudo systemctl start nginx</code>.',
      solfiles: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop-2027.pem;
  ssl_certificate_key /etc/ssl/shop-2027.key;
  root /var/www/shop;
}
`
    },
      solution: `@web
nginx -t
openssl pkey -in /etc/ssl/shop-2027.key -pubout
openssl x509 -in /etc/ssl/shop-2027.pem -noout -pubkey
@write web:/etc/nginx/conf.d/shop.conf
@web
nginx -t
sudo systemctl restart nginx
@anna
curl https://shop.birch.example/`
    },
    {
      id: 'fix-tls-4',
      title: 'Ticket 4: only the new laptop complains',
      instructions: `<p>"The page for the staff, <code>api.birch.example</code>, opens on all computers in the company. Only my new laptop says that the certificate can't be trusted." The certificate comes from the company's own authority. Its root certificate lies in Anna's folder: <code>birch-ca.pem</code>.</p>`,
      kind: 'net',
      net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
      more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  root /var/www/shop;\n}\n','/etc/nginx/staff.off':'server {\n  listen 443 ssl;\n  server_name api.birch.example;\n  ssl_certificate     /etc/ssl/api.pem;\n  ssl_certificate_key /etc/ssl/api.key;\n  location / { return 200 "Shifts for this week\\n"; }\n}\n'},serve:{nginx:true}}},
      open: 'anna',
      h: 230,
      cap: false,
      play: `@web
openssl genpkey -algorithm EC -out /etc/ssl/ca.key
openssl req -x509 -new -key /etc/ssl/ca.key -subj "/CN=Birch Office CA" -days 3650 -out /etc/ssl/ca.pem
openssl genpkey -algorithm EC -out /etc/ssl/api.key
openssl req -new -key /etc/ssl/api.key -subj "/CN=api.birch.example" -addext "subjectAltName=DNS:api.birch.example" -out /etc/ssl/api.csr
openssl x509 -req -in /etc/ssl/api.csr -CA /etc/ssl/ca.pem -CAkey /etc/ssl/ca.key -days 180 -copy_extensions copy -out /etc/ssl/api.pem
cp /etc/ssl/ca.pem /var/www/shop/ca.pem
mv /etc/nginx/staff.off /etc/nginx/conf.d/staff.conf
nginx -s reload
@anna
curl -s -o birch-ca.pem http://shop.birch.example/ca.pem`,
      goals: [
      { t: 'You saw the message', f: function (n, h) { return (h.saw('anna', /unable to get local issuer|self-signed certificate/)); } },
      { t: 'The laptop trusts the company\'s authority', f: function (n, h) { return (h.web('anna', 'https://api.birch.example/').status === 200); } },
      { t: 'The page opens, without -k', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && /curl(?!.* -\w*k)/.test(l.line) && /Shifts for this week/.test(l.out); })); } }
    ],
      ask: [
      { q: 'Why do you have to be careful with a foreign root certificate?', options: [['Whoever has its key can issue a valid certificate for any website', 'Your laptop would then accept a false bank as genuine. So only install roots from people who are allowed to do that, such as your own IT.'], ['It expires after a day', 'Roots are often valid for ten years and more.'], ['It uses a lot of memory', 'It is a small text file.']], answer: 0 }
    ],
      hint: 'On Ubuntu, own roots belong into <code>/usr/local/share/ca-certificates/</code>, with the ending <code>.crt</code>.<br><code>sudo cp birch-ca.pem /usr/local/share/ca-certificates/birch-ca.crt</code>, then <code>sudo update-ca-certificates</code>',
      solution: `@anna
curl https://api.birch.example/
sudo cp birch-ca.pem /usr/local/share/ca-certificates/birch-ca.crt
sudo update-ca-certificates
curl https://api.birch.example/`
    }
  ],
  quiz: [
    { q: 'The browser says "certificate expired", but the file on the server is new. What is the most likely reason?', options: ['The web server hasn\'t loaded the new file', 'The browser has a virus', 'The new certificate only counts tomorrow', 'DNS still points to the old certificate'], answer: 0, explain: 'What counts is what comes over the line. Check it with <code>openssl s_client</code>.' },
    { q: 'In the browser it works, but a program reports "unable to get local issuer certificate". What do you look at first?', options: ['The date of the certificate', 'The speed of the line', 'Whether the server also sends the intermediate certificate', 'The port number'], answer: 2, explain: 'Browsers often fill this gap themselves. Programs don\'t.' },
    { q: 'All websites suddenly show certificate warnings on a single computer. What do you check?', options: ['All web servers in the world', 'The network cable', 'The DNS zone', 'The clock of this computer'], answer: 3, explain: 'If the date is wrong, all certificates seem expired or not valid yet.' },
    { q: 'Why is <code>curl -k</code> not a solution?', options: ['It is slower', 'It accepts every certificate, including that of an attacker', 'It switches off encryption', 'It only works once'], answer: 1, explain: 'The connection is still encrypted, but you no longer know with whom.' }
  ],
  project:
  {
    id: 'fix-tls-p',
    title: 'Moving day',
    instructions: `<p>The shop has moved to a new server, and nobody has tested it. In the end, this has to work:</p>
<ol><li><code>curl -L http://shop.birch.example/</code> leads to the shop over HTTPS.</li><li>The server speaks TLS 1.2 and 1.3, and nothing older.</li><li><code>openssl s_client -connect shop.birch.example:443</code> reports <code>Verify return code: 0 (ok)</code>.</li></ol>
<p>Four things are wrong. Take one after the other: every repair brings the next message.</p>`,
    kind: 'net',
    files: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  return 301 https://shop.brich.example$request_uri;
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop.pem;
  ssl_certificate_key /etc/ssl/shop.key;
  ssl_protocols       TLSv1.1;
  root /var/www/shop;
}
`
  },
    net: `laptop anna 10,24 ip=198.51.100.10/24 gw=198.51.100.1 dns=203.0.113.53 label=Anna
router cafe 34,50 g0/0=198.51.100.1/24 g0/1=192.0.2.1/24 label="Café router"
router net 58,50 count=4 g0/0=192.0.2.2/24 g0/1=203.0.113.1/24 g0/2=192.0.3.1/24 label=Internet
server web 88,22 ip=203.0.113.80/24 gw=203.0.113.1 dns=203.0.113.53 label="Web server"
server ns 88,80 ip=203.0.113.53/24 gw=203.0.113.1 label="DNS server"
switch sw 76,50 label=Switch
anna -- cafe:g0/0
cafe:g0/1 -- net:g0/0 ms=20
net:g0/1 -- sw
sw -- web
sw -- ns
config cafe
ip route 0.0.0.0 0.0.0.0 192.0.2.2
end
config net
ip route 198.51.100.0 255.255.255.0 192.0.2.1
end`,
    more: {ns:{serve:{dns:{zones:{'birch.example':'shop 300 A 203.0.113.80\nwww 300 A 203.0.113.80\nold 300 A 203.0.113.80\napi 300 A 203.0.113.80\n'}}}},
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':''},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example'],chain:false},'/etc/ssl/shop-fullchain.pem':{names:['shop.birch.example'],keyfile:'/etc/ssl/shop.key'}},fw:{on:true,rules:[{act:'allow',port:22,proto:'tcp'},{act:'allow',port:80,proto:'tcp'}]},serve:{nginx:true}}},
    open: 'anna',
    h: 230,
    cap: false,
    goals: [
    { t: 'The redirect leads to the right name', f: function (n, h) { return (h.web('anna', 'http://shop.birch.example/').headers.location === 'https://shop.birch.example/'); } },
    { t: 'The shop opens over HTTPS, with the whole chain', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200); } },
    { t: 'It speaks TLS 1.2 and 1.3', f: function (n, h) { return (/<h1>/.test(h.show('anna', 'curl -s --tls-max 1.2 https://shop.birch.example/')) && /TLSv1\.3/.test(h.show('anna', 'curl -sv https://shop.birch.example/'))); } },
    { t: 'TLS 1.1 is switched off', f: function (n, h) { return (!/TLSv1\.1|TLSv1[ ;]|SSLv3/.test(String(h.dev('web').files['/etc/nginx/conf.d/shop.conf']).replace(/#.*/g, ''))); } },
    { t: 'You checked it yourself', f: function (n, h) { return (h.ran('anna', /curl .*-\w*L/) && h.saw('anna', /Birch & Co\. shop/)); } }
  ],
    hint: 'Read the name in the redirect letter by letter.<br>"Connection timed out" on port 443, although nginx is running: <code>sudo ufw status</code><br>"alert protocol version": <code>ssl_protocols TLSv1.2 TLSv1.3;</code><br>"unable to get local issuer certificate": there is a file with the whole chain in <code>/etc/ssl</code>.',
    solfiles: {
    'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  return 301 https://shop.birch.example$request_uri;
}

server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop-fullchain.pem;
  ssl_certificate_key /etc/ssl/shop.key;
  ssl_protocols       TLSv1.2 TLSv1.3;
  root /var/www/shop;
}
`
  },
    solution: `@write web:/etc/nginx/conf.d/shop.conf
@web
sudo ufw allow 443/tcp
nginx -t
sudo systemctl reload nginx
@anna
curl -L http://shop.birch.example/
openssl s_client -connect shop.birch.example:443 </dev/null`
  }
});
