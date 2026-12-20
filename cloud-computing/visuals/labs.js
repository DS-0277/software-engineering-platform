(function(){
'use strict';
const formulas={
 'a*b':(a,b)=>a*b, 'a/b':(a,b)=>a/b, 'a*b/10':(a,b)=>a*b/10,'a*b/100':(a,b)=>a*b/100,
 'a*(100-b)/100':(a,b)=>a*(100-b)/100,
 'Math.ceil(a/b)':(a,b)=>Math.ceil(a/b),'Math.floor(a/b)':(a,b)=>Math.floor(a/b),
 'a-b-Math.floor(a/2)-1':(a,b)=>a-b-Math.floor(a/2)-1,
 'Math.ceil(a*(100-b)/100/50)':(a,b)=>Math.ceil(a*(100-b)/100/50),
 'a*(a-1)/2*b':(a,b)=>a*(a-1)/2*b, 'a*b*1000/86400':(a,b)=>a*b*1000/86400, 'a*b/1000':(a,b)=>a*b/1000
};
const fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US');
const descriptions={
 fleet:'Compute fleet',network:'Traffic routes',orbit:'Orbital model',stack:'Storage layers',stream:'Event stream',globe:'Global delivery'
};
// Each lab config (visuals/catalog/chNN.js) carries its own guide (three step notes) and trial
// ([button label, a, b, note]): a reproducible comparison. Particles are representative samples.

window.mountCloud=function(host,s,store){
 const key='lab-'+s.id, options=s.id==='subnets'?[1,2,4,8,16,32,64,128,256]:null;
 let [a,b]=JSON.parse(store?.draft(key)||'null')||[s.a,s.b], phase=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const root=document.createElement('div');root.className='cc-lab';host.append(root);
 root.innerHTML='<div class="cc-sky"><div class="cc-tools"><strong>◉ &nbsp;'+descriptions[s.scene]+'</strong><div><button type="button" class="cc-play"></button> <button type="button" class="cc-reset">Reset</button></div></div><canvas role="img" aria-label="'+s.path.join(' to ')+'"></canvas><div class="cc-alert" hidden><b></b><span></span><button type="button" aria-label="Dismiss warning">×</button></div><div class="cc-flow">'+s.path.map(p=>'<button type="button">'+p+'</button>').join(' → ')+'</div></div><div class="cc-status"><div aria-live="polite"><div class="cc-value"></div><small>'+s.unit+'</small></div><div><svg viewBox="0 0 300 32" preserveAspectRatio="none" aria-hidden="true"><path d="M0 29H300" stroke="#ffffff35"/><path fill="none" stroke="#65eac9" stroke-width="2.3"/><circle r="4" fill="#ffcc82"/></svg><small>Output as '+s.y.toLowerCase()+' increases →</small></div></div><div class="cc-note"></div><div class="cc-fields">'+[s.x,s.y].map(x=>'<label><output></output>'+x+'<input aria-label="'+x+'" type="range"></label>').join('')+'</div><div class="cc-foot"><small>Drag to rotate · Select a stage</small><button type="button">Next stage →</button></div>';
 const trial=s.trial;
 const $=q=>root.querySelector(q), buttons=[...root.querySelectorAll('.cc-flow button')],fields=[...root.querySelectorAll('input')],calc=formulas[s.expr];
 const experiment=document.createElement('button');
 experiment.type='button';experiment.className='cc-trial';experiment.textContent='✦ '+trial[0];
 $('.cc-foot').insertBefore(experiment,$('.cc-foot button'));
 const nextButton=$('.cc-foot button:last-child');
 const baseline=document.createElement('small');$('.cc-status>div').append(baseline);
 // Red warning when a setting breaks the flow: s.warn is a list of [test(a,b,n), message] pairs.
 const alertBox=$('.cc-alert'),warn=s.warn||[];
 let issue=null,dismissed=null,okTimer=0;
 alertBox.querySelector('button').onclick=()=>{dismissed=issue&&issue[1];alertBox.hidden=true};
 function check(n){
  const found=warn.find(([test])=>test(a,b,n))||null,was=issue;issue=found;
  root.classList.toggle('cc-bad',!!found);
  clearTimeout(okTimer);
  if(found){
   const text=typeof found[1]==='function'?found[1](a,b,n):found[1];
   alertBox.className='cc-alert';alertBox.setAttribute('role','alert');
   alertBox.querySelector('b').textContent='⚠ Flow broken:';
   alertBox.querySelector('span').textContent=text;
   alertBox.hidden=dismissed===found[1];
  }else{
   dismissed=null;
   if(was){
    alertBox.className='cc-alert cc-ok';alertBox.setAttribute('role','status');
    alertBox.querySelector('b').textContent='✓ Flow healthy again';alertBox.querySelector('span').textContent='';
    alertBox.hidden=false;okTimer=setTimeout(()=>{alertBox.hidden=true},2600);
   }else alertBox.hidden=true;
  }
  return !!found
 }
 let view;
 try{view=renderScene($('canvas'),s)}catch(err){$('canvas').hidden=true;$('.cc-foot small').textContent='3D unavailable · Use the controls below';console.warn(err)}
 function refresh(){
  const n=calc(a,b), min=s.y.includes('%')||s.id==='quorum'?0:1,max=s.id==='quorum'?a:s.maxB;
  fields.forEach((input,i)=>{
   input.min=i?(options?0:min):1; input.max=i?(options?8:max):s.maxA;
   input.value=i?(options?options.indexOf(b):b):a;
   input.previousElementSibling.textContent=fmt(i?b:a);
  });
  $('.cc-play').textContent=paused?'▶ Play':'Ⅱ Pause';
  $('.cc-value').textContent=fmt(n);
  const delta=n-calc(s.a,s.b);
  baseline.textContent=delta===0?'Initial output '+fmt(calc(s.a,s.b)):(delta>0?'+':'')+fmt(delta)+' vs. initial';
  baseline.style.color=delta===0?'#b2d5e8':'#ffcc82';
  const chart=options||Array.from({length:Math.min(81,max-min+1)},(_,i)=>Math.round(min+i*(max-min)/Math.min(80,max-min)));
  const values=chart.map(v=>calc(a,v)),lo=Math.min(0,...values),hi=Math.max(.001,...values);
  const px=i=>5+i*290,py=v=>27-22*(v-lo)/(hi-lo);
  $('svg path+path').setAttribute('d',values.map((v,i)=>(i?'L':'M')+px(i/(values.length-1))+','+py(v)).join(' '));
  $('circle').setAttribute('cx',px(options?options.indexOf(b)/8:(b-min)/(max-min)));$('circle').setAttribute('cy',py(n));
  buttons.forEach((bt,i)=>bt.setAttribute('aria-pressed',i===phase));
  let note=s.guide[phase];
  if(s.id==='meter'&&phase===2)note+=' Accrued usage stays on the bill.';
  if(s.id==='scaling'&&n>30)note+=' The model shows up to 30 workers.';
  if(s.id==='packing'&&n>12)note+=' The display shows the first 12.';
  if(s.id==='quorum')note+=' '+(a-b)+' reachable, '+(Math.floor(a/2)+1)+' required. '+(n<0?'Commit blocked.':'Majority available.');
  if(s.id==='packing')note+=' '+(a-n*b)+' GiB left.';
  if(s.id==='launch'||s.id==='edge')note+=' '+fmt(a*(100-b)/100)+' misses/s.';
  if(s.id==='zones')note+=' '+fmt((a-1)*b)+' workers after one more outage.';
  if(s.id==='regions')note+=' Each exchange takes '+b+' ms.';
  if(s.id==='rollout')note+=' '+fmt(a-n)+' stable requests/s.';
  $('.cc-note').textContent=(a===trial[1]&&b===trial[2]&&phase===(s.id==='meter'?1:2))?trial[3]:note;
  const bad=check(n);
  view?.set({a,b,n,phase,paused,bad});
  if(store)store.setDraft(key,JSON.stringify([a,b]));
 }
 fields.forEach((f,i)=>f.oninput=()=>{if(i)b=options?options[+f.value]:+f.value;else a=+f.value;if(s.id==='quorum')b=Math.min(a,b);refresh()});
 buttons.forEach((btn,i)=>btn.onclick=()=>{phase=i;refresh()});
 experiment.onclick=()=>{a=trial[1];b=trial[2];phase=s.id==='meter'?1:2;refresh()};
 nextButton.onclick=()=>{phase=(phase+1)%3;refresh()};
 $('.cc-play').onclick=()=>{paused=!paused;refresh()};
 $('.cc-reset').onclick=()=>{a=s.a;b=s.b;phase=0;view?.reset();refresh()};
 refresh();
};
window.cloudStudio=function(page,store){
 const body=document.createElement('div');body.className='cc-studio';page.append(body);
 body.innerHTML='<h1>Cloud Lab</h1><select aria-label="Choose a cloud simulation">'+cloudLabs.map((s,i)=>'<option value="'+i+'">'+(i+1)+' · '+s.title+'</option>').join('')+'</select><p></p><div></div><p><a></a></p>';
 const pick=body.querySelector('select');pick.value=store.draft('lab')||'0';
 pick.onchange=()=>{const s=cloudLabs[+pick.value];store.setDraft('lab',pick.value);body.querySelector('p').textContent=s.tryIt;const link=body.querySelector('a');link.href='#/lesson/'+s.id+'/learn';link.textContent='Open lesson →';const host=body.querySelector('div');host.replaceChildren();mountCloud(host,s,store)};
 pick.onchange();
};

// One renderer per visible lab. Geometry is reused while sliders move.
function renderScene(canvas,s){
 const T=window.THREE,R=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),world=new T.Scene(),cam=new T.OrthographicCamera(-6,6,3,-3,.1,100);
 R.outputEncoding=T.sRGBEncoding;R.setPixelRatio(Math.min(devicePixelRatio,1.8));
 const V=(x,y,z)=>new T.Vector3(x,y,z), group=new T.Group();world.add(group);
 cam.position.set(0,3.6,12);cam.lookAt(0,0,0);
 world.add(new T.HemisphereLight(0xd8faff,0x6861aa,.88));
 const sun=new T.DirectionalLight(0xfff1ce,1.02);sun.position.set(-3,6,5);world.add(sun);
 const rim=new T.DirectionalLight(0x3ca4ff,1.1);rim.position.set(2,2,-4);world.add(rim);
 const mint=0x5ffbd1,ice=0x83cfff,gold=0xffbc63,coral=0xff7066,deep=0x126583,lilac=0xb7a2ff;
 const materials=new Map();
 function mat(color,lit=true){
   const k=color+'-'+lit;
   if(!materials.has(k))materials.set(k,lit?new T.MeshStandardMaterial({color,metalness:.24,roughness:.32}):new T.MeshBasicMaterial({color}));
   return materials.get(k)
 }
 function mesh(geo,color,p,parent=group,lit=true){
   const obj=new T.Mesh(geo,mat(color,lit));obj.position.copy(p);parent.add(obj);return obj
 }
 const sphere=new T.SphereGeometry(1,24,16),dot=new T.SphereGeometry(1,10,8);
 function ball(p,r,c,parent,lit=true){const m=mesh(r<.19?dot:sphere,c,p,parent,lit);m.scale.setScalar(r);return m}
 function ring(p,r,c,w=.018){const o=mesh(new T.TorusGeometry(r,w,7,72),c,p,group,false);o.rotation.x=Math.PI/2;return o}
 function disk(p,r,h,c){return mesh(new T.CylinderGeometry(r,r*.94,h,48),c,p)}
 const routes=[],units=[],hubs=[],spinners=[];
 function arc(start,end,h,color=mint,count=5){
   const mid=start.clone().lerp(end,.5);mid.y+=h;
   const line=new T.QuadraticBezierCurve3(start.clone(),mid,end.clone());
   const tube=mesh(new T.TubeGeometry(line,48,.018,6,false),color,V(0,0,0),group,false);
   const beads=Array.from({length:count},(_,i)=>{const c=i%2?0xffffff:gold,o=ball(start,i===0?.105:.067,c,group,false);o.userData.c=c;return o});
   routes.push({line,beads,tube,color});return line
 }
 function cloud(x,y,z,r){
   const obj=new T.Group();group.add(obj);obj.position.set(x,y,z);
   [[-.65,0,.06,.46],[-.18,.22,.02,.65],[.4,.12,0,.5],[.77,-.03,0,.34],[0,-.1,.04,.52]].forEach(([u,v,w,t])=>ball(V(u*r,v*r,w*r),r*t,0xbbe6f9,obj).scale.y*=.84);
   return obj
 }
 const stars=new T.BufferGeometry(),coords=[];
 for(let i=0;i<550;i++)coords.push(Math.random()*24-12,Math.random()*14-9,-6-Math.random()*4);
 stars.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 world.add(new T.Points(stars,new T.PointsMaterial({size:1.2,color:0xb3f1ff,opacity:.35,transparent:true})));
 const markers=[],model=s.scene;
 // Name tags (s.tags: s = source, m = middle or repeated item, d = destination, f = what the moving dots are)
 const names=s.tags||{},tags=[],layer=document.createElement('div');layer.className='cc-tags';layer.setAttribute('aria-hidden','true');canvas.after(layer);
 function tag(obj,text,kind){
   if(!text||!obj)return;
   const el=document.createElement('span');el.className='cc-tag'+(kind?' cc-tag-'+kind:'');el.textContent=text;el.hidden=true;layer.append(el);tags.push({obj,el})
 }
 function anchor(p,parent=group){const o=new T.Object3D();o.position.copy(p);parent.add(o);return o}
 const itemName=i=>Array.isArray(names.m)?names.m[i]:names.m+' '+(i+1);
 if(names.f){const legend=document.createElement('span');legend.className='cc-legend';legend.innerHTML='<i></i>Moving dots: '+names.f;layer.append(legend)}
 function stage(p){markers.push(ring(p,.46,gold,.035))}
 if(model==='globe'){
   ball(V(0,0,0),2.1,0x093453);
   const grid=new T.LineSegments(new T.WireframeGeometry(new T.SphereGeometry(2.108,28,16)),new T.LineBasicMaterial({color:ice,opacity:.14,transparent:true}));group.add(grid);
   const gps=(lon,lat,r)=>V(Math.sin(lon)*Math.cos(lat)*r,Math.sin(lat)*r,Math.cos(lon)*Math.cos(lat)*r);
   const land=[];
   // Approximate continental silhouettes, stippled on the sphere.
   const patches=[[-1.5,.78,.68,.43],[-1.19,.36,.24,.31],[-.94,-.21,.32,.51],[-.99,-.65,.14,.35],[.22,.15,.49,.41],[.34,-.31,.22,.37],[.32,.84,.47,.27],[1.43,.82,1.02,.46],[1.37,.42,.58,.25],[1.35,.19,.11,.2],[2.34,-.43,.39,.23],[-.64,1.18,.32,.2]];
   for(let u=-3.14;u<3.14;u+=.047)for(let v=-1.35;v<1.36;v+=.047){
     if(patches.some(([x,y,w,h])=>((u-x)/w)**2+((v-y)/h)**2<1+.12*Math.sin(u*39+v*27)))land.push(...gps(u,v,2.122).toArray())
   }
   const earth=new T.BufferGeometry();earth.setAttribute('position',new T.Float32BufferAttribute(land,3));group.add(new T.Points(earth,new T.PointsMaterial({color:mint,size:2.35})));
   const nodes=[gps(-1.08,.49,2.15),gps(-.03,.92,2.16),gps(1.05,.25,2.15)];
   nodes.forEach((p,i)=>{ball(p,.115,[mint,gold,lilac][i],group,false);stage(p);markers[i].lookAt(p.clone().multiplyScalar(2));tag(anchor(p),[names.s,names.m,names.d][i])});
   arc(nodes[0],nodes[1],2.5,mint);arc(nodes[1],nodes[2],2.4,lilac,10);
   if(s.id==='regions')arc(nodes[2],nodes[0],5.6,ice);
   spinners.push(ring(V(0,0,0),2.72,ice,.012));spinners[0].rotation.x=1.15;
   cloud(-3.3,-.7,-1,.59);cloud(3.1,.52,-1,.54)
 }else if(model==='fleet'){
   const center=V(0,1.72,-.36);cloud(0,1.67,-.55,.93);tag(anchor(V(0,2.45,-.55)),names.s);
   for(let i=0;i<6;i++){
     const p=V((i%3-1)*2.85,i<3?-.71:-1.4,i<3?-.94:1.32);
     const g=new T.Group();group.add(g);hubs.push(g);
     const start=group.children.length;
     disk(p,1.07,.23,deep);ring(p.clone().add(V(0,.13,0)),1,[mint,ice,lilac][i%3],.037);
     const beacon=mesh(new T.OctahedronGeometry(.25),[gold,ice,lilac][i%3],p.clone().add(V(0,.89,0)),group,false);
     for(let j=0;j<10;j++){
       const a=j*.6283,pt=p.clone().add(V(Math.sin(a)*.74,.39,Math.cos(a)*.74));
       const pod=mesh(new T.CapsuleGeometry(.13,.32,5,10),mint,pt);
       units.push(pod)
     }
     const children=group.children.slice(start);children.forEach(o=>g.add(o));
     tag(anchor(p.clone().add(V(0,1.3,0)),g),itemName(i),'item');
     arc(center,p.clone().add(V(0,.53,0)),.45,[mint,ice,lilac][i%3]);
   }
   stage(center);stage(V(0,.52,0));stage(V(0,-1.32,1.32));
 }else if(model==='stack'){
   for(let j=0;j<12;j++){
     const p=V(0,-1.66+j*.29,0);
     const plate=disk(p,1.43,.225,deep);const edge=ring(p.clone().add(V(0,.115,0)),1.42,mint,.026);
     units.push({plate,edge})
   }
   const p=V(-3.48,.37,0),q=V(3.48,.37,0);
   cloud(-3.48,.37,0,.67);ball(q,.44,gold);spinners.push(ring(q,.8,ice));
   tag(anchor(V(-3.48,1.05,0)),names.s);tag(anchor(V(0,2.3,0)),names.m);tag(anchor(V(3.48,1.3,0)),names.d);
   arc(p,V(0,1.84,0),1.8);arc(V(0,-1.68,0),q,1.6,gold);
   stage(p);stage(V(0,1.87,0));stage(q)
 }else if(model==='network'){
   const src=V(-3.45,.45,0),dst=V(3.45,.45,0);
   [src,dst].forEach((p,i)=>{ball(p,.48,i?gold:mint);spinners.push(ring(p,.74,i?gold:mint,.028))});
   for(let j=0;j<9;j++){
     const p=V(0,0,0);
     const node=mesh(new T.IcosahedronGeometry(.34,1),mint,p);units.push(node);tag(node,itemName(j),'item');
     arc(src,p,.44,ice,s.id==='rollout'?12:3);arc(p,dst,.44,mint,s.id==='rollout'?12:3)
   }
   stage(src);stage(V(0,0,0));stage(dst);
   tag(anchor(V(-3.45,1.25,0)),names.s);tag(anchor(V(3.45,1.25,0)),names.d);
 }else if(model==='stream'){
   const p=V(-3.6,0,0),q=V(3.6,0,0);
   cloud(-3.6,0,0,.61);ball(q,.5,gold);
   tag(anchor(V(-3.6,.85,0)),names.s);tag(anchor(V(-.6,1.25,0)),names.m);tag(anchor(V(3.6,.85,0)),names.d);
   for(let i=0;i<4;i++){const r=ring(V(-1.75+i*1.15,0,0),.96, i%2?lilac:ice,.045);r.rotation.y=1.18;r.rotation.x=0}
   arc(p,q,0,mint,24);const pts=[];
   for(let i=0;i<=80;i++){const t=i/80;pts.push(V(t*7.2-3.6,Math.sin(t*19)*.68*Math.sin(t*Math.PI),Math.cos(t*19)*.68))}
   const spiral=new T.CatmullRomCurve3(pts);routes[0].line=spiral;routes[0].tube.geometry.dispose();routes[0].tube.geometry=new T.TubeGeometry(spiral,120,.02,6,false);
   stage(p);stage(V(0,0,0));stage(q)
 }else{
   ball(V(0,0,0),.87,deep);cloud(0,.06,.69,.54);tag(anchor(V(0,.95,.69)),names.s);
   for(let i=0;i<3;i++){
     const r=ring(V(0,0,0),2.02+i*.39,[mint,ice,lilac][i],.025);r.rotation.set(1.17,.14,(i-1)*.84);r.rotateX((i-1)*.54);spinners.push(r);
     for(let j=0;j<8;j++){const p=j*Math.PI/4,rad=2.02+i*.39;units.push(ball(V(rad*Math.cos(p),rad*Math.sin(p),0),.126,[mint,ice,gold][i],r))}
     const t=i*2.1+.4,rad2=2.02+i*.39;tag(anchor(V(rad2*Math.cos(t),rad2*Math.sin(t),0),r),[s.x,s.y,s.unit][i],'ring');
     stage(V(0,0,0));markers[i].visible=false
   }
 }
 let state,angle=0,drag=null,time=0,previous=0,dirty=true,visible=true;
 function resize(){
   const w=canvas.clientWidth||600,h=canvas.clientHeight||320,hw=Math.max(4.85,3.14*w/h);
   R.setSize(w,h,false);cam.left=-hw;cam.right=hw;cam.top=hw*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();dirty=true
 }
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
 const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;dirty=true});io.observe(canvas);
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.009;drag=e.clientX;dirty=true}};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 function set(next){
   state=next;dirty=true;
   const {a,b,n,phase}=state;
   markers.forEach((r,i)=>r.visible=i===phase&&model!=='orbit');
   if(model==='fleet'){
     const size=s.id==='zones'?n:s.id==='spend'?Math.ceil(a/100):s.id==='meter'?a:n;
     const count=s.id==='zones'?a:Math.min(3,size);
     const releasing=s.id==='meter'&&phase===2;

     hubs.forEach((g,i)=>{
       g.visible=i<count;
       const route=routes[i];route.enabled=g.visible;
       const offset=count===1?2.85:count===2?1.425:0;
       if(g.position.x!==offset){
         const dx=offset-g.position.x;
         g.position.x=offset;
         route.line.v2.x+=dx;route.line.v1.x+=dx/2;
         route.line.updateArcLengths();route.tube.geometry.dispose();
         route.tube.geometry=new T.TubeGeometry(route.line,48,.018,6,false);
       }
     });
     markers[2].position.copy(routes[0].line.v2);
     markers[1].position.copy(routes[Math.min(count-1,1)].line.getPoint(.58));
     units.forEach((u,j)=>{const i=Math.floor(j/10),active=!releasing&&(j%10)*count+i<size;u.material=mat(active?mint:0x184562);u.scale.y=active?1:.31})
   }
   if(model==='network'){
     const count=s.nodes==='a'?Math.min(9,a):s.nodes==='b'?Math.min(9,b):s.id==='quorum'||s.id==='subnets'?a:s.id==='reads'?b:s.id==='rollout'?2:3;
     units.forEach((u,i)=>{
       const on=i<count,valid=s.id!=='quorum'||i<a-b;
       u.visible=on;
       const t=(i-(count-1)/2)*Math.min(2.2,4.3/Math.max(1,count-1));
       u.position.set(.38*Math.sin(i*3.5),t,0);u.scale.setScalar(count>6?.6:1);
       u.material=mat(!valid?coral:i===1?gold:mint);
       for(const j of [2*i,2*i+1]){
         const route=routes[j];route.enabled=on;
         route.blocked=!valid||(s.id==='quorum'&&n<0&&j%2===1);
         if(!on)continue;
         const end=j%2?'v0':'v2';
         if(!route.line[end].equals(u.position)){
           route.line[end].copy(u.position);route.line.v1.lerpVectors(route.line.v0,route.line.v2,.5);route.line.v1.y+=t*.36;
           route.line.updateArcLengths();route.tube.geometry.dispose();route.tube.geometry=new T.TubeGeometry(route.line,36,.018,6,false)
         }
       }
     })
   }
   if(model==='stack')units.forEach(({plate,edge},i)=>{
     const active=i<Math.min(12,s.id==='packing'?n:b);
     edge.material=mat(active?mint:deep,false);plate.material=mat(active?0x218eac:0x103049);
     plate.scale.x=plate.scale.z=edge.scale.x=edge.scale.y=.67+.42*a/s.maxA
   });
   if(model==='orbit')units.forEach((u,i)=>{u.visible=i%8<1+Math.round(7*(i<8?a/s.maxA:i<16?b/s.maxB:n/Math.max(1e-9,formulas[s.expr](s.maxA,s.maxB))))});
   layer.classList.toggle('cc-tags-bad',!!state.bad);
   markers.forEach(r=>r.material=mat(state.bad?coral:gold,false));
   routes.forEach((route,i)=>{
     route.tube.visible=route.enabled!==false;
     route.tube.material=mat(route.blocked||state.bad?coral:route.color,false);
     route.beads.forEach(o=>o.material=mat(state.bad?coral:o.userData.c,false));
     let share=s.id==='meter'&&phase===2?0:1;
     if(s.id==='regions')share=state.a/s.maxA;
     if(s.id==='rollout')share=(i<2?100-b:b)/100;
     if((s.id==='edge'||s.id==='launch')&&i===1)share=1-b/100;
     if(s.id==='traces')share=b/100;
     if(model==='stream'&&s.id!=='traces')share=a/s.maxA;
     route.beads.forEach((o,k)=>o.visible=route.tube.visible&&!route.blocked&&k<Math.ceil(share*route.beads.length));
   });
   placeTags()
 }
 function frame(now){
   if(!canvas.isConnected){
     resizeObserver.disconnect();io.disconnect();world.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});materials.forEach(m=>m.dispose());R.dispose();R.forceContextLoss();return
   }
   requestAnimationFrame(frame);
   if(!state||!visible||(!dirty&&(state.paused||now-previous<32)))return;
   if(!state.paused)time+=Math.min(.06,(now-previous)*.001);
   previous=now;dirty=false;
   group.rotation.y=angle+.12*Math.sin(time*.38);
   const speed=s.id==='regions'?.12+.55*(1-state.b/s.maxB):.16+.38*(model==='stream'?state.b/s.maxB:state.a/s.maxA);
   routes.forEach((r,i)=>r.beads.forEach((o,j)=>{
     if(o.visible)o.position.copy(r.line.getPoint((time*speed+j/r.beads.length+i*.13+.24)%1))
   }));
   hubs.forEach((hub,i)=>{hub.children[2].rotation.y=time;hub.children[2].position.y=(i<3?.18:-.51)+.1*Math.sin(2*time+i)});
   markers.forEach(r=>r.scale.setScalar(1.23+.18*Math.sin(time*3)));
   spinners.forEach((r,i)=>{
     if(model==='orbit'){r.rotation.z=(i-1)*.84+time*(i+1)*.12;r.material=mat(i===state.phase?gold:ice,false)}
     else r.rotation.y=time*.52+i
   });
   R.render(world,cam);
   placeTags()
 }
 const at=new T.Vector3();
 function shown(o){for(;o;o=o.parent)if(!o.visible)return false;return true}
 function placeTags(){
   const w=canvas.clientWidth,h=canvas.clientHeight,x0=canvas.offsetLeft,y0=canvas.offsetTop;
   group.updateMatrixWorld();
   tags.forEach(({obj,el})=>{
     obj.getWorldPosition(at).project(cam);
     const on=shown(obj)&&at.z<1&&Math.abs(at.x)<1.02&&Math.abs(at.y)<1.05;
     el.hidden=!on;
     if(on)el.style.transform='translate('+(x0+(at.x+1)/2*w).toFixed(1)+'px,'+(y0+(1-at.y)/2*h).toFixed(1)+'px) translate(-50%,-135%)'
   });
   const legend=layer.querySelector('.cc-legend');
   if(legend)legend.style.top=(y0+6)+'px'
 }
 requestAnimationFrame(frame);
 return {set,reset(){angle=0;time=0;dirty=true}}
}
})();
