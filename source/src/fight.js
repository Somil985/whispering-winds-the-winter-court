// Each input starts a committed stroke. Buffer one more inside recovery.
const forms={
 L:['Reed cut','Regular_A',.39,18,8,1,'cut',.58],
 LL:['Undertow','Regular_B',.41,26,8,-1,'rise',.51],
 LLL:['Heron wheel','Regular_C',.51,41,11,1,'cut',.7],
 LH:['Needle in rain','Dash',.53,51,15,-1,'thrust',1.72],
 LLH:['Falling star','Attack',.66,74,21,1,'drop',.91],
 H:['Gate splitter','Attack',.7,48,18,1,'drop',.9],
 HL:['Returning tide','Regular_C',.44,39,10,-1,'rise',.94],
 HLL:['Winter sun','Regular_B',.5,59,13,1,'cut',.86],
 HH:['Pierce the veil','Dash',.56,53,17,1,'thrust',1.82],
 X:['Ten thousand reeds','Heavy_Combo',1.12,46,0,1,'cut',1.44]
};
function aimStroke(){
 let a=input(),angle=a.lengthSq()>.1?atan2(a.x,a.z):PI-yaw;
 if(lock&&fight){let e=foe.position,h=hero.position;angle=atan2(e.x-h.x,e.z-h.z)}
 ren.rotation.y=angle;forward.set(sin(angle),0,cos(angle))
}
function pay(n){n*=prefs.armor===0?.84:1;if(stam<n)return false;stam-=n;return true}
function attack(input,beat=null){
 if(paused||movie||!modelReady||hitStun>0)return;
 if(input==='X'&&resolve<100)return;
 if(move||dodgeTime>0||guard>0){
 // Keep one deliberate follow-up, including fast double clicks.
 if(!queued&&(!move||strikeTime<.31||move.progress>=.15)){
 queued=input;queuedBeat=move&&move.progress<.59?'early':'flow'
 }return
 }
 beat=beat||(chainTime>0?'late':'open');
 let name=chainTime>0&&forms[sequence+input]?sequence+input:input;
 let [title,clip,duration,power,cost,sign,style,travel]=forms[name];
 if(!pay(cost))return;
 if(input==='X')resolve=0;
 aimStroke();serial++;chainTime=duration+.56;sequence=name;strikeTime=duration;drawTime=5;
 let plane=selectCut(style,beat);
 if(plane==='ascend')clip='Regular_B';
 if(plane==='descend')clip='Attack';
 if(plane==='sweep')clip=sign<0?'Regular_C':'Regular_A';
 if(plane==='cross')clip='Regular_C';
 if(name==='X')clip='Heavy_Combo';
 move={title,clip:'Sword_'+clip,duration,power,sign,style,plane,beat,travel,heavy:input!=='L',progress:0,hits:0,ultimate:name==='X',ink:strokeInk(hitChain.count+1)};
 swish(.14,style==='drop'?420:1400);if(fight)$('art').textContent=title
}
function dash(){
 if(paused||movie||air||hitStun>0||evadeLock>0||move&&move.progress<.54||!pay(19))return;
 dashDir.copy(input());if(dashDir.lengthSq()<.01)dashDir.set(sin(yaw),0,-cos(yaw));dashDir.normalize();
 move=null;queued='';strikeTime=guard=0;dodgeTime=.34;evadeLock=collected.has('vow3')?.51:.58;swish(.31,630);contact(true)
}
function parry(){
 if(paused||movie||air||hitStun>0||guardLock>0||dodgeTime>0||move&&move.progress<.56||!pay(7))return;
 move=null;strikeTime=0;queued='';guard=.26;guardLock=.49;drawTime=4;aimStroke();tone(729,.11,.042,.79)
}
function swish(t,f){
 if(!ctx||muted)return;let n=ctx.createBufferSource(),g=ctx.createGain(),b=ctx.createBiquadFilter();n.buffer=noise;b.type='bandpass';b.frequency.setValueAtTime(f,ctx.currentTime);b.frequency.exponentialRampToValueAtTime(f*.33,ctx.currentTime+t);g.gain.value=.34;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t);n.connect(b).connect(g).connect(volume);n.onended=()=>{n.disconnect();g.disconnect();b.disconnect()};n.start(0,0,t)
}
let enemySword,enemyGrip,foeMetal=[],horns=[];
const gleam=new T.MeshStandardMaterial({metalness:.42,roughness:.25,emissive:0xff4b17});
function armFoe(o){
 o.traverse(v=>{if(v.name.endsWith('RightHand'))enemyGrip=v;
 if(v.name.endsWith('Spine2'))enemyBack=v;
 if(v.name.endsWith('RightArm'))enemyArm=v;
 if(v.name.endsWith('Head'))enemyHead=v;if(v.isSkinnedMesh)foeMetal.push(v.material)});
 enemySword=swordRig();foe.add(enemySword);enemySword.scale.setScalar(1.27);
 for(let j=0;j<12;j++){
 let a=j*PI/6,o=mesh(foe,prism,gleam,1.02*sin(a),2.16+1.02*cos(a),-.33);o.rotation.z=-a;horns.push(o)
 }
}
function wearBoss(i,boss){
 let c=[0xf5a638,0x24cdff,0xffcc75,0xff462a,0x9ffffe,0xd794ff][i];
 regalia.forEach((g,k)=>g.visible=boss&&k===i);gleam.emissive.setHex(c);halo.visible=boss;halo.material=gleam;
 for(let m of foeMetal)m.color.setHex(c).lerp(new C(0xffffff),.38);
 horns.forEach((o,j)=>{o.visible=boss&&(j%(i%3+1)===0||j===0);o.scale.set(.119,(.38+.42*cos(i+j)**2)*(i===4?1.42:1),.13)})
}
function enemyPose(action,dt){
 if(foeMix){
 if(enemyAnim!==action){enemyClips[enemyAnim]?.fadeOut(.09);enemyAnim=action;enemyClips[action]?.reset().fadeIn(.08).play()}
 foeMix.update(dt);poised(action,dt);enemyGrip.getWorldPosition(enemySword.position);foe.worldToLocal(enemySword.position);
 enemySword.rotation.order='YXZ';
 let a=fight?.action;
 iron.emissiveIntensity=1;
 if(a==='wind'&&fight.age<.19){enemySword.children[0].material=hot}
 else enemySword.children[0].material=iron;
 
 }}
const strikeRing=new T.RingGeometry(.945,1,88),hazards=[],pulse=mesh(scene,strikeRing,flat(0xff9040,{transparent:true,side:T.DoubleSide,depthWrite:false}),0,0,0,false);
pulse.rotation.x=-PI2;pulse.visible=false;
function zoneAttack(v,rad,time,dmg,delay=0,inner=0){
 let o=mesh(scene,teleDisk,warningMaterial(inner/rad),v.x,floor(v.x,v.z)+.102,v.z,false);
 o.rotation.x=-PI2;o.scale.setScalar(rad);o.visible=delay<=0;
 hazards.push({v:v.clone(),o,rad,time,remaining:time+delay,dmg,inner})
}
function clearZone(){for(let z of hazards){scene.remove(z.o);z.o.material.dispose()}hazards.length=0}
function clean(){
 clearGait();clearZone();dimCuts();resetExchange();hitStop=shake=drawTime=0;move=null;guard=dodgeTime=strikeTime=evadeLock=hitStun=guardLock=chainTime=0;queued=sequence='';stam=100;resolve=collected.has('vow0')?20:0;ribbons=[];trailMesh.visible=false;vel.setScalar(0);air=dy=0
}
function beginFight(j,optional=false){
 close();clean();lock=false;$('focusDot').hidden=true;let id=gateID(j),p=optional?sidePlace(j):place(j),b=optional?'H':routeTypes[region][j],boss=b==='B',elite=b==='H';
 let maxHp=boss?920+region*158:elite?455+region*64:259+region*37;
 if(optional)maxHp+=114;
 let maxLife=100+min(15,[...collected].filter(x=>x.startsWith('cache')).length)+(collected.has('vow1')?10:0);
 fight={p,j,id,boss,elite,optional,max:maxHp,hp:maxHp,life:maxLife,maxLife,phase:1,action:'ready',age:.63,turn:0,poise:0,riposte:0,flash:0,chain:0,immune:0,hazard:3.6,angle:0,pattern:0,streak:0};
 foe.visible=true;foe.scale.setScalar(boss?1.28:elite?1.1:.94);wearBoss(region,boss||elite);
 duelZoom=boss?1.65:.46;combatMix=.83;eyeHeight=NaN;hero.position.copy(p);hero.position.z+=3;ren.rotation.y=PI;yaw=0;tilt=.225;foe.position.copy(p);foe.position.z-=3.1;
 $('enemy').textContent=optional?'The unburied':boss?bosses[region]:elite?['Salt executioner','Wreck diver','Orchard widow','Kiln master','Frost bailiff','Silent regent'][region]:'The watch of '+stageName(j);
 $('bossKeys').hidden=!boss;$('battle').hidden=false;$('art').textContent='';setScore(true);refresh()
}
function finishFight(win){
 let f=fight;if(!f)return;
 setScore(false);fight=null;lock=false;$('focusDot').hidden=true;foe.visible=false;clean();$('battle').hidden=true;
 if(!win){
 deaths++;storeState();
 page(provinces[region],'The river takes you','<p>'+stageName(f.j)+'</p>',[['Retry',()=>beginFight(f.j,f.optional)],['Withdraw',()=>{close();hero.position.copy(f.p);hero.position.z+=4}]]);
 return
 }
 ring(2);if(f.optional){collectVow();return}
 complete(f.j)
}
function impact(v,power,color){
 flashLight(v,color,power*344);shockwave=max(shockwave,power*5);hitStop=power>.08?.064:.037;shake=power;burst(v,27,color,2.3);tone(132,.15,.11,.32);tone(1794,.23,.062,.61);swish(.17,2130)
}
function wound(n){
 let f=fight;if(!f||f.immune>0||dodgeTime>.075||move?.ultimate&&move.progress<.84)return;
 f.immune=.49;f.life-=n*(prefs.armor===2?.87:1);f.streak=0;resetExchange();hitStun=.2;guard=0;move=null;queued='';strikeTime=0;
 impact(hero.position.clone().add(new V(0,1,0)),.155,0xff531d);
 $('blood').animate([{opacity:prefs.safe?.18:.78},{opacity:0}],470);if(f.life<=0)finishFight(false)
}
function harm(n,poise){
 let f=fight;if(!f)return;
 if(f.action==='stun')n*=1.51;
 else if(f.action==='brace'){n*=.22;poise*=1.7;tone(1017,.16,.062)}
 f.poise+=poise*(collected.has('vow5')?1.18:1);f.hp-=n;f.flash=.14;
 if(f.hp<=0){finishFight(true);return}
 if(f.poise>=100){
 f.poise=0;f.action='stun';f.age=1.58;f.chain=0;f.streak=0;clearZone();ring(0)
 }
}
function weapon(dt){
 stepCounter(dt);
 dodgeTime-=dt;guard-=dt;strikeTime-=dt;drawTime-=dt;chainTime-=dt;evadeLock-=dt;guardLock-=dt;
 if(move){
 move.progress=1-strikeTime/move.duration;
 if(move.ultimate)move.sign=move.progress>.39&&move.progress<.65?-1:1;
 if(strikeTime<=0)move=null
 }
 if(!move&&dodgeTime<=0&&guard<=0&&queued){let q=queued,b=queuedBeat;queued=queuedBeat='';attack(q,b)}
 if(!move&&guard<=0&&dodgeTime<=0)stam=min(100,stam+dt*(fight?30+(collected.has('vow4')?4:0):66))
}
function connect(){
 if(!move)return;let h=hero.position,f=fight,m=move;
 let beats=m.ultimate?cutBeats:[m.style==='drop'?.51:.39];
 if(m.hits>=beats.length||m.progress<beats[m.hits])return;
 m.hits++;m.ink=strokeInk(hitChain.count+1);slashFX(m);swish(.12,m.style==='thrust'?2345:m.heavy?572:1259);
 if(m.ultimate){flashLight(h,0x76dfff,37);shockwave=.82;burst(h,25,0x7bdcff,2)}
 if(!f){if(!trial)landedStroke();fieldCut(h,forward,m);return}
 let e=foe.position,relative=e.clone().sub(h);relative.y=0;
 let d=relative.length(),dot=relative.normalize().dot(forward),thrust=m.style==='thrust';
 if(d>(thrust?2.92:m.ultimate?3.86:2.55)||dot<(thrust?.78:m.style==='drop'?.66:m.ultimate?-.77:.19)){clearChain();return}
 landedStroke();
 let a=h.clone().lerp(e,.72);a.y+=1.31;
 if(m.heavy||m.ultimate){burst(e,19,0xa2e2fb,1.44);tone(84,.31,.156,.24)}
 if(f.action==='stun'){$('art').textContent='Riposte   /   '+m.title;tone(1478,.38,.071,.78)}
 impact(a,m.heavy?.096:.062,m.ink.getHex());
 resolve=min(100,resolve+(m.ultimate?0:9));f.streak++;
 let bonus=collected.has('vow2')&&m.heavy?1.09:1;
 harm(m.power*bonus,m.heavy?17:7)
}
const patterns=[
 ['cut','flurry','charge','sweep','feint'],
 ['wash','charge','flurry','wash','cut'],
 ['charge','feint','charge','flurry','sweep'],
 ['flurry','sweep','feint','charge','flurry'],
 ['frost','feint','wash','charge','frost'],
 ['feint','charge','frost','flurry','wash','sweep']
];
function windup(f,mode,duration){
 let e=foe.position,h=hero.position;
 f.action='wind';f.mode=mode;f.duration=f.age=duration||({cut:.71,flurry:.57,feint:1.04,charge:.78,sweep:.92,wash:.94,frost:.72}[mode])*(1.15-f.phase*.136);
 f.aim=h.clone().sub(e).setY(0).normalize();f.mark=h.clone();
 let v=f.mark,damage=20+region*1.25;
 if(mode==='sweep'||mode==='wash')zoneAttack(e,mode==='wash'?5.84:4.31,f.duration,damage+8,0,mode==='wash'?1.95:0);
 if(mode==='frost'||mode==='wash')for(let k=0;k<5;k++){
 let a=k*TAU/5+f.turn;zoneAttack(v.clone().add(new V(sin(a)*3.4,0,cos(a)*3.4)),1.67,.94,damage,.11*k)
 }
 if(mode==='frost')zoneAttack(v,2.25,.69,damage);
 if(mode==='charge')zoneAttack(v,1.47,f.duration+.52,damage);
 tone(mode==='feint'?187:257,.24,.033,1.67)
}
function combat(dt){
 let f=fight;if(!f)return;let e=foe.position,h=hero.position,p=f.p;
 let diffV=h.clone().sub(e).setY(0),d=diffV.length(),dir=d<.001?new V(-sin(foe.rotation.y),0,-cos(foe.rotation.y)):diffV.normalize();
 f.age-=dt;f.flash-=dt;f.immune-=dt;f.hazard-=dt;
 if(d<1.31&&dodgeTime<=0){h.addScaledVector(dir,1.31-d);collide(h)}
 let phase=f.boss?f.hp<f.max*.28?3:f.hp<f.max*.64?2:1:f.elite&&f.hp<f.max*.55?2:1;
 if(phase>f.phase){flashLight(foe.position,battleTint[region],44);shockwave=.69;f.phase=phase;f.action='ready';f.age=.6;f.chain=0;ring(0);zoneAttack(e,5.3,1.14,26);shake=.11}
 if(f.boss&&f.hazard<0&&f.action==='ready'){
 f.hazard=7.2-f.phase+sin(f.turn)*.7;
 let a=atan2(dir.x,dir.z);
 for(let i=0;i<region+2;i++){let u=a+(i%2?-1:1)*Math.ceil(i/2)*.73;zoneAttack(e.clone().add(new V(sin(u)*d,0,cos(u)*d)),1.51,1.06,18+region,i*.08)}
 }
 for(let i=hazards.length-1;i>=0;i--){
 let z=hazards[i];z.remaining-=dt;let a=1-z.remaining/z.time;
 z.o.visible=a>=0;z.o.material.uniforms.age.value=clamp(a);
 if(a>=1){discharge(z);let distH=dist(h.x,h.z,z.v);burst(z.o.position,17,0x50ccff,2.5);scene.remove(z.o);z.o.material.dispose();hazards.splice(i,1);
 if(distH<z.rad&&distH>z.inner&&air<.51)wound(z.dmg);if(!fight)return}
 }
 let action='Sword_Idle';
 if(f.action==='ready'){
 f.poise=max(0,f.poise-dt*3.5);foe.rotation.y=atan2(dir.x,dir.z);
 if(d>1.86){
 let sp=(f.boss?3.91:3.1)+.19*region+.32*f.phase;
 e.addScaledVector(dir,dt*sp);e.addScaledVector(new V(dir.z,0,-dir.x),dt*1.64*sin(clock*2));action=d>4?'Run':'Walk'
 }
 if(f.age<=0){
 if((f.boss||f.elite)&&f.streak>=3&&d<3.2){f.action='brace';f.age=.42;f.streak=0}
 else if(d<3.22||d<9&&f.boss||d<7&&f.elite){
 let pat=patterns[region],mode=f.boss?pat[f.turn%pat.length]:f.elite?pat[(f.turn+2)%pat.length]:f.turn%3===1?'flurry':'cut';f.turn++;
 if(d>3.49&&['cut','feint','flurry'].includes(mode))mode='charge';
 f.chain=mode==='flurry'?f.phase+(f.boss?1:0):0;windup(f,mode)
 }}
 }else if(f.action==='brace'){
 action='Sword_Block';if(f.age<=0)windup(f,'cut',.42)
 }else if(f.action==='wind'){
 action=f.mode==='charge'?'Crouch_Fwd_Loop':f.mode==='feint'&&f.age>.46?'Sword_Attack':'Sword_Block';
 foe.rotation.y=atan2(f.aim.x,f.aim.z);gleam.emissiveIntensity=1.2+5*pow(1-clamp(f.age/f.duration),2);
 if(f.mode==='charge'&&f.age<.19)e.lerp(f.mark.clone().addScaledVector(f.aim,-1.12),min(1,dt*19));
 if(f.age<=0){
 let mode=f.mode;f.action='rest';f.age=f.chain>0?.115:f.boss?.6-.069*f.phase:.81;
 swish(.18,850);let landed=d<3.28&&dir.dot(f.aim)>.04;
 if(mode==='charge'){
 let offset=h.clone().sub(e).setY(0);
 landed=offset.length()<2.4&&offset.normalize().dot(f.aim)>.18;
 }
 if(landed&&!['wash','sweep','frost'].includes(mode)&&dodgeTime<=.075){
 if(guard>0&&forward.dot(dir)<-.18){f.action='stun';f.age=.87;f.chain=0;stam=min(100,stam+26);resolve=min(100,resolve+25);guardLock=0;$('art').textContent='Deflection';tone(2360,.53,.069,.86);shockwave=.75;impact(h.clone().lerp(e,.5).add(new V(0,1.2,0)),.074,0xafffff);harm(19,36)}
 else wound((f.boss?24:f.elite?20:16)+region*1.68+f.phase*1.8);
 if(!fight)return
 }
 }
 }else{
 action=f.action==='stun'?'Hit_Chest':'Sword_Regular_A';gleam.emissiveIntensity=.8;
 if(f.age<=0){
 if(f.chain>0){f.chain--;windup(f,'cut',.35+.06*sin(f.turn+f.chain))}
 else {f.action='ready';f.age=f.boss?.13:.31}
 }}
 e.y=floor(e.x,e.z);echo.rotation.x=f.flash>0?-.13:0;halo.rotation.z+=dt*.7;enemyPose(action,dt);
 if(f.renderPhase!==f.phase||f.renderAction!==f.action||f.renderLife!==f.life){
 f.renderPhase=f.phase;f.renderAction=f.action;f.renderLife=f.life;
 $('phase').textContent='◆ '.repeat(f.phase);
 $('battle').style.setProperty('--sigil','#'+battleTint[region].toString(16).padStart(6,'0'));
 $('battle').dataset.phase=f.phase;$('battle').dataset.stun=f.action==='stun';
 $('battle').dataset.critical=f.life<f.maxLife*.29;}
 $('bossHp').style.width=100*f.hp/f.max+'%';$('guardHp').style.width=f.poise+'%';$('health').style.width=100*f.life/f.maxLife+'%';$('will').style.width=resolve+'%';$('breath').style.width=stam+'%'
}
