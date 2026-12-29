'use strict';
// Teclado en 3D. Si algo falla, la página sigue completa sin él.
try{
const T=THREE,cv=document.getElementById('cv'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,BG=0x12151b;
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const col=c=>new T.Color(c).convertSRGBToLinear(),S=new T.Scene();S.background=col(BG);S.fog=new T.Fog(col(BG),13,25);
// studio softboxes, used only as reflections
const E=new T.Scene();{E.background=new T.Color(.012,.014,.02);const sb=(w,h,x,y,z,k,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
sb(10,2,3,5,-10,7,0xe6ecff);sb(2,8,-10,4,1,2,0xc9d8ff);sb(4,4,9,9,4,.5);const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(E,.035).texture}
const key=new T.DirectionalLight(0xeaf0ff,1.15);key.position.set(11,9,-6);key.target.position.set(6,0,2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=4;key.shadow.normalBias=.02;Object.assign(key.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:1,far:32});S.add(key,key.target);
S.add(new T.HemisphereLight(0x9fb2d8,0x05060a,.22));
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();t.draw=()=>{f(x,w,h);t.needsUpdate=true};t.draw();return t};
const grain=cvs(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=205+Math.random()*50;d.data[i+3]=255}g.putImageData(d,0,0)});
// one sculpted keycap: rounded skirt, soft shoulder, dished top
const N=8,L=10,ring=(a,b,r)=>{const p=[],C=[[1,1],[-1,1],[-1,-1],[1,-1]];C.forEach(([sx,sz],q)=>{for(let i=0;i<N;i++){const t=(q+i/(N-1))*Math.PI/2;p.push([sx*(a-r)+Math.cos(t)*r,sz*(b-r)+Math.sin(t)*r])}const u=p[p.length-1],c=C[(q+1)%4],t=(q+1)*Math.PI/2,v=[c[0]*(a-r)+Math.cos(t)*r,c[1]*(b-r)+Math.sin(t)*r];for(let i=1;i<=L;i++)p.push([u[0]+(v[0]-u[0])*i/(L+1),u[1]+(v[1]-u[1])*i/(L+1)])});return p};
const memo={},cap=(w,space)=>memo[w+'|'+space]||(memo[w+'|'+space]=(()=>{const a=w/2-.035,b=.465,H=.56,ta=a-.115,tb=b-.12,V=[],U=[],I=[],n=(N+L)*4,rings=[];
const lift=(x,z)=>space?.05*(1-(z/tb)**2)-.05:-.062*(1-Math.min(1,(x/ta)**2));
[[0,0],[.35,.42],[.7,.84]].forEach(([y,k])=>rings.push([ring(a+(ta-a)*k,b+(tb-b)*k,.085+.05*k),y*H/.78,0]));
for(let i=1;i<=5;i++){const t=i/5*Math.PI/2,k=1-Math.cos(t);rings.push([ring(ta+.018-k*.055,tb+.018-k*.055,.135),H*.9+Math.sin(t)*H*.1,i/5])}
[.9,.8,.7,.6,.5,.4,.3,.2,.1,.001].forEach(k=>rings.push([ring((ta-.037)*k,(tb-.037)*k,.13*k),H,1]));
rings.forEach(([p,y,d])=>p.forEach(([x,z])=>{V.push(x,y+lift(x,z)*d,z);U.push(x/w+.5,.5-z)}));
for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,p=r*n+i,q=r*n+j;I.push(p,p+n,q,q,p+n,q+n)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g})());
const rows=[[['|',1],...[...'1234567890'].map(c=>[c,1]),["'",1],['¿',1],['Borrar',2]],[['Tab',1.5],...[...'QWERTYUIOP'].map(c=>[c,1]),['´',1],['+',1],['*',1.5]],[['Mayús',1.75],...[...'ASDFGHJKLÑ'].map(c=>[c,1]),['{',1],['Entrar',2.25]],[['Shift',2.25],...[...'ZXCVBNM,.-'].map(c=>[c,1]),['Shift',2.75]],[['Ctrl',1.25],['Fn',1.25],['Alt',1.25],[' ',6.25],['Alt',1.25],['Fn',1.25],['Menú',1.25],['Ctrl',1.25]]];
const K={},all=[],rnd=(a,b)=>a+Math.random()*(b-a),tilt=[-.13,-.07,0,.07,.07],up=[.13,.05,0,.02,.02],base=col('#1a1d23'),hot=col('#cf1f5f'),texs=[];
rows.forEach((row,z)=>{let x=0;row.forEach(([c,w])=>{const main=z===1&&'QWERTY'.includes(c),one=c.length===1;
const tx=cvs(Math.round(256*w),256,(g,W,H)=>{g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center';g.font=(one?(main?'600 104px':'500 84px'):'500 40px')+' "Hanken Grotesk",system-ui,sans-serif';g.fillText(c,W/2,H/2+4)});tx.encoding=T.sRGBEncoding;texs.push(tx);
const m=new T.MeshStandardMaterial({color:base.clone(),roughness:.5,metalness:0,envMapIntensity:.6,roughnessMap:grain,emissive:new T.Color(1,1,1),emissiveMap:tx,emissiveIntensity:main?1.25:.2});
const o=new T.Mesh(cap(w,c===' '),m);o.castShadow=o.receiveShadow=true;o.position.set(x+w/2,up[z],z);o.rotation.x=tilt[z];S.add(o);const k={o,m,y:up[z],e:main?1.25:.2,p:0,d:0,h:0,main,x:x+w/2,z,c,s:still?-9:main?1.25+(x-1.5)*.12:.1+Math.hypot(x-4,z-2)*.05+rnd(0,.35),i:[rnd(-3,5),rnd(5,10),rnd(-3,5),rnd(-4,4),rnd(-2,2),rnd(-3,3)],q:0,l:0};all.push(k);if(one&&!K[c])K[c]=k;x+=w})});
// aluminium case
{const a=8,b=3.05,r=.42,s=new T.Shape();s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
const h=new T.Path();const ia=7.56,ib=2.56,q=.12;h.moveTo(-ia+q,-ib);h.lineTo(-ia,-ib+q);h.lineTo(-ia,ib-q);h.lineTo(-ia+q,ib);h.lineTo(ia-q,ib);h.lineTo(ia,ib-q);h.lineTo(ia,-ib+q);h.lineTo(ia-q,-ib);h.closePath();s.holes.push(h);
const g=new T.ExtrudeGeometry(s,{depth:.62,bevelThickness:.05,bevelSize:.05,bevelSegments:4,curveSegments:16});g.rotateX(-Math.PI/2);const c=new T.Mesh(g,new T.MeshStandardMaterial({color:col('#23272f'),roughness:.42,metalness:.7,envMapIntensity:.6}));c.position.set(7.5,-.42,2);c.castShadow=c.receiveShadow=true;S.add(c);
const plate=new T.Mesh(new T.PlaneGeometry(15.2,5.2),new T.MeshStandardMaterial({color:col('#0a0c10'),roughness:.8}));plate.rotation.x=-Math.PI/2;plate.position.set(7.5,-.06,2);plate.receiveShadow=true;S.add(plate);
const desk=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:col('#12151b'),roughness:.85,envMapIntensity:.12}));desk.rotation.x=-Math.PI/2;desk.position.y=-.47;desk.receiveShadow=true;S.add(desk)}
// light that escapes around the lit key
const halo=new T.Mesh(new T.PlaneGeometry(2.9,2.9),new T.MeshBasicMaterial({map:cvs(256,256,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,20,w/2,h/2,w/2);q.addColorStop(0,'#ff4d8c');q.addColorStop(.4,'#7a1740');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,h)}),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));halo.rotation.x=-Math.PI/2;halo.position.y=-.03;S.add(halo);
const lamp=new T.PointLight(0xff3d7f,2.6,3.6,2);lamp.position.y=.75;S.add(lamp);
if(document.fonts)Promise.all([document.fonts.load('600 104px "Hanken Grotesk"'),document.fonts.load('500 84px "Hanken Grotesk"')]).then(()=>{texs.forEach(t=>t.draw());dirty=3}).catch(()=>{});
let dirty=3,t=0,W=0,H=0,mx=0,my=0,cx=0,cy=0,lx=K.Q.x,lz=1,wide=true;
hero.press=c=>{const k=K[c];if(k){k.h=1;k.t0=t}dirty=3};
const cam=new T.PerspectiveCamera(26,1,.1,80),at=new T.Vector3();
const size=()=>{W=cv.clientWidth;H=cv.clientHeight;wide=innerWidth>860;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,H,false);cam.aspect=W/H;if(wide)cam.setViewOffset(W,H,-W*.235,-H*.03,W,H);else cam.clearViewOffset();cam.updateProjectionMatrix();dirty=3};
const ro=new ResizeObserver(size);ro.observe(cv);size();
const ray=new T.Raycaster(),hit=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const h=ray.intersectObjects(all.map(k=>k.o))[0];return h&&all.find(k=>k.o===h.object)};
const HD=document.getElementById('inicio');
HD.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!still){const r=HD.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5}});
HD.addEventListener('click',e=>{if(e.target.closest('a,button,.bar'))return;const k=hit(e);if(!k)return;const i=k.main?TOP.findIndex(q=>q[0]===k.c):-1;if(i<0){k.h=1;k.t0=t;dirty=3}else hero.go(i,true)});
const clock=new T.Clock();let n=0,sway=0;
const frame=()=>{requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);const f=(s)=>still||hero.paused?1:1-Math.exp(-dt*s);if(!hero.seen){fly(dt,f);return}if(still&&dirty<=0)return;t+=dt;
const calm=hero.paused;if(calm)t=Math.max(t,3.2);else sway+=dt;cx+=((calm?0:mx)-cx)*f(3);cy+=((calm?0:my)-cy)*f(3);const on=K[TOP[hero.sel][0]];let mv=dirty>0;
all.forEach(k=>{const u=Math.min(1,Math.max(0,(t-k.s)/.85)),off=(1-u)**3;if(u<1)mv=true;else if(k.main&&!k.in){k.in=1;if(!still){k.h=1;k.t0=t}}
const g=k===on&&u===1?1:0;k.p+=(g-k.p)*f(6);if(k.h){const q=(t-k.t0)/.26;k.d=still||calm||q>=1?0:Math.sin(q*Math.PI);if(q>=1||still)k.h=0;mv=true}if(k.l!==k.l0){k.l0=k.l;mv=true}k.o.position.set(k.x+off*k.i[0],k.y+k.l-k.d*.17-k.p*.03+off*k.i[1],k.z+off*k.i[2]);k.o.rotation.set(tilt[k.z]+off*k.i[3],off*k.i[4],off*k.i[5]);const vis=k.q<.004;if(k.o.visible!==vis){k.o.visible=vis;mv=true}if(k.main){k.m.color.copy(base).lerp(hot,k.p);k.m.emissiveIntensity=k.e+k.p*1.6;k.m.envMapIntensity=.6-k.p*.38}});
const lit=still?1:Math.min(1,Math.max(0,(t-2.1)/.6));halo.material.opacity=lit*(1-.72*on.q);lamp.intensity=2.6*lit*(1-.8*on.q);lx+=(on.x-lx)*f(9);lz=on.z;halo.position.x=lamp.position.x=lx;halo.position.z=lz;lamp.position.z=lz;
const a=(wide?-.56:-.34)+cx*.12+(still?0:Math.sin(sway*.45)*.06),p=(wide?.6:.72)-cy*.07,d=(wide?Math.max(13.6,23/cam.aspect):Math.max(13,14/cam.aspect))*(still?1:1+.16*(1-Math.min(1,t/2.4))**3);at.set(wide?4.9:4.05,.2,wide?1.7:1.5);
cam.position.set(at.x+Math.sin(a)*Math.cos(p)*d,at.y+Math.sin(p)*d,at.z+Math.cos(a)*Math.cos(p)*d);cam.lookAt(at);
if(mv||!(n++%30))R.shadowMap.needsUpdate=true;R.render(S,cam);dirty--;fly(dt,f)};
let fly=()=>{};
// the six keys leave the keyboard and land beside what they stand for
if(!still)try{
const fc=document.getElementById('fly'),R2=new T.WebGLRenderer({canvas:fc,antialias:true,alpha:true}),S2=new T.Scene(),C2=new T.OrthographicCamera(0,1,0,-1,-3000,3000),slots=[...document.querySelectorAll('.pts .key')],sec=document.getElementById('reviso');
R2.outputEncoding=T.sRGBEncoding;R2.toneMapping=T.ACESFilmicToneMapping;R2.toneMappingExposure=1.05;R2.setClearColor(0,0);S2.environment=new T.PMREMGenerator(R2).fromScene(E,.035).texture;
const l=new T.DirectionalLight(0xeaf0ff,1.5),l2=new T.DirectionalLight(0xc9d6f5,1.3);l.position.set(5,8,9);l2.position.set(-6,-5,9);S2.add(l,l2,new T.HemisphereLight(0xc4d2ee,0x5a6272,.9));
const mix=(a,b,q)=>a+(b-a)*q,ease=q=>q<.5?4*q*q*q:1-(-2*q+2)**3/2,gone=matchMedia('(hover:hover)').matches;
const F=slots.map((el,i)=>{const k=K[TOP[i][0]],pic=new Image(),sv=el.querySelector('svg').cloneNode(true);sv.setAttribute('xmlns','http://www.w3.org/2000/svg');sv.setAttribute('width',192);sv.setAttribute('height',192);Object.entries({fill:'none',stroke:'#fff','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}).forEach(a=>sv.setAttribute(...a));sv.querySelectorAll('.k').forEach(e=>(e.setAttribute('fill','#fff'),e.setAttribute('stroke-width',1)));
const o={k,el,u:0,to:0,q:0,z:-1,hv:0,over:false,pulse:0};
const tx=cvs(512,512,(g,W,H)=>{const e=o.z<0?0:o.z/14;g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='600 '+mix(208,128,e)+'px "Hanken Grotesk",system-ui,sans-serif';g.fillText(k.c,mix(256,178,e),mix(264,176,e));if(e>.02&&pic.complete&&pic.naturalWidth){g.globalAlpha=e;g.drawImage(pic,226,222,176,176);g.globalAlpha=1}});tx.encoding=T.sRGBEncoding;tx.anisotropy=R2.capabilities.getMaxAnisotropy();
pic.onload=()=>{o.z=-1};pic.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(sv));
o.tx=tx;o.m=new T.MeshStandardMaterial({color:base.clone(),roughness:.5,envMapIntensity:.6,emissive:new T.Color(1,1,1),emissiveMap:tx,emissiveIntensity:1.25});
o.g=new T.Group();const mesh=new T.Mesh(cap(1,false),o.m);mesh.position.y=-.28;const under=new T.Mesh(new T.PlaneGeometry(.9,.9),new T.MeshStandardMaterial({color:col('#0c0e12')}));under.rotation.x=Math.PI/2;under.position.y=-.27;o.g.add(under);o.g.add(mesh);S2.add(o.g);if(gone){const li=el.parentElement;li.onpointerenter=()=>o.over=true;li.onpointerleave=()=>o.over=false}return o});
let FW=0,FH=0,busy=5;
const place=()=>{const r=sec.getBoundingClientRect(),w=document.documentElement.clientWidth,h=Math.round(r.bottom+scrollY);if(w!==FW||h!==FH){FW=w;FH=h;fc.style.height=h+'px';R2.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(7e6/(w*h))));R2.setSize(w,h,false);C2.right=w;C2.bottom=-h;C2.updateProjectionMatrix()}
F.forEach(o=>{const b=o.el.getBoundingClientRect();o.sx=b.left+b.width/2;o.sy=b.top+scrollY+b.height/2;o.sw=b.width/.95});busy=5};
const ro4=new ResizeObserver(place);ro4.observe(sec);ro4.observe(document.getElementById('inicio'));place();
const v=new T.Vector3(),d=new T.Vector3(),fwd=new T.Vector3(0,0,-1),q0=new T.Quaternion(),q1=new T.Quaternion(),qr=new T.Quaternion(),spin=new T.Quaternion(),ax=new T.Vector3(.12,1,.1).normalize(),end=new T.Quaternion().setFromEuler(new T.Euler(1.16,0,0)),inv=new T.Matrix4();
fly=(dt,f)=>{if(scrollY>FH)return;const vh=innerHeight,cr=cv.getBoundingClientRect(),top=cr.top+scrollY;let any=busy>0;cam.updateMatrixWorld();inv.copy(cam.matrixWorld).invert();cam.getWorldQuaternion(q1).invert();
F.forEach((o,i)=>{const k=o.k;v.set(k.x,k.y+k.l+.28,k.z);d.copy(v).applyMatrix4(inv);const depth=-d.z,unit=cr.height/(2*Math.tan(cam.fov*Math.PI/360)*depth);d.normalize();qr.setFromUnitVectors(d,fwd);v.project(cam);
const x0=cr.left+(v.x+1)/2*cr.width,y0=top+(1-v.y)/2*cr.height,a=Math.max(60,Math.min(o.sy-vh*.84,y0-vh*.15))+i*16,was=o.q;if(t>2.6){if(scrollY>a)o.to=1;else if(scrollY<a-40)o.to=0}
const up=t>2.6?Math.min(1,Math.max(0,(scrollY-a+260)/260))**2*.55:0;k.l+=(up-k.l)*f(8);if(Math.abs(up-k.l)<.001)k.l=up;o.u=Math.min(1,Math.max(0,o.u+(o.to?1:-1)*(hero.paused?1:dt/(.95+i%3*.13))));o.q=o.u;k.q=o.q;if(was<.97&&o.q>=.97)o.pulse=hero.paused?0:1;o.pulse*=Math.exp(-dt*2.2);if(o.pulse<.01||hero.paused)o.pulse=0;o.hv+=((o.over&&o.q>.97?1:0)-o.hv)*f(10);if(o.hv<.004&&!o.over)o.hv=0;
if(was!==o.q||o.pulse||o.hv)any=true;o.g.visible=o.q>=.004;if(!o.g.visible)return;
const e=ease(o.q),arc=Math.sin(o.q*Math.PI),ex=ease(Math.min(1,o.q*1.25)),z=Math.round(e*14);if(z!==o.z){o.z=z;o.tx.draw();any=true}
o.g.position.set(mix(x0,o.sx,ex)+arc*FW*.05*(i%2?1:-.4),-(mix(y0,o.sy,e)-arc*vh*.07)-o.hv*3,arc*500+i*20);o.g.scale.setScalar(mix(unit,o.sw,e)*(1+arc*.45)*(1-o.hv*.05));
q0.copy(qr).multiply(q1).multiply(spin.setFromEuler(new T.Euler(tilt[1],0,0)));q0.slerp(end,e);spin.setFromAxisAngle(ax,Math.PI*2*e);o.g.quaternion.copy(q0).multiply(spin);
const pk=Math.max(k.p*(1-e),o.pulse,o.hv);o.m.color.copy(base).lerp(hot,pk);o.m.emissiveIntensity=1.25+pk*1.2;o.m.envMapIntensity=.6-pk*.38});
if(any){R2.render(S2,C2);busy--}};
document.fonts&&document.fonts.ready.then(()=>{F.forEach(o=>o.z=-1);place()});
document.documentElement.classList.add('fly');
}catch(e){document.documentElement.classList.remove('fly');fly=()=>{};all.forEach(k=>k.q=0)}
frame();
}catch(e){document.documentElement.classList.add('nogl')}
