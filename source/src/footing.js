// Keep a planted foot close to its contact point during the loaded part of a stride.
const gaits={Walk:[1.73,.946,.43],Run:[3.63,.985,.195],Sprint_Loop:[3.99,.986,.205]};
let groundPace=0,liftAge=0,gaze=0,retreat=false,lookAcross=0;
const plantedFeet=[null,null],backTo=new V(),heelPole=new V();
function clearGait(){
 plantedFeet.fill(null);liftAge=groundPace=gaze=lookAcross=0;
 stopTime=landTime=turn=lagX=lagZ=lv=lz=trailSpeed=0;
 retreat=false;trailing.length=0;strideSign=1;pickup=null
}
let strideSign=1,pickup=null;
function gaitSpeed(action,speed){
 return gaits[action]?strideSign*clamp(speed*clips[action].getClip().duration/gaits[action][0],.5,1.52):1
}
function findGaze(dt){
 let desired=0,v=hero.position,focus=null;
 if(movie){
 if(foe.visible&&movie.who==='K')focus=foe.position;
 else for(let p of Object.values(portraits))if(p.root.visible){focus=p.root.position;break}
 }else if(!move&&dodgeTime<=0&&guard<=0){
 if(fight&&lock)focus=foe.position;
 else if(pickup)focus=pickup.p;
 else if(active&&groundPace<2.5){
 let {key,j}=active;focus=siteInfo(j,key==='altar'?'seal':key==='exit'?'gate':key).p
 }}
 if(focus&&dist(v.x,v.z,focus)>.32){
 let side=diff(atan2(focus.x-v.x,focus.z-v.z),ren.rotation.y);
 if(abs(side)<2.17)desired=clamp(side,-.7,.7)
 }
 gaze=damp(gaze,desired,9,dt)
}
function shoeTarget(i,v,action,c,speed,pressure){
 let g=gaits[action],h=hero.position,q=v.clone(),boot=plantedFeet[i];
 if(air||move||movie||!g||dodgeTime>0||speed<.62||abs(turn)>.45||!c){
 plantedFeet[i]=null;return q
 }
 let phase=wrap(c.time/c.getClip().duration-g[1]-i*.5,1);
 if(phase<g[2]&&pressure>.37){
 if(!boot||boot.action!==action||abs(boot.phase-phase)>.17||dist(v.x,v.z,boot.v)>.41){
 boot=plantedFeet[i]={action,phase,v:v.clone()};
 if(clock-liftAge>.148&&dist(h.x,h.z,backTo)>.34){
 backTo.copy(h);liftAge=clock;contact(false,v.clone())
 }}
 boot.phase=phase;
 let w=.86*pressure*(1-smooth(.59,1,phase/g[2]));
 q.x=mix(v.x,boot.v.x,w);q.z=mix(v.z,boot.v.z,w)
 }else plantedFeet[i]=null;
 return q
}
function groundPlane(o,x,z,offset,ang=0){
 const v=.17,dx=(floor(x+v,z)-floor(x-v,z))/(2*v),dz=(floor(x,z+v)-floor(x,z-v))/(2*v);
 o.position.set(x,floor(x,z)+offset,z);
 o.quaternion.setFromUnitVectors(upV,heelPole.set(-dx,1,-dz).normalize());o.rotateY(ang);o.rotateX(-PI2)
}
function reachOffering(p){
 pickup={p,t:0};drawTime=0;let a=p.clone();a.y+=.71;
 flashLight(a,0xffdb9a,25);burst(a,28,0xffcc73,1.85)
}
function pickupHand(){
 if(!pickup||!bones.RightHand)return;
 let a=pickup.t,reach=smooth(0,.26,a)*(1-smooth(.33,.6,a));
 let hand=worldPos(bones.RightHand),p=pickup.p.clone();p.y+=.62;
 let target=hand.lerp(p,reach);
 ik(bones.RightArm,bones.RightForeArm,bones.RightHand,target,new V(-1,-1,-.52).applyQuaternion(ren.quaternion))
}
function closeObstruction(mat){
 // Drop only nearby foliage lying across the line from the lens to Ren.
 const compile=mat.onBeforeCompile;
 mat.onBeforeCompile=function(s,...args){
 compile.call(this,s,...args);s.uniforms.traveller=actorPos;
 s.vertexShader='varying vec3 needlePos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 needlePos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`);
 s.fragmentShader='varying vec3 needlePos;uniform vec3 traveller;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 vec3 line=traveller+vec3(0.,1.2,0.)-cameraPosition;
 vec3 lensDelta=needlePos-cameraPosition;
 float rayFraction=clamp(dot(line,lensDelta)/max(.1,dot(line,line)),0.,1.);
 vec3 offsetRay=lensDelta-rayFraction*line;
 float fadeRadius=mix(1.63,.62,rayFraction);
 if(dot(offsetRay,offsetRay)<fadeRadius*fadeRadius)discard;
 `)
 }
}
for(let m of [firM,pineM,crimson])closeObstruction(m)

