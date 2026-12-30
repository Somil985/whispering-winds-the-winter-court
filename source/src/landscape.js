const snowBank=lit(0xc2d6e4,{flatShading:true}),contactMat=flat(0x0d1523,{map:dustMap,transparent:true,depthWrite:false,opacity:.78,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide});
const capped=new T.CylinderGeometry(.92,1,.9,9),pineBark=0x66483c;
function groundShade(x,z,w,d=w){
 let y=floor(x,z);
 put(newPlane,contactMat,0xffffff,x,y+.036,z,w,d,1,-PI2-.33*(land(x,z+1)-land(x,z-1)),0,0)
}
function filterScenery(){
 let h=hero.position,x=h.x,z=h.z,dir=cam.getWorldDirection(gather),factor=[.67,.83,1,1.16][quality];
 for(let tile of tiles.values()){
 let b=tile.root;
 for(let obj of b.children)if(obj.userData.landmark)obj.visible=obj.position.distanceToSquared(h)<(factor*69)**2;
 for(let batch of tile.grouper){
 let u=batch.userData;
 if(batch.material===pineM)batch.geometry=quality===0?pineMobile:pineG;
 if(u.q===quality&&abs(u.prevX-x)+abs(u.prevZ-z)<2.8&&abs(u.dirX-dir.x)+abs(u.dirZ-dir.z)<.22)continue;
 u.prevX=x;u.prevZ=z;u.q=quality;u.dirX=dir.x;u.dirZ=dir.z;
 let n=0,range=u.distance*factor;
 for(let [M,c] of u.list){
 let a=M.elements,dx=a[12]-x,dz=a[14]-z;
 let distance2=dx*dx+dz*dz;
 if(distance2>range*range||dx*dir.x+dz*dir.z< -24)continue;
 let radius=Math.max(a[0]*a[0]+a[1]*a[1]+a[2]*a[2],a[4]*a[4]+a[5]*a[5]+a[6]*a[6]);
 if(distance2>radius*[3600,11600,23500,41000][quality]&&distance2>165)continue;
 batch.setMatrixAt(n,M);batch.setColorAt(n++,c)
 }
 batch.count=n;batch.visible=n>0;batch.instanceColor.needsUpdate=batch.instanceMatrix.needsUpdate=true
 }}
}
function columnTrim(x,y,z,h,flag){
 put(unitBox,snowBank,white,x,y+h+.016,z,2.05,.126,2.05);
 for(let k of [-1,1]){
 put(prism,brass,0xc19957,x+k*.49,y+1.19,z+.585,.054,h*.47,.054);
 if(flag){
 put(prism,brass,bronze,x+k*.84,y+h-.9,z+.9,.08,1,.08);
 put(spire,ice,0xbbeeff,x+.7*k,y+h-.36,z+1,.067,.93,.067,PI)
 }}
 put(gemG,brass,bronze,x,y+1.49,z+.74,.37,.67,.27);
 put(ringG,brass,bronze,x,y+1.5,z+.74,.26,.36,.26)
}
function fireBowl(x,y,z){
 for(let i=0;i<10;i++){
 let a=i*PI*.2,s=sin(a),c=cos(a);
 put(prism,brass,0x895533,x+s*.495,y+.86,z+c*.495,.065,.61,.065,c*.26,0,-s*.26);
 put(pebble,basic,0x381915,x+s*.28,y+1.09,z+c*.28,.17,.116,.17,0,a)
 }
 post(bronze,x,y+.36,z,.329,.06);post(bronze,x,y+.79,z,.377,.05)
}
function lintel(x,y,z,w){
 let steps=14;
 for(let i=0;i<steps;i++){
 let arc=a=>[x+w*cos(a),y+w*sin(a)*1.27,z];
 let a=arc(i*PI/steps),b=arc((i+1)*PI/steps);
 beam(0xbec5cd,a,b,w*.175,stoneMat,unitBox);
 beam(0xbe9258,[a[0],a[1]-.27,a[2]+w*.08],[b[0],b[1]-.27,b[2]+w*.08],.052,brass)
 }}
function crown(x,y,z,j){
 for(let side of [-1,1]){
 for(let a=0;a<4;a++){
 let u=x+side*(5.1+a*2.36);
 let h=9+sin(j+a)*1.07;
 put(unitBox,stoneMat,0x8e9aaa,u,y+h*.51,z-1,2.43,h,1.7);
 put(unitBox,stoneMat,0x9da6b2,u,y+h,z-1,2.53,.39,2.06);
 put(unitBox,snowBank,white,u,y+h+.23,z-1,2.57,.14,2.12);
 put(spire,stoneMat,0xaab4c0,u,y+h+1.86,z-1,1.35,4.1,1.35);
 for(let i=-1;i<=1;i++){
 box(dark,u+i*.39,y+4.76,z+.26,.36,3.36,.15);
 put(unitBox,hot,0xf38649,u+i*.39,y+4.8,z+.36,.127,2.88-.23*abs(i),.058)
 }
 }
 for(let a=0;a<4;a++){
 let u=x+side*(6+5*a),v=z+5;
 for(let k=0;k<5;k++)put(unitBox,stoneMat,0x8b95a3,u,y+.14*k,v-.74*k,4.69,.26,.78);
 for(let k=0;k<10;k++)stone(u+r(-2,2),y+.23,v+r(-1,2),.43,r(.13,.44),.39,rock)
 }
 }
 put(ringG,brass,bronze,x,y+9.67,z-.37,1.67,1.67,1);
 for(let i=0;i<12;i++){
 let a=TAU*i/12;
 put(ringG,brass,bronze,x+.9*sin(a),y+9.67+.9*cos(a),z-.32,.285,.695,.55,0,0,-a);
 }
}
function village(x,z,side){
 let h=land(x,z);
 put(unitBox,stoneMat,0x82665d,x+1.15,h+3.86,z+.32,.68,3.15,.66);
 box(dark,x+1.15,h+5.39,z+.32,.83,.21,.82);
 put(unitBox,snowBank,white,x+1.15,h+5.54,z+.32,.87,.13,.86);
 tile.mist.push({v:new V(x+1.15,h+5.62,z+.32),size:2.83,smoke:true});
 let u=x-side*3.22,v=z+1.23,y=land(u,v);
 for(let i=-2;i<=2;i++)for(let k=0;k<3-abs(i);k++){
 put(stick,wood,0x82583e,u+i*.31,y+.17+k*.293,v,.16,2.14,.16,PI2,0,.018*i);
 put(stick,basic,0x996e4e,u+i*.31,y+.17+k*.293,v+1.08,.123,.012,.123,PI2)
 }
 groundShade(u,v,3.45);
 let wx=x-side*5.49,wz=z-2.9,wy=land(wx,wz);
 groundShade(wx,wz,3.8);
 for(let i=0;i<12;i++){
 let a=i*PI/6;put(unitBox,stoneMat,0xbfc3cf,wx+.81*sin(a),wy+.47,wz+.81*cos(a),.427,.87,.35,0,a)
 }
 post(0x182842,wx,wy+.43,wz,.69,.09);post(bronze,wx,wy+.94,wz,.98,.072);
 for(let k of [-1,1])post(0x553c2e,wx+k*.87,wy+1.24,wz,.094,2.52);
 box(0x604535,wx,wy+2.44,wz,2.77,.18,1.96);
 put(unitBox,snowBank,white,wx,wy+2.58,wz,2.81,.14,2);
 beam(bronze,[wx,wy+2.4,wz],[wx,wy+1.37,wz],.026);put(bowl,wood,0x735544,wx,wy+1.17,wz,.59,.68,.59);
 block(wx,wz,.83,2.65);
 let fx=x-side*3.9,fz=z-4.8;
 for(let i=0;i<6;i++){
 let a=fz-i*1.75;post(pineBark,fx,land(fx,a)+.54,a,.092,1.24);
 if(i===0)continue;
 for(let height of [.41,.91])beam(pineBark,[fx,land(fx,a)+height,a],[fx,land(fx,a+1.75)+height,a+1.75],.08,wood,unitBox)
 }
 let ax=x-side*3,az=z-.82,ay=land(ax,az);
 put(unitBox,stoneMat,0x9e7763,ax+side*.86,ay+1.25,az,1.2,2.6,2.63);
 for(let a of [-1,1])box(rock,ax,ay+.55,az+a*.86,1,1.82,.36);
 box(rock,ax,ay+1.55,az,1.28,.29,2.17);
 emit(ax-side*.38,ay+.64,az,64,0xff8534,1.16);
 for(let k of [-1,1])put(stick,wood,0x53281b,ax,ay+.26,az,.133,1.39,.133,PI2,k*.6);
 groundShade(ax,az,3);block(ax,az,.68,1.6)
}
const iceMat=new T.MeshStandardMaterial({color:0x5ca8ca,metalness:.47,roughness:.16,transparent:true,opacity:.79,depthWrite:false,side:T.DoubleSide});
const cracks=paint(1024,(c,n)=>{
 c.fillStyle='#000';c.fillRect(0,0,n,n);
 function trace(x,y,a,N,w){
 c.strokeStyle='rgba(207,244,255,'+min(.86,w*.54)+')';c.lineWidth=w;c.beginPath();c.moveTo(x,y);
 for(let j=0;j<N;j++){
 a+=r(-.62,.62);let d=r(5,30);x+=d*cos(a);y+=d*sin(a);c.lineTo(x,y);
 if(N>6&&rnd()<.28){c.stroke();trace(x,y,a+r(.56,1.32)*pick([-1,1]),5,w*.69);c.lineWidth=w;c.beginPath();c.moveTo(x,y)}
 }c.stroke()
 }
 for(let i=0;i<33;i++)trace(r(0,n),r(0,n),r(0,6),r(8,34),r(1,2.63))
});
cracks.wrapS=cracks.wrapT=T.RepeatWrapping;
iceMat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{fissure:{value:cracks},frozenBoot:actorPos,seconds:time,settled:frostLevel});
 s.vertexShader='varying vec3 floodP; varying vec2 floodUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloodP=position;floodUv=uv;');
 s.fragmentShader='varying vec2 floodUv;varying vec3 floodP;uniform float settled,seconds;uniform vec3 frozenBoot;uniform sampler2D fissure;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 float d=length(floodP.xz-frozenBoot.xz);
 float a=texture2D(fissure,floodUv).r;
 float wet=smoothstep(.27,.52,abs(floodUv.y-.5)+.035*sin(floodP.x*4.4)+settled*.11);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.81,.93),wet);
 diffuseColor.a=mix(.76,.98,wet);
 `).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=.12+.59*wet+.24*a;')
 .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(.11,.54,.85)*(a*(.58+3.2*exp(-1.4*d))+.095*exp(-d)*(1.+cos(d*23.-seconds*4.))); `)
};
function crossing(j){
 let P=[],U=[],I=[],y=bankY(j),z0=-j*160-43;
 for(let i=0;i<=140;i++){
 let x=road(z0)-70+i,z=bankLine(j,x);
 for(let k=0;k<2;k++){
 P.push(x,y-.049,z+(k-.5)*9.5);U.push(x/9.5,k)
 }
 if(i){let a=i*2;I.push(a-2,a-1,a,a-1,a+1,a)}
 if(i%8===0)tile.mist.push({v:new V(x,y+.11,z),size:4.17,smoke:false});
 for(let k of [-1,1]){
 let v=z+k*r(4.6,5.45);
 if(abs(x-road(v))<3.3)continue;
 let b=r(.41,1.64);stone(x,y-.21,v,b,.38,b*.71,rock);
 put(pebble,snowBank,white,x,y+.07,v,b*.94,.183,b*.66,0,r(-.21,.21))
 }}
 let o=mesh(tile.root,geo(P,null,I,U),iceMat,0,0,0,false);o.userData.dispose=true;o.renderOrder=1;
 for(let i=0;i<=34;i++){
 let v=z0+6.38-i*.375,x=road(v),a=atan2(road(v+.19)-road(v-.19),.38),h=y+.14+.125*cos((v-z0)*.24);
 let w=4.64/max(.61,cos(a));put(unitBox,wood,pick([0x937353,0x90735e,0x846454]),x,h-.092,v,w,.186,.391,0,a);
 if(i%5===0||i===34)for(let side of [-1,1]){
 let u=x+side*2.21;
 post(dark,u,h+.26,v,.134,1.78);post(bronze,u,h+1.045,v,.179,.12);
 put(pebble,snowBank,white,u,h+1.15,v,.21,.146,.21);
 if(i){
 let pv=v+(i===34?4:5)*.375,px=road(pv)+side*2.21,ph=y+.14+.125*cos((pv-z0)*.24);
 beam(0x785142,[u,h+.91,v],[px,ph+.91,pv],.063,wood);
 beam(0x392a24,[u,h-.04,v],[px,ph-.04,pv],.23,wood,unitBox)
 }}
 }
 for(let s of [-1,1]){
 let v=z0+6.88*s,x=road(v)+2.91*s;
 sconce(x,v,true);bloomBed(x+s*.81,v+s*1.55);
 }
 let x=road(z0)+r(9,14);
 for(let i=-4;i<=4;i++){let u=x+i*.56,w=.97-i*i*.047,z=bankLine(j,u)+1.52;
 box(pineBark,u,y+.093,z,.58,.35,w*2);
 for(let k of [-1,1])box(0x55392a,u,y+.38,z+k*w,.62,.47,.11,.1*k,0,0);
 if(i%2===0)box(0x957348,u,y+.51,z,.21,.096,w*2.1)
 }
}

function enrich(n,j,k){
 if(n<0||n>=20)return;
 let s=-80*n;
 if(n%2){
 let a=place(j);crown(a.x,land(a.x,a.z-20),a.z-20,j);
 if(j===9){
 for(let i=0;i<28;i++){
 let rad=TAU*i/28,u=a.x+11.4*sin(rad),v=a.z+11.4*cos(rad),b=floor(u,v);
 if(abs(u-a.x)<3)continue;
 if(i%3===0){candles(u,b,v,9,.58);bloomBed(u,v)}
 else{
 let ang=r(-.43,.43);
 put(unitBox,brass,0xd6d8ef,u,b+.41,v,.128,1.35,.052,0,0,ang);
 put(unitBox,brass,bronze,u-.62*sin(ang),b+.41+.62*cos(ang),v,.47,.057,.115,0,0,ang);
 put(stick,basic,dark,u-.81*sin(ang),b+.41+.81*cos(ang),v,.054,.37,.054,0,0,ang)
 }
 if(region===4||region===1)crystal(u+2*sin(rad),v+2*cos(rad),r(.31,1.2));
 if(region===2||region===3)bloomBed(u+2*sin(rad),v+2*cos(rad))
 }}
 }else if(river(j))crossing(j);
 if(n===0){
 let x=road(-13),b=land(x,-13);
 lintel(x,b+5.85,-13,4.85);
 for(let t of [-1,1]){
 let u=x+t*9.65;
 tower(u,b,-14,12,true);put(spire,stoneMat,0x888eae,u,b+15,-14,1.8,6,1.8);
 lintel(x+t*7.25,b+5.86,-13.5,2.41);
 for(let i=0;i<6;i++){
 let v=-17-3*i,w=road(v)+t*r(6.2,7.5);
 if(k===0||k===4){
 let h=r(8.7,14.3);
 put(pineG,pineM,0xffffff,w,land(w,v),v,h*.15,h,h*.15,0,r(0,6));
 post(dark,w,land(w,v)+h*.29,v,.17,h*.68);
 for(let l=0;l<3;l++)put(firG,firM,white,w,land(w,v)+.44,v,.64*h,h,1,0,l*PI/3);
 groundShade(w,v,4);block(w,v,.16,h);
 }}}
 }
 if(k===2||k===5){
 for(let i=0;i<4;i++){
 let z=s-5-i*20,x=road(z),w=fork(z)<10?13:8;
 if(k===2)lintel(x,land(x,z)+10.5,z,w);
 for(let t of [-1,1]){
 let u=x+t*(w+4),b=land(u,z);
 for(let l=0;l<5;l++){
 let a=z+l*1.29;
 let h=r(1,5);if(paths(u,a)<4)continue;
 put(unitBox,stoneMat,0x8796ae,u,b+.5*h-1,a,1.35,h,1.24);
 put(unitBox,snowBank,white,u,b+h-1,a,1.4,.15,1.28);
 if(h>1.6)block(u,a,.64,h-1)
 }}}}
 for(let i=0;i<29;i++){
 let z=s-r(0,80),t=pick([-1,1]),x=road(z)+t*r(2.42,7.51),b=land(x,z);
 if(paths(x,z)<2.2||river(j)&&abs(z-bankLine(j,x))<6.4||j===9&&abs(z+1566)<12)continue;
 if(k===1){
 let w=r(.15,.51);
 put(prism,ice,0x85fafa,x,b-.09,z,w,w*3,w,.25,0,r(-.61,.61));continue
 }
 if(k===0||k===3||k===4){
 let y=z+r(.36,1.26),w=x+t*r(.56,1.37);
 beam(0x42342b,[x,b+.05,z],[w,land(w,y)+.073,y],.071,wood);
 beam(0x463228,[w,land(w,y)+.07,y],[w+.63,land(w+.63,y-.4)+.097,y-.4],.041,wood);
 }
 let a=r(.18,.63);
 groundShade(x,z,2*a);stone(x,b+.08,z,a,a*.61,a*.86,rock);
 put(pebble,snowBank,white,x,b+.39*a+.08,z,a*.84,a*.35,a*.73)
 }
 if(k===3||k===0){
 let z=s-19,x=road(z)+2.94,b=land(x,z);
 post(pineBark,x,b+.97,z,.08,2.07);box(0x744530,x,b+1.63,z,1.65,.46,.12);
 put(unitBox,snowBank,white,x,b+1.9,z,1.68,.084,.144);
 for(let i=-2;i<=2;i++)put(gemG,brass,bronze,x+i*.255,b+1.65,z+.08,.21,.41,.11)
 }}
const gateMat=new T.ShaderMaterial({uniforms:{t:time},side:T.DoubleSide,vertexShader:`varying vec2 q;
 void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t;varying vec2 q;
 void main(){
 vec2 p=(q-vec2(0.,3.32))/vec2(2.5,4.3);
 float d=length(p),a=atan(p.y,p.x);
 float wave=sin(3.*a+sin(d*13.-2.*t)+t)*.021+.018*sin(11.*a-t);
 float v=sin(42.*(d+wave)-t*1.3);
 float streak=pow(.5+.5*sin(51.*q.x+sin(q.y*2.+t)+.74*sin(t+q.x*14.)),8.);
 vec3 col=mix(vec3(3.5,7.,9.),vec3(.045,.42,1.46),smoothstep(.32,.99,d+wave*2.));
 col+=vec3(.15,.8,1.)*(v*.25+streak+2.*exp(-74.*abs(d+wave-.86)));
 gl_FragColor=vec4(col,1.);}`});
ice.onBeforeCompile=s=>{
 s.uniforms.crystalT=time;
 s.vertexShader='varying vec3 cutP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutP=position;');
 s.fragmentShader='varying vec3 cutP;uniform float crystalT;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
 float refractEdge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
 float vein=pow(.5+.5*sin(27.*cutP.y+5.*sin(cutP.x*6.)+2.*sin(cutP.z*7.+cutP.y*12.)),19.);
 float gleam=.35+.35*sin(4.*cutP.y+1.5*crystalT+4.*normal.x);
 totalEmissiveRadiance+=vec3(.13,.72,1.13)*(.95*refractEdge+.42*vein+.36*gleam*gleam);
 `)
};
// A reduced crown reuses the needle colors from the full mesh on mobile.
const pineMobile=(()=>{
 let P=[],I=[],col=[],g=pineG.attributes;
 for(let row of [0,2,4,6,8,9]){
 let base=P.length/3;
 for(let i=0;i<10;i++){
 let ix=(20*row+2*i+i%2)*3;
 for(let j of [ix,ix+1,ix+2]){
 P.push(...g.position.array.subarray(j*3,j*3+3));col.push(...g.color.array.subarray(j*3,j*3+3))
 }
 let b=base+i*3,e=base+((i+1)%10)*3;
 I.push(b,e,b+1,e,e+1,b+1,b+1,e+1,b+2)
 }}
 return geo(P,col,I)
})();
for(let m of [firM,pineM])m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{breeze:worldWind,treeTime:time,snowWeight:frostLevel});
 if(m===pineM)s.fragmentShader='uniform float snowWeight;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float layer=smoothstep(.13,.64,normalize((vec4(normal,0.)*viewMatrix).xyz).y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.64,.76),(.32+snowWeight*.72)*layer);
 `);
 s.vertexShader='uniform float breeze,treeTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=.042*pow(max(0.,position.y),2.)*(sin(treeTime*1.87+instanceMatrix[3].x*.26)+breeze);
 `)
};
