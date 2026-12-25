set -e
cd /tmp/linux; rm -rf img; cp -a root img; cd img
rm -rf usr/share/{doc,man,locale,info,lintian,bash-completion,bug,menu,pixmaps,applications,zoneinfo,gcc-8,python*,perl5,X11,gdb,common-licenses,apport,initramfs-tools} usr/lib/i386-linux-gnu/{gconv,audit,krb5,sasl2,gio} usr/include lib/systemd usr/lib/systemd lib/udev usr/lib/tmpfiles.d usr/lib/locale/C.UTF-8.bak var/lib/dpkg usr/share/file usr/lib/file
find . -name "*.a" -delete; cp ../curl-8.5.0/src/curl usr/bin/curl; rm -rf usr/share/calendar sbin/tc sbin/ldconfig* usr/lib/i386-linux-gnu/libsemanage* bin/journalctl; rm -f usr/share/misc/magic* usr/bin/file usr/bin/{chfn,chsh,gpasswd,faillog,lastlog,newgrp,chage,expiry} lib/i386-linux-gnu/lib{sepol,udev}*.so* lib/udev -r sbin/{fdisk,sfdisk,cfdisk,mkfs*,fsck*,mkswap} usr/sbin/{tc,rtacct} usr/bin/{localedef,iconv} 
find . -type f \( -perm -100 -o -name "*.so*" \) -exec sh -c 'file "$1" | grep -q ELF && strip --strip-unneeded "$1" 2>/dev/null' _ {} \; || true
[ -L usr/bin/awk ] || ln -s mawk usr/bin/awk; ln -sf /bin/nc.openbsd bin/nc; ln -sf busybox bin/vi; ln -sf /bin/busybox usr/bin/httpd; ln -sf /bin/busybox bin/ping; ln -sf bash bin/sh; ln -sf /bin/nano usr/bin/editor
rm -f sbin/ip; ln -s /bin/ip sbin/ip; rm -f etc/resolv.conf
mkdir -p proc sys dev tmp run root home/learner etc/sudoers.d srv var/log var/tmp; chmod 1777 tmp var/tmp
cat > etc/passwd <<X
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
cafe:x:998:998:Harbour Cafe app:/srv/cafe:/usr/sbin/nologin
learner:x:1000:1000:Learner:/home/learner:/bin/bash
maya:x:1001:1001:Maya:/home/maya:/bin/bash
X
cat > etc/group <<X
root:x:0:
daemon:x:1:
adm:x:4:learner
tty:x:5:
sudo:x:27:learner
www-data:x:33:
shadow:x:42:
nogroup:x:65534:
cafe:x:998:
learner:x:1000:
maya:x:1001:
X
printf 'root:*:20000:0:99999:7:::\nlearner:*:20000:0:99999:7:::\nmaya:*:20000:0:99999:7:::\ncafe:*:20000:0:99999:7:::\n' > etc/shadow; chmod 640 etc/shadow
echo 'root ALL=(ALL) ALL
%sudo ALL=(ALL) NOPASSWD: ALL' > etc/sudoers; chmod 440 etc/sudoers
mkdir -p etc/pam.d; for s in sudo su other passwd; do printf 'auth sufficient pam_permit.so\naccount sufficient pam_permit.so\nsession sufficient pam_permit.so\npassword sufficient pam_permit.so\n' > etc/pam.d/$s; done
rm -f etc/os-release usr/lib/os-release; echo harbour-1 > etc/hostname; printf '127.0.0.1 localhost\n127.0.1.1 harbour-1\n10.0.0.11 harbour-1\n' > etc/hosts
printf 'NAME="Harbour Linux"\nPRETTY_NAME="Harbour Linux (Ubuntu 18.04 tools)"\nID=ubuntu\nVERSION_ID="18.04"\n' > etc/os-release; cp etc/os-release usr/lib/os-release
cat > etc/bash.bashrc <<'X'
[ -z "$PS1" ] && return
shopt -s checkwinsize
PS1='\[\e[1;33m\]\u@\h\[\e[0m\]:\[\e[1;36m\]\w\[\e[0m\]\$ '
alias ls='ls --color=auto' grep='grep --color=auto' ll='ls -l'
export PAGER=less LESS=-FRX EDITOR=nano
X
echo 'export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin LANG=C.UTF-8 TERM=xterm-256color
[ -f /etc/bash.bashrc ] && . /etc/bash.bashrc' > etc/profile
cat > init <<'X'
#!/bin/busybox sh
B=/bin/busybox
$B mount -t proc proc /proc; $B mount -t devtmpfs dev /dev 2>/dev/null
$B mkdir -p /new; $B mount -t tmpfs -o size=96m,mode=755 root /new
for d in bin sbin lib usr etc root home srv var opt mnt media; do [ -e /$d ] && $B cp -a /$d /new/; done
$B mkdir -p /new/proc /new/sys /new/dev /new/tmp /new/run; $B chmod 1777 /new/tmp
$B cp /init2 /new/sbin/init; $B umount /proc
exec $B switch_root /new /sbin/init
X
cat > init2 <<'X'
#!/bin/bash
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
mount -t proc proc /proc; mount -t sysfs sys /sys; mount -t devtmpfs dev /dev; mkdir -p /dev/pts /dev/shm; mount -t devpts -o gid=5,mode=620 devpts /dev/pts; mount -t tmpfs -o mode=1777 shm /dev/shm; mount -t tmpfs -o mode=755 run /run
ln -sf /proc/self/fd /dev/fd; ln -sf /proc/self/fd/0 /dev/stdin; ln -sf /proc/self/fd/1 /dev/stdout; ln -sf /proc/self/fd/2 /dev/stderr
mount -t cgroup2 cgroup2 /sys/fs/cgroup; echo "+cpu +memory +pids" > /sys/fs/cgroup/cgroup.subtree_control
hostname harbour-1; ip link set lo up; ip addr add 10.0.0.11/24 dev lo
chown -R 1000:1000 /home/learner; chown root:shadow /etc/shadow; chmod 4755 /usr/bin/sudo /bin/su
echo 1 > /proc/sys/kernel/printk
dmesg -C; stty -F /dev/ttyS1 raw -echo
( while :; do setsid /usr/local/sbin/agent <>/dev/ttyS1 >&0 2>/dev/null; sleep 1; done ) &
while :; do setsid -c su -l learner </dev/ttyS0 >/dev/ttyS0 2>&1; sleep 1; done
X
mkdir -p usr/local/sbin; cat > usr/local/sbin/agent <<'X'
#!/bin/bash
# one line in: base64 of a script. One line out: @<exit code> <base64 of what it printed>
echo "@ready"
while read -r line; do
  f=$(mktemp /run/ag.XXXX); echo "$line" | base64 -d > $f
  out=$(cd /root; bash $f 2>&1 </dev/null | base64 -w0; exit ${PIPESTATUS[0]}); c=$?
  rm -f $f; echo "@$c $out"
done
X
chmod +x init init2 usr/local/sbin/agent
find . | cpio -o -H newc -R 0:0 2>/dev/null | gzip -9 > ../initrd.gz
