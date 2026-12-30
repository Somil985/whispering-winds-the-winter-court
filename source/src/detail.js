// Trail details share the tile batches. Their random draws never affect the puzzle layouts.
const paperPrayer=blowing(paint(256,(c,n)=>{
 c.fillStyle='#eee2bd';c.fillRect(0,0,256,256);c.fillStyle='#a32127';
 c.fillRect(16,12,224,9);c.fillRect(16,209,224,4);c.fillRect(16,220,224,11);
 c.save();c.translate(128,112);c.scale(1,.52);c.strokeStyle='#9e2529';c.lineWidth=9;
 c.beginPath();c.moveTo(0,-110);c.lineTo(83,0);c.lineTo(0,110);c.lineTo(-83,0);c.closePath();c.stroke();
 for(let k=0;k<4;k++){c.rotate(PI/2);c.beginPath();c.arc(0,-29,23,0,TAU);c.stroke()}
 c.restore()
}),.63,true);
const thinStrip=new T.PlaneGeometry(1,1,1,7).translate(0,-.5,0);
const roofCap=new T.CylinderGeometry(.08,.59,.26,4,1);
function windbells(x,y,z,w){
 let point=i=>[x+(i/10-1)*w,y+.89*(i/10-1)**2,z+.06*sin(i*.61)];
 for(let i=0;i<=20;i++){
 let a=point(i);
 if(i)beam(0x976338,point(i-1),a,.032,wood);
 if(i===0||i===20||i%2)continue;
 let [u,b,h]=a;
 if(i===10||i===4||i===16){
 let d=i===10?1.24:.86;
 post(bronze,u,b-.148*d,h,.017,.34*d);
 put(bowl,brass,0xdd974b,u,b-.38*d,h,.346*d,.4*d,.35*d,PI);
 post(0x432627,u,b-.492*d,h,.219*d,.041);
 put(gemG,brass,0xe8bb61,u,b-.564*d,h,.134*d,.255*d,.134*d);
 put(thinStrip,paperPrayer,0xffc89b,u,b-.626*d,h,.095,.31*d,.4);
 }else put(thinStrip,paperPrayer,white,u,b,h,.153,.54+sin(i*.72)*.13,.7,0,sin(i)*.33)
 }
}
function snowLamp(x,z,s){
 let b=floor(x,z);groundShade(x,z,2.42);
 put(unitBox,stoneMat,0xa1a9bc,x,b+.135*s,z,.62*s,.27*s,.62*s,0,.17);
 put(capped,stoneMat,0x848996,x,b+.473*s,z,.201*s,.813*s,.201*s);
 for(let h of [.82,1.46])put(unitBox,stoneMat,0xb4b5ca,x,b+h*s,z,.716*s,.157*s,.716*s);
 put(unitBox,hot,0xffab62,x,b+1.14*s,z,.405*s,.49*s,.406*s);
 for(let a of [-1,1])for(let d of [-1,1]){
 put(unitBox,wood,0x472926,x+s*a*.237,b+1.15*s,z+s*d*.237,.071*s,.546*s,.071*s);
 put(unitBox,basic,bronze,x+s*a*.21,b+1.17*s,z+s*d*.21,.091*s,.042*s,.091*s)
 }
 put(roofCap,stoneMat,0x9dadaf,x,b+1.642*s,z,s,s,s,0,PI/4);
 put(roofCap,snowBank,white,x,b+1.715*s,z,s,.98*s,s,0,PI/4);
 put(pebble,brass,bronze,x,b+1.891*s,z,.087*s,.135*s,.087*s);
 emit(x,b+1.16*s,z+.264*s,14*s,0xff913e);block(x,z,.3*s,1.86*s)
}
function decoratePass(n,j,k){
 if(n<0||n>=20)return;
 let s=-n*80;
 if(n===0){
 let z=-13,x=road(z),y=land(x,z);windbells(x,y+3.86,z+.61,4.86);
 for(let a of [-1,1]){
 let u=x+a*4.86;
 for(let i=0;i<4;i++){
 let l=z-.76+i*.345;
 put(spire,ice,0x93c7db,u-a*.879,y+5.75-.073*i,l,.062,.36+.43*cos(i*1.84)**2,.068,PI)
 }}
 }
 if(n%2===0&&n!==0&&[0,2,4].includes(k)){
 let z=s-32,x=road(z);windbells(x,land(x,z)+3.92,z+.59,3.2)
 }
 // House lights near doors, and a matching pair beyond the threshold of each trail.
 if(n%2===0||k===3){
 for(let a of [-1,1]){
 let z=s-(k===3?13:n===0?20:17)-1.64*a,x=road(z)+a*4.24;
 if(k!==1&&paths(x,z)>2.35)snowLamp(x,z,r(.74,1.06))
 }}
 if(n%2){
 let p=place(j,146);
 for(let a of [-1,1])for(let i=0;i<10;i++){
 let u=p.x+a*(4.52+i*1.39),l=r(.29,1.48);
 put(spire,ice,0xb2d4eb,u,p.y+5.71-l*.5,p.z+1.12,.085,l,.095,PI,r(-1,1),r(-.11,.11))
 }}
 for(let i=0;i<13;i++){
 let z=s-6-i*5.4,x=road(z),side=i%2?1:-1,u=x+side*r(3.84,8.3);
 let b=land(u,z);
 if(paths(u,z)<2.84||river(j)&&abs(z-bankLine(j,u))<6.84||(n%2&&abs(z-s+46)<12))continue;
 if(k===1){
 // Fans of thin individual shards mark the base of each cavern wall.
 for(let q=-3;q<=3;q++){
 let length=.21+.46*cos(q*.47)+r(.01,.21);
 put(prism,ice,q%2?0x62a8fa:0x87fdff,u+q*.071,b-.16,z+r(-.26,.26),.085,length,.067,r(-.6,.6),0,q*.29)
 }
 }else if(k===2||k===5){
 for(let q=0;q<4;q++){
 let v=z+r(-.73,.73),px=u+r(-.72,.72);
 put(unitBox,stoneMat,0x9da5b4,px,land(px,v)+.06,v,r(.26,.64),r(.12,.27),r(.19,.34),.18,r(-1,1),r(-.18,.18))
 }
 }else{
 for(let q=0;q<7;q++){
 let v=z+r(-1.31,1.31),px=u+r(-1.62,1.62),sz=r(.26,.78);
 put(pebble,snowBank,white,px,land(px,v)-.079,v,sz,.268*sz,sz*.63,0,r(0,6),.08)
 }
 if(k===4||i%4===0)bloomBed(u-.65*side,z)
 }
 }
}

