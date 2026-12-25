import re,subprocess,os,sys
P={}
for c in ['main','main-updates','universe','universe-updates']:
    for s in open(f'/tmp/linux/deb/bionic-{c}.txt',errors='replace').read().split('\n\n'):
        d=dict(re.findall(r'^([A-Za-z0-9-]+): (.*)$',s,re.M))
        if 'Package' in d: P[d['Package']]=d
want=sys.argv[1:]; seen=set(); skip={'debconf','perl-base','dpkg','install-info','init-system-helpers','lsb-base','perl','python3','python3-minimal','udev','adduser','ca-certificates','publicsuffix'}
while want:
    p=want.pop()
    if p in seen or p in skip or p not in P: continue
    seen.add(p)
    for k in ('Depends','Pre-Depends'):
        for x in P[p].get(k,'').split(','):
            x=x.split('|')[0].strip().split(' ')[0].split(':')[0]
            if x: want.append(x)
print(len(seen),sorted(seen))
os.makedirs('/tmp/linux/pk',exist_ok=True); os.makedirs('/tmp/linux/root',exist_ok=True)
for p in seen:
    f='/tmp/linux/pk/'+p+'.deb'
    if not os.path.exists(f): subprocess.run(['curl','-sf','-o',f,'http://archive.ubuntu.com/ubuntu/'+P[p]['Filename']],check=True)
    subprocess.run(['dpkg-deb','-x',f,'/tmp/linux/root'],check=True)
