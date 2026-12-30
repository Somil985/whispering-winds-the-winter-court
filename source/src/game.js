const intro=new Audio(url('assets/prologue.mp3')),score=new Audio(url('assets/duel.mp3'));score.loop=true;score.preload='none';
const speakers={R:'Ren',M:'Mei',K:'The keeper',A:'Aya',U:'Ume'};
function setScore(on){if(on&&prefs.volume){score.currentTime=fight?.boss?0:17;score.volume=prefs.volume*.41;score.play().catch(()=>{})}else score.pause()}
let spoken=null,actTime=0;
function say(who,line){
 if(!prefs.voice||!window.speechSynthesis||!prefs.volume)return;
 let speech=window.speechSynthesis;spoken=null;speech.cancel();
 let u=new SpeechSynthesisUtterance(line.replaceAll('Mei','May').replaceAll('Ren','Wren'));
 let voices=speech.getVoices().filter(v=>/^en/i.test(v.lang));
 let pattern={M:/Samantha|Zira|Karen|woman|female/i,A:/Serena|Victoria|Moira|female/i,R:/Alex|Daniel|David|Tom|male/i,K:/Fred|Rishi|Arthur|George/i,U:/Ava|Tessa|Fiona/i}[who];
 u.voice=voices.find(v=>pattern?.test(v.name))||voices['RMAKU'.indexOf(who)%voices.length]||null;
 u.lang=u.voice?.lang||'en-US';u.volume=prefs.volume;
 u.pitch={R:.89,M:1.14,K:.71,A:.96,U:1.02}[who]||1;u.rate=who==='K'?.89:.97;
 spoken=u;u.onend=u.onerror=()=>{if(spoken===u)spoken=null};
 try{speech.speak(u)}catch{spoken=null}
}
function sceneStart(title,text,after,opening=false,j=0){
 cutReset();clearGait();air=dy=0;resetExchange();dimCuts();move=null;strikeTime=0;guard=dodgeTime=0;ribbons=[];trailMesh.visible=false;clear();paused=false;document.exitPointerLock?.();$('layer').hidden=true;$('hud').hidden=true;$('film').hidden=false;
 movie={title,lines:text.split('|'),i:-1,t:0,age:0,after,opening,j,base:hero.position.clone(),original:ren.rotation.y};
 hero.position.y=floor(hero.position.x,hero.position.z);vel.setScalar(0);ren.rotation.y=PI;drawTime=0;
 $('sceneTitle').textContent=title;$('caption').textContent='';$('person').textContent='';
 if(opening){intro.currentTime=0;intro.volume=prefs.voice?prefs.volume:0;intro.play().catch(()=>{})}else nextLine();
 movieFrame(0)
}
function nextLine(){
 let m=movie;if(!m)return;
 if(m.opening){endFilm();return}
 let str=m.lines[++m.i];if(!str){endFilm();return}
 let who=str[0],line=str.slice(2);
 m.who=who;m.duration=max(3.4,line.split(' ').length*.427+.95);m.age=0;
 $('person').textContent=speakers[who]||'';$('caption').textContent=line;say(who,line)
}
function endFilm(){
 let m=movie;if(!m)return;
 cutReset();clearCast();memorySet.visible=false;intro.pause();spoken=null;window.speechSynthesis?.cancel();if(m.hold)window.speechSynthesis?.resume();movie=null;foe.visible=false;gaze=0;lookAcross=0;
 $('film').hidden=true;$('hud').hidden=false;ren.rotation.y=m.original;clear();camera(.1);m.after()
}
function movieFrame(dt){
 let m=movie,h=m.base;if(m.hold)return;m.t+=dt;m.age+=dt;
 if(m.opening){
 if(!intro.paused&&intro.currentTime>.02)m.t=intro.currentTime;
 if(m.t>58.73||intro.ended){endFilm();return}
 let j=prologue.findIndex(x=>x.end+.42>=m.t),l=prologue[j];
 if(l&&j!==m.i){m.i=j;m.age=0;m.duration=l.end-l.start+.76;$('person').textContent='Aya';$('caption').textContent=l.text}
 }else if(m.age>m.duration&&(!spoken||m.age>m.duration+3.5)){nextLine();if(!movie)return}
 let b=clamp(m.age/(m.duration||6)),u=smooth(0,1,b),a=m.opening?[0,4,1,5,3,0,6,2,7][m.i]:[2,4,1,6,5,3,7,0][(m.j*3+m.i+region)%8];
 let x=h.x,y=h.y,z=h.z,t=m.t,d=m.opening?1:-1;
 let pos=cam.position,look=new V(x,y+1.37,z);
 let show=!m.opening&&(m.who==='K'||m.j===9);
 foe.visible=show;
 if(show){foe.scale.setScalar(1.04);foe.position.set(x+1.53,y,z-3.8);foe.rotation.y=-.38;wearBoss(region,true);enemyPose('Idle_Talking_Loop',dt);look.lerp(foe.position.clone().add(new V(0,1.66,0)),.41)}
 switch(a){
 case 0:pos.set(x+2.2-4.7*u,y+5.95-u*2.9,z+6.2-u*2);look.z-=5;break;
 case 1:pos.set(x+1.7-u*.88,y+1.76+u*.17,z-2.1);look.y=y+1.68;break;
 case 2:pos.set(x-1.57+u*.61,y+1.66,z+1.82+u*.6);look.z-=show?2:10;look.y+=.73;break;
 case 3:pos.set(x-2.7+u*4.8,y+.74+u*.61,z+3.33);look.y+=.26;break;
 case 4:pos.set(x-2.18,y+2.82,z-6.37+u*1.9);look.y-=.29;break;
 case 5:pos.set(x+2.8+.37*u,y+.5+u*.72,z-3.3);look.set(x,y+2.71,z-11);break;
 case 6:pos.set(x-1.15+u*.68,y+1.76,z-1.84-.45*u);look.y=y+1.65;break;
 default:pos.set(x+sin(t*.14)*.81,y+1.84+u*.6,z+3.68+u*1.7);look.z-=.4;
 }
 clearCast();memorySet.visible=false;raisedPaper.visible=false;scriptLight.intensity=0;filmCut(m,b);
 if(prefs.cinema&&(m.opening&&[1,2,5].includes(m.i)||!m.opening&&/paper boat|the water|a boat|the bridge/i.test($('caption').textContent)&&m.i%2===0)){memoryShot(h,u,m.i,t);frameRiver()}
 else {frameCast(m,h,look,pos,u,dt,show);frameDrama(m,h,look,pos,u,show);cam.lookAt(look);cam.updateMatrixWorld()}
 finishLens(m,u);animate(dt,0,m.who==='R'?'Idle_Talking_Loop':'Idle')
}
let saveOK=true,saveClock=0,toastClock=0;
function snapshot(){let h=hero.position;return {region,prefs,q:quality,time:elapsed,deaths,clear:[...cleared],items:[...collected],tales:[...tales],choices:decisions,destination:manualMark,state,seen:[...seen],pos:[h.x,h.z,yaw,tilt],end:finale}}
function storeState(){
 if(!started)return;
 try{localStorage.setItem(SAVE,JSON.stringify(snapshot()));saveOK=true}catch{saveOK=false}
 saveClock=6
}
function toast(text){$('toast').textContent=text;$('toast').hidden=false;toastClock=3.2}
function complete(j){
 let id=gateID(j);if(cleared.has(id))return;
 cleared.add(id);storeState();refresh();ring(2);
 sceneStart(stageName(j),script[region][j],()=>{seen.add(id);storeState();if(j===9)court()},false,j)
}
function court(){
 if(region===5){
 let actions=[['Ring the bell',()=>endStory('ash')],['Cut the rope',()=>endStory('ice')]];
 if(Object.values(decisions).filter(x=>x===0).length>=3||collected.size>=19)actions.push(['Deliver the letters',()=>endStory('dawn')]);
 page('The winter court','One more trip','<p>Mei opens her hand. There is a paper boat inside it.</p>',actions);return
 }
 if(decisions[region]!==undefined)return;
 let v=vows[region];page(v[0],'A name on the page','<p>Ume holds out her brush.</p>',[0,1].map(k=>[v[1+k],()=>{decisions[region]=k;storeState();close();toast(v[3+k])}]))
}
function endStory(k){
 close();finale=k;storeState();
 sceneStart('Whispering Winds',outcomes[k],()=>page('The winter court',['The far bank','The ice road','Room for one more'][['ash','ice','dawn'].indexOf(k)],'<p>Ren’s journey took '+Math.floor(elapsed/60)+' minutes. The river took him '+deaths+' times.</p>',[['Walk the roads',atlas],['Stay here',close]]),false,9)
}
function relocate(q,j=0){
 close();travelVeil();eyeHeight=NaN;stopTrial();clean();manualMark=null;region=q;let v=place(j,6);hero.position.copy(v);tilt=.13;yaw=0;ren.rotation.y=PI;
 prints.forEach(o=>o.visible=false);flecks.length=0;stream(true);refresh();storeState()
}
function collectVow(){collected.add('vow'+region);toast(['Flint charm','Heart charm','Steel charm','Mist charm','Wind charm','Court charm'][region]);storeState()}
const trinkets=['A burned ticket','A copper thimble','A rope fiber','An ivory comb','A chipped cup','A sparrow seal','A rusted key','A ferry token','A salt-stained ribbon','A shard of amber'];
const sideText=[
['A fisherman is mending a net with strands of his own hair. Every knot holds one name.','He knots a strand around your thumb. On the water, a lantern goes out.'],
['There is a shell in the ice. When you put it to your ear you hear a woman calling for her little boy.','You give his name to the sea. A wave breaks in the empty shell.'],
['An old woman trades you a jar of wind for an afternoon you have forgotten.','The wind slips out of the jar. Three paper birds fly south.'],
['A single coal is still alive inside a cold stove. A tiny handprint marks the door.','You open the door. The handprint moves from the clay to your skin.'],
['A letter to the keeper, withdrawn before delivery. The paper has been folded so often it has become soft as silk.','You finish the letter. There is room for just one word. Enough.'],
['A man in a traveling coat asks how long it has been since the last ferry. He is carrying a cake with a single candle.','You light the wick. He blows it out and heads home through the snow.']
];
function side(j,won=false){
 let id=gateID(j),key='branch'+id;
 if(j===8){if(!collected.has('vow'+region))beginFight(j,true);else toast('The unburied have gone.');return}
 if(j%2===0){let n=region*4+j/2;collected.add('garden'+n);storeState();stoneBoard(n);return}
 if(!won&&!collected.has(key)){offerTrial(j);return}
 let line=j===1?margins[region]:j===3?sideText[region][0]:j===5?fragments[region][(region+j)%4]:j===7?sideText[region][1]:margins[(region+1)%6];
 if(won){collected.add(key);storeState()}
 page('Off the road',archiveTitles[region],'<blockquote>'+line+'</blockquote>',[[collected.has(key)?'Close':'Keep the memory',()=>{collected.add(key);storeState();close();ring(0)}]])
}
function interact(){
 if(paused||movie||fight||trial||!active)return;
 let {j,key}=active,id=gateID(j),kind=routeTypes[region][j];
 if(key==='side'){side(j);return}
 if(key==='cache'){
 let k='cache'+id;if(collected.has(k)){toast('An empty offering bowl');return}
 collected.add(k);reachOffering(cachePlace(j));storeState();ring(1);toast(trinkets[(j+region)%10]);refresh();return
 }
 if(cleared.has(id)){
 if(key==='exit'&&j===9){
 if(!finale&&(region===5||decisions[region]===undefined)){court();return}
 if(region<5)relocate(region+1);else atlas()
 }else sceneStart(stageName(j),script[region][j],()=>{},false,j);
 }else if('DHB'.includes(kind))beginFight(j);
 else if('IF'.includes(kind))startTrial(j);else puzzle(j)
}
function refresh(){
 let h=hero.position,j=idxAt(h.z),label='',key=null;
 if($('skill').dataset.charged!==String(resolve>=100))$('skill').dataset.charged=resolve>=100;
 if($('place').textContent!==stageName(j))$('place').textContent=stageName(j);
 if($('province').textContent!==pointName(region))$('province').textContent=pointName(region);
 if(!fight&&!trial&&!movie){
 let progress=-h.z-160*j;
 if(abs(progress-126)<4.15&&dist(h.x,h.z,place(j))<4.15){key='altar';label=cleared.has(gateID(j))?'Remember':'DHB'.includes(routeTypes[region][j])?'Draw blade':'Touch seal'}
 if(abs(progress-68)<3.2&&!(j===8&&collected.has('vow'+region))&&dist(h.x,h.z,sidePlace(j))<3.2){key='side';label=j===8?'Draw blade':j%2===0?'Stone garden':collected.has('branch'+gateID(j))?'Listen':'Begin trial'}
 if(abs(progress-70)<2.3&&!collected.has('cache'+gateID(j))&&dist(h.x,h.z,cachePlace(j))<2.3){key='cache';label='Take offering'}
 if(j===9&&cleared.has(gateID(j))&&dist(h.x,h.z,place(j,146))<4.2){key='exit';label='Cross'}
 }
 active=key?{key,j}:null;if($('call').hidden!==!active)$('call').hidden=!active;if($('action').textContent!==label)$('action').textContent=label
}
