/* Consoles inside the lessons of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('watch-lease', {
    net: `laptop lena 14,50 dhcp=yes label=Lena
plain sw 42,50 label=Switch
router r1 76,50 g0/0=192.168.10.1/24 label=R1
lena -- sw
sw -- r1:g0/0
config r1
ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool OFFICE
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 192.168.10.1
end`,
    open: 'lena',
    h: 240,
    cap: 'lena',
    say: 'sudo dhclient -r; sudo dhclient'
  });
})();
