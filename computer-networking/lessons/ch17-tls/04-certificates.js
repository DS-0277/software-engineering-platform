window.LESSONS.push({
  id: 'certificates',
  title: 'Certificates',
  summary: 'An identity card for a name, who signs it, and what a browser checks.',
  sections: [
    {
      heading: 'What it says',
      html: `
<p>A certificate ties a <b>name</b> to a <b>public key</b>, and somebody else has signed this. The most important fields:</p>
<div class="tbl"><table><tr><th>Field</th><th>Example</th><th>Mind</th></tr><tr><td>Subject alternative names (SAN)</td><td><code>shop.birch.example</code></td><td>Only these names count. A star stands for exactly one part: <code>*.birch.example</code></td></tr><tr><td>Public key</td><td>EC P-256</td><td>Its private partner lies on the server</td></tr><tr><td>Valid from, until</td><td>22 Dec 2026 to 22 Mar 2027</td><td>Outside of this, it is worthless</td></tr><tr><td>Issuer</td><td>Open Gate R12</td><td>Who has signed it</td></tr><tr><td>Signature</td><td></td><td>Covers all of the above</td></tr></table></div>
`
    },
    {
      heading: 'The chain',
      html: `
<p>Your computer brings along a list of about 150 <b>root certificates</b>, which it trusts. The roots themselves lie in a safe and only sign a few <b>intermediate certificates</b>. Those sign the certificates of the websites.</p>
<p>The server has to send its own certificate <b>and the intermediate one</b>. The root it can leave out, the visitor has that already.</p>
`
    },
    {
      heading: 'What if the intermediate one is missing?',
      html: `
<p>This is one of the meanest faults. On your computer, the website works, because the browser has seen the intermediate certificate somewhere else and remembered it, or fetches it itself. But <code>curl</code>, many apps and other servers say: "unable to get local issuer certificate".</p>
<p>So always give the server the file with the whole chain. With certbot, it is called <code>fullchain.pem</code>.</p>
`
    },
    {
      heading: 'Who watches the authorities?',
      html: `
<p>If one of about 60 authorities makes a mistake, it can issue a certificate for any name. That is why each certificate has to be entered in public logs, the <b>Certificate Transparency</b> logs. Browsers don't accept any without that. You can look up there which certificates exist for your domain, for example at <code>crt.sh</code>.</p>
`,
      examples: [
        { caption: 'The most useful command for certificates', noRun: true, lang: 'console', code: `$ openssl s_client -connect shop.birch.example:443 -servername shop.birch.example
CONNECTED(00000003)
Certificate chain
 0 s:CN = shop.birch.example
   i:CN = Open Gate R12
 1 s:CN = Open Gate R12
   i:CN = Open Gate Root X1
Verification: OK
Verify return code: 0 (ok)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'certificates-1',
      title: 'Inspect a chain',
      instructions: `<p>The partner program of a supplier can't connect to <code>shop.birch.example</code>, but in the browser, everything looks fine. Find out why and repair it.</p>
<ol><li>On Anna's laptop: <code>openssl s_client -connect shop.birch.example:443</code>. How many certificates does the server send? What does it say behind "Verify return code"?</li><li>On the web server, there are two files in <code>/etc/ssl</code>: <code>shop-only.pem</code> and <code>shop-chain.pem</code>. See how many certificates are in each: <code>grep -c BEGIN /etc/ssl/shop-chain.pem</code></li><li>Enter the right file in <code>/etc/nginx/conf.d/shop.conf</code>, test and load.</li></ol>`,
      kind: 'net',
      files: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop-only.pem;
  ssl_certificate_key /etc/ssl/shop.key;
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
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/shop.conf':''},certs:{'/etc/ssl/shop-only.pem':{names:['shop.birch.example'],chain:false,keyfile:'/etc/ssl/shop.key'},'/etc/ssl/shop-chain.pem':{names:['shop.birch.example'],keyfile:'/etc/ssl/shop.key'}},serve:{nginx:true}}},
      open: 'anna',
      h: 230,
      cap: false,
      goals: [
      { t: 'You saw the fault', f: function (n, h) { return (h.saw('anna', /Verify return code: 2[01]|unable to get local issuer/)); } },
      { t: 'Now the server sends the whole chain', f: function (n, h) { return (h.ran('web', /reload|restart/) && h.web('anna', 'https://shop.birch.example/').status === 200); } },
      { t: 'You have checked it', f: function (n, h) { return (h.saw('anna', /Verify return code: 0 \(ok\)|SSL certificate verify ok|<h1>Birch/)); } }
    ],
      hint: 'In the Files tab of the web server, change <code>shop-only.pem</code> to <code>shop-chain.pem</code>. Then <code>sudo nginx -s reload</code>.<br><code>openssl s_client</code> waits for input afterwards. End it with Ctrl+C, or start it with <code>&lt;/dev/null</code> at the end.',
      solfiles: {
      'web:/etc/nginx/conf.d/shop.conf': `server {
  listen 443 ssl;
  server_name shop.birch.example;
  ssl_certificate     /etc/ssl/shop-chain.pem;
  ssl_certificate_key /etc/ssl/shop.key;
  root /var/www/shop;
}
`
    },
      solution: `@write web:/etc/nginx/conf.d/shop.conf
@anna
openssl s_client -connect shop.birch.example:443 </dev/null
@web
grep -c BEGIN /etc/ssl/shop-chain.pem
nginx -t
sudo nginx -s reload
@anna
openssl s_client -connect shop.birch.example:443 </dev/null`
    },
    {
      id: 'certificates-2',
      title: 'Which name does it cover?',
      instructions: `<p>A certificate has the names <code>birch.example</code> and <code>*.birch.example</code>. For which address does it <b>not</b> count?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'https://birch.example/', why: 'The first name covers it.' },
      { text: 'https://shop.birch.example/', why: 'The star stands for "shop".' },
      { text: 'https://north.shop.birch.example/', why: 'The star stands for exactly one part, not for two.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a certificate tie together?', options: ['An IP address and a port', 'A name and a public key', 'A website and its owner\'s bank account', 'A password and a user'], answer: 1, explain: 'An authority has checked that whoever has the key also controls the name.' },
    { q: 'Which certificates must a server send?', options: ['Only the root', 'Only its own', 'Its own and the intermediate ones', 'All certificates it has'], answer: 2, explain: 'The visitor knows only the roots. Without the intermediate certificate, there is a gap in the chain.' },
    { q: 'A certificate is for *.birch.example. Which name fits?', options: ['birch.example', 'a.b.birch.example', 'birch.example.org', 'mail.birch.example'], answer: 3, explain: 'The star replaces exactly one part. The bare domain needs an entry of its own.' },
    { q: 'What are Certificate Transparency logs good for?', options: ['Everybody can see which certificates have been issued for a name', 'They speed up the handshake', 'They contain the private keys as a safety copy', 'They renew certificates automatically'], answer: 0, explain: 'If somebody gets a certificate for your name by a trick, you can discover it there.' }
  ],
  project:
  {
    id: 'certificates-p',
    title: 'Four doors, four faults',
    instructions: `<p>Birch & Co. has four HTTPS addresses, and each one shows an error. Find out for each what is wrong with its certificate. <code>curl https://.../</code> names the reason. For details: <code>openssl s_client -connect NAME:443 &lt;/dev/null</code></p>
<p>The names are <code>shop</code>, <code>www</code>, <code>old</code> and <code>api</code>, each with <code>.birch.example</code>.</p>`,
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
web:{files:{'/var/www/shop/index.html':'<h1>Birch & Co. shop</h1>\n','/etc/nginx/conf.d/all.conf':'server {\n  listen 443 ssl;\n  server_name shop.birch.example;\n  ssl_certificate     /etc/ssl/shop.pem;\n  ssl_certificate_key /etc/ssl/shop.key;\n  root /var/www/shop;\n}\nserver {\n  listen 443 ssl;\n  server_name www.birch.example;\n  ssl_certificate     /etc/ssl/www.pem;\n  ssl_certificate_key /etc/ssl/www.key;\n  root /var/www/shop;\n}\nserver {\n  listen 443 ssl;\n  server_name old.birch.example;\n  ssl_certificate     /etc/ssl/old.pem;\n  ssl_certificate_key /etc/ssl/old.key;\n  root /var/www/shop;\n}\nserver {\n  listen 443 ssl;\n  server_name api.birch.example;\n  ssl_certificate     /etc/ssl/api.pem;\n  ssl_certificate_key /etc/ssl/api.key;\n  root /var/www/shop;\n}\n'},certs:{'/etc/ssl/shop.pem':{names:['shop.birch.example'],from:'2026-09-20',to:'2026-12-18'},'/etc/ssl/www.pem':{names:['birch.example']},'/etc/ssl/old.pem':{names:['old.birch.example'],self:true},'/etc/ssl/api.pem':{names:['api.birch.example'],from:'2027-02-01',to:'2027-04-30'}},serve:{nginx:true}}},
    open: 'anna',
    h: 230,
    cap: false,
    goals: [
    { t: 'You looked at all four addresses', f: function (n, h) { return (['shop', 'www', 'old', 'api'].every(function (x) { return h.ran('anna', new RegExp(x + '\\.birch\\.example')); })); } }
  ],
    ask: [
    { q: 'shop.birch.example?', options: [['The name is wrong', 'The name is right.'], ['The certificate has expired', 'On 18 December. The renewal didn\'t work.'], ['It is self-signed', 'That is another one of the four.']], answer: 1 },
    { q: 'www.birch.example?', options: [['The certificate has expired', 'It is still valid.'], ['The name is not in it', 'Only birch.example stands in it, without www.'], ['The chain is missing', 'The server sends it properly.']], answer: 1 },
    { q: 'old.birch.example?', options: [['It isn\'t valid yet', 'Compare issuer and subject.'], ['The name is wrong', 'The name is right.'], ['It is self-signed', 'Issuer and owner are the same. No authority vouches for it.']], answer: 2 },
    { q: 'api.birch.example?', options: [['It isn\'t valid yet', 'It counts from 1 February 2027. Somebody has loaded the new certificate too early, or the clock of your computer is wrong.'], ['It is self-signed', 'An authority has signed it.'], ['It has expired', 'On the contrary.']], answer: 0 }
  ],
    hint: '<code>curl</code> can take several addresses: <code>curl https://shop.birch.example/ https://www.birch.example/</code>',
    solution: `@anna
curl https://shop.birch.example/
curl https://www.birch.example/
curl https://old.birch.example/
curl https://api.birch.example/`
  }
});
