function finishCloth(s){
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float gold=smoothstep(.022,.11,c0.r-c0.b)*smoothstep(.14,.36,c0.r);
 float swatch=dot(c0,vec3(.26,.6,.14));
 roughnessFactor=clamp(.46+.21*blue+.17*min(.8,swatch)-.28*gold,.23,.85);
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float border=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
 totalEmissiveRadiance+=vec3(.05,.104,.152)*border*(.32+blue);
 `)
}
const collar=group(ren),fur=new T.MeshStandardMaterial({color:0x748796,roughness:.96,flatShading:true});
const fleece=new T.InstancedMesh(pebble,fur,38);collar.add(fleece);
for(let i=0;i<38;i++){
 let a=i*TAU/38,b=.81+.24*sin(i*21.12);
 dummy.position.set(.201*sin(a),.012*cos(a*5)+.042*cos(a),.173*cos(a)-.028);
 dummy.scale.set(.061*b,.065*b,.078*b);dummy.rotation.set(.19,a,.3*i);dummy.updateMatrix();
 fleece.setMatrixAt(i,dummy.matrix);fleece.setColorAt(i,new C(i%3?0x8da7bd:0xb9c7d4))
}
function adjustCollar(dt){
 if(!collar.parent)ren.add(collar);
 collar.visible=prefs.scarf;
 let neck=bones.Neck||bones.Spine2;collar.position.copy(ren.worldToLocal(worldPos(neck)));collar.position.y-=.066;collar.scale.set(.98,.74,.99);
 collar.rotation.z=sin(time.value*2.3)*.025
}
// Painted ceremonial masks let the three voices appear as memories on the road.
const portraits={},orbGeo=new T.SphereGeometry(1,24,16);
function portrait(code){
 let mei=code==='M',aya=code==='A',ume=code==='U';
 let hue=mei?'#9b1633':aya?'#4996a8':'#422c77',edge=mei?0xf3bd75:aya?0xc6f5ff:0xebc0ff;
 let root=group(scene),body=group(root),head=group(body,0,1.708,.02),arms=[],hairpins=[];
 root.scale.setScalar(mei?.98:aya?1.07:1.03);
 const goldThread=metal(edge,.29),black=metal(aya?0x64727c:0x231626,.48),undyed=lit(0xe4cba3),lac=lit(0x291c27);
 let textile=new T.MeshStandardMaterial({map:weave(hue,'#ffde99'),roughness:.68,emissive:new C(hue).multiplyScalar(.11)});
 let lining=new T.MeshStandardMaterial({color:aya?0xe4ddeb:mei?0x432339:0x21304a,roughness:.74});
 function egg(p,m,x,y,z,w,h,d){let o=mesh(p,orbGeo,m,x,y,z,false);o.scale.set(w,h,d);return o}
 function shape(p,m,profile,squash=.78){
 let g=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),48);
 let a=g.attributes.position;
 for(let i=0;i<a.count;i++){
 let ripple=1+(.023+.024*(1-clamp(a.getY(i))))*sin(atan2(a.getX(i),a.getZ(i))*22);
 a.setX(i,a.getX(i)*ripple);a.setZ(i,a.getZ(i)*ripple*squash)
 }
 g.computeVertexNormals();return mesh(p,g,m,0,0,0,false)
 }
 function band(p,m,a,b,w){
 let A=new V(...a),B=new V(...b),d=B.clone().sub(A),mid=A.lerp(B,.5);
 let o=mesh(p,stick,m,...mid.toArray(),false);o.scale.set(w,d.length(),w);
 o.quaternion.setFromUnitVectors(upV,d.normalize());return o
 }
 shape(root,textile,[[.44,.02],[.425,.095],[.35,.3],[.248,.88],[.206,1.08]]);
 shape(root,goldThread,[[.446,.042],[.44,.069]]);
 shape(body,lining,[[.197,.86],[.189,1.07],[.251,1.344],[.28,1.402],[.129,1.47],[.103,1.5]]);
 shape(body,textile,[[.225,.857],[.228,1.06],[.257,1.318],[.285,1.408],[.124,1.492]]);
 shape(body,lining,[[.245,.91],[.238,1.073]]);
 for(let h of [.93,.97,1.05])shape(body,goldThread,[[.248,h],[.247,h+.012]]);
 egg(body,black,0,1.461,0,.102,.186,.088);
 for(let t of [-1,1]){
 let arm=group(body,t*.222,1.404,0);arms.push(arm);
 shape(arm,textile,[[.166,-.64],[.174,-.52],[.142,-.24],[.106,-.064],[.097,.018],[0,.081]],1.16);
 shape(arm,goldThread,[[.176,-.625],[.176,-.593]],1.16);
 egg(arm,lac,0,-.652,0,.055,.105,.066);
 band(body,lining,[t*.116,1.498,.061],[-t*.113,1.066,.17],.047);
 band(body,goldThread,[t*.105,1.49,.105],[-t*.105,1.075,.213],.011);
 egg(head,black,t*.133,-.056,-.04,.054,.247,.108).rotation.z=t*.12;
 let pin=group(head,.171*t,.048,.007);hairpins.push(pin);
 band(pin,goldThread,[0,0,0],[.12*t,.061,.06],.009);
 for(let k=0;k<5;k++)egg(pin,k===2?goldThread:textile,.065*t+.026*sin(k*TAU/5),.031+.026*cos(k*TAU/5),.051,.019,.021,.014);
 band(pin,goldThread,[.063*t,.023,.05],[.063*t,-.176,.045],.004);
 egg(pin,goldThread,.063*t,-.203,.045,.013,.041,.014)
 }
 if(ume){
 band(body,undyed,[-.29,.91,.23],[.22,1.21,.23],.046);band(body,goldThread,[-.32,.892,.23],[-.27,.92,.23],.056);
 shape(head,black,[[.16,.16],[.13,.38],[.1,.43],[0,.44]]);
 shape(head,goldThread,[[.158,.198],[.157,.224]]);
 }else egg(head,black,0,.161,-.112,.121,.132,.107);
 egg(head,black,0,.048,-.053,.17,.198,.171);
 egg(head,black,0,-.251,-.146,.153,.392,.084);
 let mask=paint(512,(c,n)=>{
 c.fillStyle=aya?'#e6ecdf':'#ffe7c3';c.fillRect(0,0,n,n);
 for(let i of [-1,1]){
 c.save();c.translate(256,256);c.scale(i,1);
 c.fillStyle=aya?'#0b6771':ume?'#613058':'#8c2031';c.beginPath();c.moveTo(14,-39);c.quadraticCurveTo(59,-101,77,-139);c.lineTo(65,-82);c.fill();
 c.fillStyle='#241827';c.beginPath();c.moveTo(8,1);c.quadraticCurveTo(39,-29,72,-36);c.quadraticCurveTo(33,18,8,1);c.fill();
 c.fillStyle=aya?'#117f87':ume?'#603959':'#bc3141';
 if(aya){for(let j=0;j<4;j++){c.beginPath();c.arc(24+j*10,22-j*4,j+2,0,TAU);c.fill()}}
 else if(ume){c.fillRect(37,19,6,45);c.fillRect(49,16,5,28)}
 else {c.beginPath();c.moveTo(27,18);c.lineTo(65,4);c.lineTo(53,55);c.lineTo(44,20);c.fill()}
 c.fillStyle='#b58c43';c.beginPath();c.arc(0,-87,8,0,TAU);c.fill();c.restore()
 }
 c.fillStyle='#af2135';c.beginPath();c.ellipse(256,346,18,6,0,0,TAU);c.fill()
 });
 if(aya)for(let i=-3;i<=3;i++){
 let a=i*.41;let shard=mesh(head,prism,ice,.185*sin(a),.064+.173*cos(a),-.018,false);
 shard.scale.set(.021,.126-.013*abs(i),.019);shard.rotation.z=-a
 }
 let face=egg(head,new T.MeshStandardMaterial({map:mask,roughness:.48,emissive:0x281c11}),0,-.013,.069,.144,.184,.127);
 face.rotation.y=-PI2;
 let disc=mesh(root,newPlane,flat(edge,{map:runeTex,transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),0,1.43,-.43,false);
 disc.scale.setScalar(1.72);let haloGlow=mesh(root,newPlane,flat(edge,{map:dustMap,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending}),0,1.42,-.45,false);haloGlow.scale.setScalar(3.41);
 return portraits[code]={root,body,head,hairpins,arms,disc}
}
function clearCast(){for(let p of Object.values(portraits))p.root.visible=false;shotFocus=0}
function frameCast(m,h,look,pos,u,dt,show){
 let t=m.t,speaker=m.opening?'A':m.who;
 if('AMU'.includes(speaker))m.last=speaker;
 let code=m.last||m.lines.find(l=>'AMU'.includes(l[0]))?.[0],talk=code===speaker;
 if(m.opening&&![3,4,6,7].includes(m.i))code=null;
 if(show&&speaker==='K')code=null;
 if(!prefs.cinema){u=0;pos.set(h.x-1.26,h.y+1.85,h.z+2.12);look.set(h.x,h.y+1.38,h.z-1.69)}
 if(code){
 let {root,head,body,arms,hairpins,disc}=portraits[code]||portrait(code);
 root.visible=true;
 let x=h.x-(show?1.35:.84),z=h.z-3.16,y=floor(x,z);
 root.position.set(x,y+.022+.041*sin(t*1.98),z);root.rotation.y=show?.46:.27;
 head.rotation.set(.066+.04*sin(t*2.84)+(talk?.041*sin(t*6.4):0),.081*sin(t*.91),.039*cos(t*1.54));
 body.rotation.z=sin(t*1.16)*.031;body.position.y=.012*sin(t*2.86);disc.rotation.z=t*.127;
 arms.forEach((o,i)=>{o.rotation.set(-.28-.085*sin(t*2+i)-(talk&&i?.39*(.5+.5*cos(t*2.21)):0),0,(i?1:-1)*.204)});
 hairpins.forEach((o,i)=>o.rotation.z=sin(t*2.21+i*.51)*.097);
 let face=y+1.61*root.scale.x;
 if(talk){
 let k=cam.aspect<.8?1.57:1;
 if(prefs.cinema&&m.i%3===0&&cam.aspect>.89)pos.set(h.x+.89-u*.16,h.y+1.95,h.z+1.28-.41*u);
 else pos.set(x+.29+.22*u,face+.082,z+(1.87-.52*u)*k);
 look.set(x+.062,face-.14,z);shotFocus=pos.distanceTo(look)
 }else if(speaker==='R'&&prefs.cinema){
 pos.set(h.x-.88+u*.45,h.y+1.72,h.z-1.75+.21*u);look.set(h.x,h.y+1.58,h.z);shotFocus=pos.distanceTo(look)
 }
 }else if(show&&speaker==='K'){
 let p=foe.position;pos.set(p.x-1.25+u*.36,p.y+1.36,p.z+(m.i===0?4.31:2.85)-.62*u);
 look.set(p.x,p.y+1.84,p.z);shotFocus=pos.distanceTo(look)
 }
 pos.y=max(land(pos.x,pos.z)+.32,pos.y);
}
