window.LESSONS.push({
  id: 'kernel-path',
  title: 'The packet\'s way through Linux',
  summary: 'Five hooks, one memory for connections, and eBPF: small programs that run in the kernel itself.',
  sections: [
    {
      heading: 'A packet disappears',
      html: `
<p>Anna can't open the test page of the shop. The web server is running, the route is right, and in <code>/etc/nftables.conf</code> it says in black and white that port 8080 is allowed. And yet, nothing arrives. Somewhere <b>in between</b> it disappears.</p>
<p>To look for it, you have to know which stations a packet passes. In Linux they are called <b>hooks</b>: places where rules can be attached.</p>
`
    },
    {
      heading: 'The five hooks',
      html: `
<div class="tbl"><table><tr><th>Hook</th><th>Who comes past here</th><th>What is done here</th></tr><tr><td>prerouting</td><td>Everything that arrives</td><td>Change the destination (DNAT, port forwarding)</td></tr><tr><td>input</td><td>What is meant for this computer</td><td>Protect its own programs</td></tr><tr><td>forward</td><td>What only passes through</td><td>The firewall between networks</td></tr><tr><td>output</td><td>What its own programs send</td><td>Rarely: limit what may leave</td></tr><tr><td>postrouting</td><td>Everything that leaves</td><td>Change the sender (masquerade)</td></tr></table></div>
<p>Several chains can hang on the same hook. The <b>priority</b> decides who comes first: the smaller number. And now the sentence that explains most puzzles: <b>accept is only valid for this one chain</b>. The next chain on the same hook may still throw the packet away. <b>Drop</b> is final.</p>
`
    },
    {
      heading: 'Its memory: conntrack',
      html: `
<p>Before the rules, the kernel asks its memory: do I know this connection? It is the table that you have seen with <code>conntrack -L</code>. From it comes the word that makes firewalls comfortable: <code>ct state established</code>. It also remembers every address translation, so that answers are translated back.</p>
<p>The table has an end. On a busy server you find the line <code>nf_conntrack: table full, dropping packet</code> in the log, and new visitors are turned away although the processor has nothing to do. <code>sysctl net.netfilter.nf_conntrack_max</code> is the size of the table.</p>
`
    },
    {
      heading: 'See every rule: trace',
      html: `
<p>You don't have to guess. nftables can report which rule each packet meets. Mark the packets early, then listen:</p>
`,
      examples: [
        { caption: 'Which rule throws it away?', noRun: true, lang: 'bash', code: `sudo nft insert rule inet office pre tcp dport 8080 meta nftrace set 1
sudo nft monitor trace` }
      ]
    },
    {
      heading: 'eBPF: your own program in the kernel',
      html: `
<p>Rules can only do what somebody has built in. With <b>eBPF</b>, you load a small <b>program</b> into the running kernel and attach it to a hook. That sounds dangerous. That's why a <b>verifier</b> checks it before it may start: it must come to an end, and it may only touch memory that it is allowed to.</p>
<p>The earliest place is called <b>XDP</b>. There the program sees the packet in the driver of the network card, before the kernel has done any work at all with it. In the first measurements, one single processor core dropped 24 million packets a second there. That's why XDP is used against floods, and to spread load in front of very large websites.</p>
<p>You will rarely write one yourself. But you will use tools that are made of them: <b>Cilium</b> connects and protects containers, <code>bpftrace</code> and the BCC tools answer questions like "which connections are being sent again right now?", and the kernel already comes with ready programs such as <code>xdp-filter</code>.</p>
`,
      examples: [
        { caption: 'A whole XDP program: drop everything from one address', noRun: true, lang: 'c', code: `SEC("xdp")
int stop_one(struct xdp_md *ctx) {
    void *data = (void *)(long)ctx->data, *end = (void *)(long)ctx->data_end;
    struct ethhdr *eth = data;
    struct iphdr *ip = data + sizeof(*eth);
    if ((void *)(ip + 1) > end)                  /* the verifier insists on this line */
        return XDP_PASS;
    if (eth->h_proto == bpf_htons(ETH_P_IP) && ip->saddr == bpf_htonl(0xCB007142))
        return XDP_DROP;                         /* 203.0.113.66 */
    return XDP_PASS;
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'kernel-path-1',
      title: 'Follow the hooks',
      instructions: `<p>Anna (10.1.0.10) can't open <code>http://10.2.0.80:8080/</code>. The machine <code>gate</code> in between is a Linux router. The rules allow port 8080.</p>
<p>Find out which rule throws the packets away. Mark them in the chain <code>pre</code> with the line from the lesson, let <code>sudo nft monitor trace &amp;</code> run in the background, and let Anna try once more. Then delete the guilty rule, and <b>only</b> that one.</p>`,
      kind: 'net',
      net: `laptop anna 14,55 ip=10.1.0.10/24 gw=10.1.0.1 label="Anna"
server gate 50,30 cards=lan,dmz ip=10.1.0.1/24 label="gate"
server test 86,55 ip=10.2.0.80/24 gw=10.2.0.1 label="Test server"
anna -- gate:lan
gate:dmz -- test`,
      more: {gate:{forward:true,more:[{on:"dmz",ip:"10.2.0.1/24"}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\ntable inet office {\n	chain pre {\n		type filter hook prerouting priority raw; policy accept;\n	}\n	chain fwd {\n		type filter hook forward priority filter; policy drop;\n		ct state established,related accept\n		iifname "lan" tcp dport { 80, 443, 8080 } accept\n		iifname "lan" icmp type echo-request accept\n	}\n}\ntable inet spring2019 {\n	chain oldfwd {\n		type filter hook forward priority 10; policy accept;\n		tcp dport 23 drop\n		tcp dport 8000-8999 drop\n	}\n}\n'}},
test:{serve:{http:{port:8080,pages:{'/':'<h1>The new shop, a test</h1>\n'}},telnet:{users:{tom:'x'}}}}},
      open: 'gate',
      h: 210,
      cap: 'gate',
      goals: [
      { t: 'You have seen the rule in the trace', f: function (n, h) { return (/trace id \w+ inet spring2019 oldfwd rule tcp dport 8000-8999 drop/.test((n.lines || []).filter(function (l) { return !l.before && l.dev === 'gate'; }).map(function (l) { return l.out; }).join('\n'))); } },
      { t: 'Anna opens the test page', f: function (n, h) { return (h.web('anna', 'http://10.2.0.80:8080/').status === 200); } },
      { t: 'Telnet stays closed', f: function (n, h) { return (!h.open('anna', '10.2.0.80', 23)); }, keep: true }
    ],
      ask: [
      { q: 'Two chains hung on the hook <code>forward</code>. The first one said accept. Why did the packet still not get through?', options: [['Because nftables only reads the last table', 'All tables are read, in the order of their priority.'], ['Because the second chain had a smaller priority', 'It had the larger one (10 after 0), so it came second.'], ['Because accept only ends the chain in which it stands', 'The packet then goes to the next chain on the same hook. Only drop is final everywhere.']], answer: 2 }
    ],
      hint: '<code>sudo nft insert rule inet office pre tcp dport 8080 meta nftrace set 1</code>, then <code>sudo nft monitor trace &amp;</code>, then on Anna\'s laptop <code>curl -m 3 http://10.2.0.80:8080/</code><br><code>sudo nft -a list ruleset</code> shows a number (handle) behind each rule. Then: <code>sudo nft delete rule inet spring2019 oldfwd handle ...</code>',
      solution: `@gate
sudo nft insert rule inet office pre tcp dport 8080 meta nftrace set 1
sudo nft monitor trace &
@anna
curl -m 3 http://10.2.0.80:8080/
@gate
sudo nft -a list ruleset
sudo nft delete rule inet spring2019 oldfwd handle 5
@anna
curl -m 3 http://10.2.0.80:8080/`
    },
    {
      id: 'kernel-path-2',
      title: 'Stop it at the card',
      instructions: `<p>The computer <code>noisy</code> sends pings to the web server <code>srv</code> without a break. That is harmless here, but imagine a million times as many. Stop it at the earliest place, with a ready-made eBPF program:</p>
<ol><li><code>sudo xdp-filter load eth0</code> attaches the program to the card.</li><li><code>sudo xdp-filter ip ADDRESS -m src</code> drops everything <b>from</b> this address.</li><li><code>sudo xdp-filter status</code> shows what it has dropped.</li></ol>
<p>Before and after, look with <code>sudo tcpdump -n -c 3 icmp</code> at what the server sees. Stop it with Ctrl+C if nothing comes any more.</p>`,
      kind: 'net',
      net: `server srv 50,28 ip=203.0.113.80/24 label="srv"
plain sw 50,58 label="Switch"
laptop anna 15,80 ip=203.0.113.10/24 label="Anna"
machine noisy 85,80 ip=203.0.113.66/24 label="noisy"
srv -- sw
anna -- sw
noisy -- sw`,
      more: {srv:{serve:{http:{pages:{'/':'<h1>Open</h1>\n'}}}}},
      open: 'srv',
      h: 250,
      keep: true,
      play: `@noisy
ping -i 0.5 203.0.113.80 > /dev/null &
@wait 2`,
      goals: [
      { t: 'The program is attached to eth0', f: function (n, h) { return (h.dev('srv').stack.ifs.some(function (i) { return i.xdp; })); } },
      { t: 'Packets of noisy are dropped there', f: function (n, h) { return (h.dev('srv').stack.ifs.some(function (i) { return i.xdp && i.xdp.n[0] > 1; })); } },
      { t: 'noisy gets no answer any more', f: function (n, h) { return (!h.ping('noisy', 'srv')); } },
      { t: 'Anna still opens the page', f: function (n, h) { return (h.web('anna', 'http://203.0.113.80/').status === 200); }, keep: true }
    ],
      ask: [
      { q: 'In the packet list you still see the pings on the cable. But <code>tcpdump</code> on srv no longer shows them. Why?', options: [['XDP comes before the place where tcpdump listens', 'The packet is thrown away in the driver. No other part of the system finds out about it. Remember that when you look for lost packets.'], ['tcpdump is broken', 'Try it with Anna\'s ping, those are shown.'], ['The switch drops them', 'Then they wouldn\'t be on the cable to srv.']], answer: 0 }
    ],
      hint: 'The address of the noisy one is 203.0.113.66.',
      solution: `@srv
sudo tcpdump -n -c 3 icmp
sudo xdp-filter load eth0
sudo xdp-filter ip 203.0.113.66 -m src
@wait 5
@srv
sudo xdp-filter status
@anna
curl http://203.0.113.80/`
    }
  ],
  quiz: [
    { q: 'A packet passes through a Linux router on its way to another computer. Which hooks does it meet?', options: ['input and output', 'prerouting, forward, postrouting', 'Only forward', 'All five'], answer: 1, explain: 'input and output only concern packets for, or from, the computer itself.' },
    { q: 'Table A accepts a packet on the hook forward. Table B hangs on the same hook with a larger priority number and drops it. What happens?', options: ['It gets through, because accept came first', 'Linux asks the user', 'It is dropped', 'It is sent twice'], answer: 2, explain: 'accept only ends its own chain. Drop is final.' },
    { q: 'What does the eBPF verifier do?', options: ['It checks who wrote the program', 'It translates the program into Python', 'It measures how fast the network is', 'It proves before the start that the program ends and only touches memory that it may touch'], answer: 3, explain: 'That\'s why such a program can\'t crash the kernel.' },
    { q: 'Visitors of a busy server are turned away, the processor has nothing to do, and the log says "nf_conntrack: table full". What helps?', options: ['A larger connection table, or no tracking for traffic that doesn\'t need it', 'A longer network cable', 'Restarting the switch', 'A second DNS server'], answer: 0, explain: 'Every connection needs a line in the table, and the table has a limit.' }
  ],
  project:
  {
    id: 'kernel-path-p',
    title: 'A guard with a memory',
    instructions: `<p><code>gate</code> protects the web server <code>shop</code> (10.1.0.10). At the moment, it lets everything through. Write rules in <code>/etc/nftables.conf</code>:</p>
<ul><li>The policy of <code>forward</code> is <b>drop</b>.</li><li>What belongs to a known connection may pass (<code>ct state established,related</code>).</li><li>From <code>wan</code>, new connections may only go to the shop, port 80.</li><li>From <code>lan</code>, everything may go out.</li><li>What is left over is written to the log with the prefix <code>"stopped: "</code>, and dropped.</li></ul>
<p>On top of that, 203.0.113.66 has been trying passwords for days. Stop it at the card <code>wan</code> with <code>xdp-filter</code>.</p>`,
    kind: 'net',
    files: {
    'gate:/etc/nftables.conf': `flush ruleset
table inet guard {
	chain fwd {
		type filter hook forward priority filter; policy accept;
	}
}

`
  },
    net: `server shop 14,50 ip=10.1.0.10/24 gw=10.1.0.1 label="shop"
server gate 48,25 cards=lan,wan ip=10.1.0.1/24 label="gate"
plain sw 72,48 label="outside"
laptop cleo 58,84 ip=203.0.113.20/24 gw=203.0.113.1 label="Cleo, a customer"
machine rude 88,80 ip=203.0.113.66/24 gw=203.0.113.1 label="rude"
shop -- gate:lan
gate:wan -- sw
cleo -- sw
rude -- sw`,
    more: {gate:{forward:true,more:[{on:"wan",ip:"203.0.113.1/24"}],serve:{nft:true},files:{'/etc/nftables.conf':'flush ruleset\ntable inet guard {\n	chain fwd {\n		type filter hook forward priority filter; policy accept;\n	}\n}\n'}},
shop:{serve:{http:{pages:{'/':'<h1>Birch & Co.</h1>\n'}},ssh:{users:{tom:'x'}}}}},
    open: 'gate',
    h: 250,
    goals: [
    { t: 'Cleo opens the shop', f: function (n, h) { return (h.web('cleo', 'http://10.1.0.10/').status === 200); }, keep: true },
    { t: 'Cleo doesn\'t reach the login of the shop', f: function (n, h) { return (!h.open('cleo', '10.1.0.10', 22)); } },
    { t: 'The shop still gets out', f: function (n, h) { return (h.ping('shop', 'cleo') && h.dev('gate').nft && h.dev('gate').nft.tables.some(function (t) { return t.chains.some(function (c) { return c.hook === 'forward' && c.policy === 'drop'; }); })); } },
    { t: 'rude reaches nothing at all, not even gate', f: function (n, h) { return (!h.ping('rude', '203.0.113.1') && !h.web('rude', 'http://10.1.0.10/').ok); } },
    { t: 'What was stopped is in the log', f: function (n, h) { return ((function () { var c = h.copy(), r; NET.shell(c.dev('cleo')).exec('nc -z -w 2 10.1.0.10 22', function () {}, function () { r = 1; }); c.until(function () { return r; }, 9000); return /stopped: IN=wan OUT=lan/.test(c.dev('gate').files['/var/log/kern.log'] || ''); })()); } }
  ],
    hint: 'Order: known connections first, then the two accept rules, then the log line, all inside <code>chain fwd</code>.<br><code>iifname "wan" ip daddr 10.1.0.10 tcp dport 80 accept</code>, <code>iifname "lan" accept</code>, <code>log prefix "stopped: " counter drop</code><br><code>sudo xdp-filter load wan</code>, <code>sudo xdp-filter ip 203.0.113.66 -m src</code>',
    solfiles: {
    'gate:/etc/nftables.conf': `flush ruleset
table inet guard {
	chain fwd {
		type filter hook forward priority filter; policy drop;
		ct state established,related accept
		ct state invalid drop
		iifname "wan" oifname "lan" ip daddr 10.1.0.10 tcp dport 80 accept
		iifname "lan" accept
		log prefix "stopped: " counter drop
	}
}

`
  },
    solution: `@write gate:/etc/nftables.conf
@gate
sudo nft -c -f /etc/nftables.conf
sudo nft -f /etc/nftables.conf
sudo xdp-filter load wan
sudo xdp-filter ip 203.0.113.66 -m src
@cleo
curl http://10.1.0.10/
nc -z -w 2 10.1.0.10 22
@rude
ping -c 1 -W 2 203.0.113.1
@gate
sudo nft list ruleset
tail /var/log/kern.log`
  }
});
