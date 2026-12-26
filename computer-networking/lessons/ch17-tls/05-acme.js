window.LESSONS.push({
  id: 'acme',
  title: 'Certificates without handwork',
  summary: 'How a robot proves that a name is yours, and why it has to run ever more often.',
  sections: [
    {
      heading: 'Proof of control',
      html: `
<p>In the past, you bought a certificate, waited for an e-mail and copied files. Today, programs do it by themselves, with the protocol <b>ACME</b>. Authorities such as Let's Encrypt, Google Trust Services or ZeroSSL offer it free of charge.</p>
<p>The authority has only one question: <b>do you control this name?</b> There are several ways to prove it:</p>
<div class="tbl"><table><tr><th>Proof</th><th>How</th><th>Good for</th></tr><tr><td><code>http-01</code></td><td>A file at a certain address on port 80</td><td>A normal web server</td></tr><tr><td><code>dns-01</code></td><td>A TXT record <code>_acme-challenge</code> in the zone</td><td>Certificates with a star, servers that can't be reached from outside</td></tr><tr><td><code>tls-alpn-01</code></td><td>A special answer on port 443</td><td>Load balancers</td></tr></table></div>
`
    },
    {
      heading: 'Ever shorter',
      html: `
<p>A certificate can hardly be taken back. The lists of revoked certificates are large, and many programs don't look. The answer to that: they expire soon anyway. The authorities and browsers have agreed on it:</p>
<div class="tbl"><table><tr><th>Issued from</th><th>Longest lifetime</th></tr><tr><td>15 March 2026</td><td>200 days</td></tr><tr><td>15 March 2027</td><td>100 days</td></tr><tr><td>15 March 2029</td><td>47 days</td></tr></table></div>
<p>Let's Encrypt goes ahead: from 90 to 64 days in February 2027, and later to 45. There are even certificates for six days. With such short times, nobody can do it by hand any more. <b>Automate it, and watch whether it works.</b></p>
`
    },
    {
      heading: 'certbot',
      html: `
<p>The best-known program is <code>certbot</code>. Others are <code>acme.sh</code>, <code>lego</code>, or web servers such as Caddy that do everything themselves.</p>
<p>certbot puts the files into <code>/etc/letsencrypt/live/NAME/</code>, and a timer renews them when a third of the lifetime is left. The web server has to <b>load</b> the new file. It reads it only at the start and on a reload. That is what <code>--deploy-hook "systemctl reload nginx"</code> is for.</p>
`,
      examples: [
        { caption: 'Get it, renew it, check it', noRun: true, lang: 'console', code: `$ sudo certbot certonly --webroot -w /var/www/shop -d shop.birch.example
$ sudo certbot renew --dry-run
$ sudo certbot certificates` }
      ],
      tip: 'Three things that break a renewal without anybody noticing: somebody closes port 80, the DNS name moves to another server, or the CAA record names a different authority. So let something watch the expiry date, from outside.'
    }
  ],
  exercises: [
    {
      id: 'acme-1',
      title: 'Your first certificate',
      instructions: `<p>The shop only speaks HTTP so far. Give it a certificate.</p>
<ol><li>On the web server, get one: <code>sudo certbot certonly --webroot -w /var/www/shop -d shop.birch.example</code></li><li>Complete the configuration: a second server block with <code>listen 443 ssl;</code>, the name, and the two files from <code>/etc/letsencrypt/live/shop.birch.example/</code>: <code>fullchain.pem</code> and <code>privkey.pem</code>.</li><li>Test, load, and visit it from Anna's laptop.</li></ol>
<p>The packet list shows the talk with the authority.</p>`,
      kind: 'net',
      files: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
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
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':''},serve:{nginx:true}}},
      open: 'web',
      h: 270,
      cap: 'web',
      goals: [
      { t: 'The certificate is there', f: function (n, h) { return (!!h.dev('web').files['/etc/letsencrypt/live/shop.birch.example/fullchain.pem']); } },
      { t: 'The shop answers over HTTPS', f: function (n, h) { return (h.web('anna', 'https://shop.birch.example/').status === 200); } },
      { t: 'Anna has visited it', f: function (n, h) { return (h.ran('anna', /https:\/\/shop/) && h.saw('anna', /Birch & Co\. shop/)); } }
    ],
      ask: [
      { q: 'How did the authority check that the name belongs to us?', options: [['It fetched a file over port 80 from the address in DNS', 'Look for the request with <code>/.well-known/acme-challenge/</code> in the packet list.'], ['It asked for a password', 'It has never seen you before.'], ['It called Anna', 'No human is involved.']], answer: 0 }
    ],
      hint: 'The new block looks like the one in the lesson on HTTP and HTTPS, only with other file names.',
      solfiles: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 80;
  server_name shop.birch.example;
  root /var/www/shop;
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
      solution: `@write web:/etc/nginx/conf.d/shop.conf
@web
sudo certbot certonly --webroot -w /var/www/shop -d shop.birch.example
nginx -t
sudo nginx -s reload
@anna
curl https://shop.birch.example/`
    },
    {
      id: 'acme-2',
      title: 'Which proof?',
      instructions: `<p>The certificate should be valid for <code>*.birch.example</code>. Which proof do you need?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'http-01', why: 'That only proves control over one single name.' },
      { text: 'dns-01', why: 'Only whoever can change the zone controls all names in it. So stars need this proof.' },
      { text: 'A phone call', why: 'ACME doesn\'t know that.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does the authority check with http-01?', options: ['Whether the website looks serious', 'Whether the server is fast enough', 'Whether you can put a certain file at this name on port 80', 'Whether you have paid'], answer: 2, explain: 'Whoever can do that controls the name, or at least the server it points to.' },
    { q: 'Why are the lifetimes of certificates getting shorter?', options: ['So that the authorities earn more', 'Because revoking hardly works, and an old certificate can do harm for a shorter time', 'Because the keys get weaker every day', 'Because computers have less memory'], answer: 1, explain: 'If a key is stolen or a domain changes hands, the problem solves itself after a few weeks.' },
    { q: 'certbot has renewed the certificate, but visitors still see the old one. Why?', options: ['Visitors have to restart their computer', 'The new one only counts from the next day', 'certbot has deleted it again', 'The web server hasn\'t loaded the new file yet'], answer: 3, explain: 'A reload is enough. A deploy hook does it by itself after every renewal.' },
    { q: 'What do you need the proof over DNS for?', options: ['For certificates with a star, or for servers that can\'t be reached from outside', 'For every certificate from 2027 on', 'Only for mail servers', 'For websites without IPv6'], answer: 0, explain: 'The proof is a TXT record in the zone. No port has to be open for it.' }
  ],
  project:
  {
    id: 'acme-p',
    title: 'The renewal that nobody watched',
    instructions: `<p>In four days, the certificate of the shop runs out. The timer for certbot runs every night, but it fails. Repair it for good:</p>
<ol><li>Look at the state: <code>sudo certbot certificates</code>, and try it with <code>sudo certbot renew</code>. What does the authority complain about?</li><li>Find the cause and repair it. The firewall of the server is <code>ufw</code>: <code>sudo ufw status</code></li><li>Renew. Then look with <code>openssl s_client</code> or <code>curl -v</code> from Anna's laptop at <b>which</b> certificate the server hands out. Take care that the new one is used.</li></ol>`,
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
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':'server {\n  listen 80;\n  server_name shop.birch.example;\n  root /var/www/shop;\n}\nserver {\n  listen 443 ssl;\n  server_name shop.birch.example;\n  ssl_certificate     /etc/letsencrypt/live/shop.birch.example/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/shop.birch.example/privkey.pem;\n  root /var/www/shop;\n}\n','/etc/letsencrypt/renewal/shop.birch.example.conf':'# renew_before_expiry = 30 days\n[renewalparams]\nauthenticator = webroot\nwebroot_path = /var/www/shop\n'},certs:{'/etc/letsencrypt/live/shop.birch.example/fullchain.pem':{names:['shop.birch.example'],from:'2026-10-17',to:'2027-01-15',keyfile:'/etc/letsencrypt/live/shop.birch.example/privkey.pem'}},fw:{on:true,rules:[{act:'allow',port:22,proto:'tcp'},{act:'allow',port:443,proto:'tcp'}]},serve:{nginx:true}}},
    open: 'web',
    h: 270,
    cap: false,
    goals: [
    { t: 'The renewal works again', f: function (n, h) { return (h.ran('web', /certbot renew/) && h.saw('web', /all renewals succeeded/)); } },
    { t: 'Anna gets the new certificate, valid until April', f: function (n, h) { return (h.ran('web', /reload|restart|deploy-hook/) && /NotAfter: Apr|expire date: 2027-04/.test(h.show('anna', 'openssl s_client -connect shop.birch.example:443 </dev/null'))); } },
    { t: 'You have looked at it from outside', f: function (n, h) { return (h.ran('anna', /openssl s_client|curl .*-\w*v|x509/)); } }
  ],
    ask: [
    { q: 'Why wasn\'t the renewal alone enough?', options: [['The authority has to approve it first', 'The certificate was already there.'], ['nginx had still loaded the old file', 'It only reads certificates at the start and on a reload. In real life, a deploy hook does that.'], ['DNS still had the old certificate', 'DNS doesn\'t know certificates.']], answer: 1 }
  ],
    hint: '"Timeout during connect (likely firewall problem)": the authority comes over port 80.<br><code>sudo ufw allow 80/tcp</code>, <code>sudo certbot renew</code>, then <code>sudo systemctl reload nginx</code>.',
    solution: `@web
sudo certbot certificates
sudo certbot renew
sudo ufw status
sudo ufw allow 80/tcp
sudo certbot renew
sudo systemctl reload nginx
@anna
openssl s_client -connect shop.birch.example:443 </dev/null`
  }
});
