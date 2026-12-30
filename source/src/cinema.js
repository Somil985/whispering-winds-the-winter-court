// Cut on the change of speaker. Keep the reverse camera on the same side of
// the conversation and use a quiet lateral dolly inside each shot.
const scriptLight=add(scene,new T.PointLight(0xffd79c,0,5.2,1.65));
const raisedPaper=group(scene);raisedPaper.visible=false;
const paperBirds=[];
const folds=geo([0,.048,.35,-.084,.02,0,0,.06,-.45,.084,.02,0,0,-.08,-.04,0,.38,.32,0,.32,.46],null,[0,1,4,1,2,4,2,3,4,3,0,4,0,2,1,0,3,2,0,5,1,3,5,0,0,6,5]);
const wingFold=geo([0,0,.18,0,0,-.24,.46,.036,-.35,.17,-.044,.02],null,[0,1,3,1,2,3]);
const foldedMat=new T.MeshStandardMaterial({color:0xffedca,emissive:0xd48c3c,emissiveIntensity:.61,flatShading:true,side:T.DoubleSide});
for(let i=0;i<7;i++){
 let o=group(raisedPaper),w=mesh(o,wingFold,foldedMat,0,0,0,false),v=mesh(o,wingFold,foldedMat,0,0,0,false);
 v.scale.x=-1;mesh(o,folds,foldedMat,0,0,0,false);
 paperBirds.push([o,w,v])
}
function movePaper(m,h,u){
 let t=m.t;raisedPaper.visible=true;raisedPaper.position.copy(h);
 for(let [i,[o,w,v]] of paperBirds.entries()){
 let s=sin(t*3.1+i),z=(i%3)*1.62;
 o.scale.setScalar(.46+.13*cos(i*1.86));
 o.position.set(-4.7+9.7*u+sin(5.12*i)*2.36,2.53+u*2.73+.23*s+cos(i)*.64,-3.39-z+cos(t+i)*.55);
 o.rotation.set(-.22+.13*s,1.64+.28*cos(t*.9+i),.17*s);
 w.rotation.z=.58*s+.18;v.rotation.z=-w.rotation.z
 }
}
function cutReset(){
 raisedPaper.visible=false;scriptLight.intensity=0;cam.zoom=1;cam.updateProjectionMatrix();
 $('holdScene').textContent='Pause';$('holdScene').setAttribute('aria-pressed','false');
 $('film').classList.remove('holding');$('sceneMeter').style.transform='scaleX(0)';
 $('cutVeil').getAnimations().forEach(a=>a.cancel())
}
function holdScene(){
 let m=movie;if(!m)return;
 m.hold=!m.hold;
 if(m.hold){
 if(m.opening)intro.pause();else window.speechSynthesis?.pause()
 }else if(!document.hidden){
 if(m.opening)intro.play().catch(()=>{});else window.speechSynthesis?.resume()
 }
 $('holdScene').textContent=m.hold?'Resume':'Pause';
 $('holdScene').setAttribute('aria-pressed',String(m.hold));
 $('film').classList.toggle('holding',m.hold)
}
$('holdScene').onclick=e=>{e.stopPropagation();holdScene()};
function filmCut(m,u){
 let isFirst=m.cut===undefined;
 if(m.cut!==m.i){
 m.cut=m.i;
 if(prefs.cinema&&!prefs.safe){
 let timing=isFirst?640:m.opening?330:202;
 let obj=$('cutVeil');for(let a of obj.getAnimations())a.cancel();
 obj.animate([{opacity:isFirst?.89:m.opening?.48:.19},{opacity:0}],{duration:timing,easing:'ease-out'})
 }
 }
 $('sceneMeter').style.transform='scaleX('+clamp(m.opening?m.t/58.73:(m.i+u)/m.lines.length)+')'
}
function frameDrama(m,h,look,pos,u,show){
 if(!prefs.cinema)return;
 let w=m.opening?'A':m.who,a=portraits[m.last||w],ghost=a?.root.visible?a.root.position:null;
 let x=h.x,y=h.y,z=h.z,base=cam.aspect<.9?1.34:1;
 let face=ghost?.clone().add(new V(0,1.68*a.root.scale.y,0));
 let renEye=h.clone().add(new V(0,1.698,0));
 let who=w==='K'&&show?foe.position.clone().add(new V(0,1.94,0)):w==='R'?renEye:face;
 const onActor=!!who,dx=(m.i%2?1:-1);
 if(m.opening&&m.i===0){
 // A continuous crane from the shrine's wind chimes down to the lone traveller.
 pos.set(x-1.83+3.08*u,y+4.41-2.19*u,z+6.61-2.92*u);
 look.set(x+.35,y+2.19-.72*u,z-3.54+1.73*u);movePaper(m,h,u)
 }else if(m.opening&&m.i===8){
 pos.set(x+1.02+.83*u,y+1.05+u*1.01,z+3.28+1.93*u);
 look.set(x-.32,y+1.77+u*1.04,z-3.86);movePaper(m,h,1-u)
 }else if(!m.opening&&m.i===0&&(m.j===9||m.lines.length>3)){
 let across=show?1.1:-.78;
 pos.set(x-2.93+1.21*u,y+2.39-.6*u,z+3.42-u);
 look.set(x+across*.39,y+1.46,z-1.76);
 if(m.j===9)movePaper(m,h,u)
 }else if(w==='R'){
 // Keep the hero's eyes above centre and clear of the subtitle track.
 pos.set(x-1.18+.36*u,y+1.73+.16*u,z-base*(2.06-.31*u));
 look.set(x-.12,y+1.54,z-.07);
 }else if(onActor&&(m.i%3!==0||m.opening||w==='K')){
 let spread=m.opening&&m.i===6?1.5:2.17;
 let offset=w==='K'?-1:.57;
 pos.copy(who).add(new V(offset+.18*dx*u,.24-.11*u,base*(spread-.31*u)));
 look.copy(who);look.y-=.16;look.x+=offset*.13;
 }else if(face&&a.root.visible){
 pos.set(x+1.01-u*.27,y+1.83+u*.06,z+1.08-u*.18);
 look.copy(face);look.y-=.23;look.x+=.22
 }
 pos.y=max(pos.y,floor(pos.x,pos.z)+.41);
 shotFocus=pos.distanceTo(look);
 if(onActor&&w!=='K'){
 scriptLight.position.copy(who).add(new V(w==='R'?.83:-.92,.54,w==='R'?-1.19:1.06));
 scriptLight.color.setHex(w==='A'?0xb4eaff:0xffcf95);
 scriptLight.intensity=w==='R'?2.2:1.69
 }
}
function frameRiver(){
 shotFocus=cam.position.distanceTo(worldPos(boat));
 scriptLight.position.copy(worldPos(boat)).add(new V(.61,.84,.18));
 scriptLight.color.setHex(0xffb164);scriptLight.intensity=.94;
}
function finishLens(m,u){
 let value=prefs.cinema?(memorySet.visible?1.02+.08*u:1.02+.043*u):1;
 if(cam.zoom!==value){cam.zoom=value;cam.updateProjectionMatrix()}
}
let lastPass=-1;
function showPass(){
 if(!started||movie||paused)return;
 let j=idxAt(hero.position.z),id=gateID(j);
 if(lastPass===id)return;
 lastPass=id;
 let e=$('arrival');
 e.getAnimations().forEach(a=>a.cancel());
 if(!prefs.cinema||prefs.safe||fight||trial)return;
 $('passProvince').textContent=provinces[region]+'  ·  '+String(j+1).padStart(2,'0');
 $('passName').textContent=stageName(j);
 e.animate([{opacity:0,transform:'translate(-50%,5px)'},{opacity:1,offset:.23},{opacity:1,offset:.62},{opacity:0,transform:'translate(-50%,-7px)'}],{duration:2770,easing:'ease'})
}
