let started=false,lookId=null,stickId=null,lx,ly,cx,cy,tapStart=null,lastTap=null;
$('atlas').innerHTML=icon('map');$('seal').innerHTML=icon('crest');
function clear(){
 keys={};stickX=stickY=0;stickId=lookId=tapStart=lastTap=null;$('stick').firstChild.style.transform='none'
}
function close(){
 $('layer').hidden=true;$('page').replaceChildren();paused=!started;clear();prev=performance.now();
 if(started){$('hud').hidden=!!movie;canvas.focus();if(fight&&prefs.volume){score.volume=prefs.volume*.41;score.play().catch(()=>{})}refresh()}
}
function page(k,h,body,actions=[]){
 paused=true;document.exitPointerLock?.();score.pause();clear();$('layer').hidden=false;
 let e=$('page');e.dataset.kind=h;e.innerHTML='<small>'+k+'</small><h2>'+h+'</h2>'+body+'<div class="actions"></div>';
 for(let [label,fun] of actions){let b=document.createElement('button');b.innerHTML=label;b.onclick=fun;e.querySelector('.actions').append(b)}
 e.parentElement.scrollTop=0;storeState()
}
function controls(){
 page('Controls','Steel and silk','<div class="keys">'+[['WASD','Move'],['Shift / Z','Sprint / walk'],['Mouse / V / B','Look'],['Left / right click','Light / heavy'],['F / R','Light / heavy'],['Q / C','Dash / parry'],['X','Sword art'],['Space','Jump'],['E','Interact'],['G','Show or hide marker'],['N','Trail map'],['Middle click / Tab','Toggle focus'],['M / J','Atlas / journal'],['P / Esc','Pause']].map(([a,b])=>'<div><b>'+a+'</b><br>'+b+'</div>').join('')+'</div><p>Use G for a marker or open the minimap to pin a destination. Click the scene to capture the mouse. Press Alt to release it. If capture is unavailable, drag to look. On touch screens, swipe to look, double tap to focus and use the left stick to move.</p>',[['Settings',settings],['Close',close]])
}
function atlas(){
 if(fight||trial||movie)return;
 page('The six roads','Atlas','<p>Crossings opened · '+cleared.size+' / 60</p><div class="menu" id="roads"></div>',[['Journal',journal],['Close',close]]);
 provinces.forEach((name,i)=>{
 let e=document.createElement('button');e.innerHTML='<small>0'+(i+1)+'</small>'+name+'<span class="ticks">'+Array.from({length:10},(_,j)=>'<i class="'+(cleared.has(i*10+j)?'done':'')+'"></i>').join('')+'</span>';e.dataset.here=i===region;e.disabled=!(i===region||cleared.has(i*10)||i===0);
 e.onclick=()=>page('Known crossings',name,'<p>Travel to a place you have visited.</p>',[...titles[i].flatMap((s,j)=>cleared.has(i*10+j)||!j||cleared.has(i*10+j-1)?[[s,()=>relocate(i,j)]]:[]),['Return',atlas]]);$('roads').append(e)
 })
}
function journal(){
 if(fight||trial||movie)return;
 page('Mei’s record','Memories','<p>'+collected.size+' discoveries &nbsp; · &nbsp; '+tales.size+' gardens &nbsp; · &nbsp; '+deaths+' falls</p>'+Object.keys(decisions).map(k=>'<p>'+vows[k][3+decisions[k]]+'</p>').join(''),[['Inventory',inventory],['Stone gardens',archives],['Aya’s message',()=>{close();sceneStart('Paper boats','',()=>{},true)}],...provinces.flatMap((s,i)=>cleared.has(10*i)?[[s,()=>chapters(i)]]:[]),['Close',close]])
}
function chapters(i){
 page('Memories',provinces[i],'<p>'+margins[i]+'</p>',[...titles[i].flatMap((s,j)=>cleared.has(i*10+j)?[[s,()=>{close();sceneStart(s,script[i][j],()=>{},false,j)}]]:[]),['Return',journal]])
}
function pause(){
 if(movie||!started)return;
 if(paused){close();return}
 page('The winter court','Paused','<p>'+Math.floor(elapsed/60)+' min &nbsp; / &nbsp; '+(saveOK?'Local save':'Storage unavailable')+'</p>',[['Resume',close],['Settings',settings],['Controls',controls],['Attire',attire],...(fight?[['Withdraw',()=>{let p=fight.p;fight=null;lock=false;$('focusDot').hidden=true;clean();setScore(false);foe.visible=false;hero.position.copy(p);hero.position.z+=4;$('battle').hidden=true;close()}]]:trial?[['Leave trial',()=>{stopTrial();close()}]]:[['Trail map',openTrail],['Atlas',atlas],['Journal',journal]])])
}
function begin(fresh=false){
 if(fresh){
 saved=null;manualMark=null;region=elapsed=deaths=0;state={};decisions={};finale='';[cleared,collected,tales,seen].forEach(s=>s.clear())
 }
 let load=saved?.pos;started=true;sound();$('front').hidden=true;close();
 if(load){
 let [x,z,a,t]=load;hero.position.set(x,floor(x,z),z);yaw=a;tilt=t;ren.rotation.y=PI-a;stream(true);refresh();camera(.3);storeState()
 }else{
 relocate(0);sceneStart('Paper boats','',()=>{storeState()},true)
 }
}
$('start').textContent=saved?'Continue':'Begin story';$('fresh').hidden=!saved;
$('fresh').onclick=()=>page('New journey','Start over?','<p>Starting a new journey replaces this edition’s local save.</p>',[['Keep save',close],['Start over',()=>begin(true)]]);
$('start').onclick=()=>begin();$('settings').onclick=settings;$('pause').onclick=pause;$('back').onclick=close;$('atlas').onclick=atlas;$('journal').onclick=journal;
$('skip').onclick=e=>{e.stopPropagation();endFilm()};$('film').onclick=()=>{if(movie?.hold)holdScene();else if(movie&&!movie.opening)nextLine()};$('call').onclick=interact;
function jump(){if(!air&&!move&&dodgeTime<=0&&hitStun<=0){air=.01;dy=5.41}}
function focus(){if(fight){lock=!lock;$('focusDot').hidden=!lock}}
const commands={KeyF:()=>attack('L'),KeyR:()=>attack('H'),KeyQ:dash,KeyC:parry,KeyE:interact,KeyX:()=>attack('X'),Tab:focus,Space:jump,KeyG:toggleBeacon,KeyN:openTrail,KeyM:atlas,KeyJ:journal};
for(let [id,key] of Object.entries({hit:'KeyF',strong:'KeyR',roll:'KeyQ',parry:'KeyC',jump:'Space',skill:'KeyX'}))$(id).onpointerdown=e=>{e.preventDefault();commands[key]()};
addEventListener('keydown',e=>{
 let k=e.code;if(!started){if(k==='Escape')close();return}
 if(movie){if(!e.repeat){if(k==='Escape')endFilm();else if(k==='KeyP'||k==='Space'&&(movie.opening||movie.hold)){e.preventDefault();holdScene()}else if(!movie.hold&&['Enter','Space'].includes(k)&&!movie.opening)nextLine()}return}
 if(k==='KeyN'&&paused&&$('bigMap')){if(!e.repeat)close();return}if(k==='AltLeft'||k==='AltRight'){if(document.pointerLockElement===canvas){e.preventDefault();document.exitPointerLock?.()}return}if(k==='Escape'||k==='KeyP'){if(!e.repeat)pause();return}if(paused)return;
 keys[k]=true;if(commands[k]){e.preventDefault();if(!e.repeat)commands[k]()}
});
addEventListener('keyup',e=>keys[e.code]=false);
function look(dx,dy){
 let k=prefs.gain*(touch?.0055:.0033);
 yaw+=k*clamp(dx,-130,130)*(prefs.revX?-1:1);tilt=clamp(tilt+k*clamp(dy,-95,95)*(prefs.revY?-1:1),-.39,1.04)
}
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(paused||movie)return;
 e.preventDefault();sound();
 if(e.pointerType==='mouse'){
 if(document.pointerLockElement!==canvas)try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
 if(e.button===1)focus();else if(e.button===0||e.button===2)attack(e.button===2?'H':'L')
 }else if(fight){tapStart={id:e.pointerId,t:e.timeStamp,x:e.clientX,y:e.clientY}}
 if(!document.pointerLockElement){lookId=e.pointerId;lx=e.clientX;ly=e.clientY;try{canvas.setPointerCapture(lookId)}catch{}}
};
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!paused&&!movie)look(e.movementX,e.movementY)});
$('stick').onpointerdown=e=>{let v=$('stick').getBoundingClientRect();cx=v.x+v.width/2;cy=v.y+v.height/2;stickId=e.pointerId;$('stick').setPointerCapture(stickId);stickMotion(e)};
function stickMotion(e){let x=e.clientX-cx,y=e.clientY-cy,d=max(39,hypot(x,y));stickX=x/d;stickY=y/d;$('stick').firstChild.style.transform='translate('+stickX*31+'px,'+stickY*31+'px)'}
addEventListener('pointermove',e=>{
 if(paused||movie)return;
 if(tapStart?.id===e.pointerId&&hypot(e.clientX-tapStart.x,e.clientY-tapStart.y)>15)tapStart=lastTap=null;
 if(stickId===e.pointerId)stickMotion(e);
 if(lookId===e.pointerId&&!document.pointerLockElement){look(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY}
});
for(let n of ['pointerup','pointercancel'])addEventListener(n,e=>{
 if(e.pointerId===stickId){stickId=null;stickX=stickY=0;$('stick').firstChild.style.transform='none'}
 if(e.pointerId===tapStart?.id){
 let a=tapStart;tapStart=null;
 if(n==='pointerup'&&fight&&!paused&&!movie&&e.timeStamp-a.t<295&&hypot(e.clientX-a.x,e.clientY-a.y)<=15){
 if(lastTap&&e.timeStamp-lastTap.t<320&&hypot(a.x-lastTap.x,a.y-lastTap.y)<58){focus();lastTap=null}
 else lastTap={x:a.x,y:a.y,t:e.timeStamp}
 }else lastTap=null
 }
 if(e.pointerId===lookId)lookId=null
});
addEventListener('blur',clear);addEventListener('pagehide',storeState);
document.addEventListener('visibilitychange',()=>{if(document.hidden){storeState();if(!paused&&!movie)pause();intro.pause();window.speechSynthesis?.pause()}else if(!movie?.hold){if(movie?.opening)intro.play().catch(()=>{});window.speechSynthesis?.resume()}sound()})
function inventory(){
 let a=[...collected].filter(k=>k.startsWith('cache')).map(k=>{let i=+k.slice(5);return trinkets[(i%10+Math.floor(i/10))%10]});
 let charms=['Flint · initial resolve','Heart · vitality','Steel · heavy damage','Mist · dash recovery','Wind · stamina recovery','Court · posture damage'];
 page('Things carried','Inventory','<p>Maximum health from offerings &nbsp; +'+min(15,a.length)+'</p>'+bookItems(charms.filter((_,i)=>collected.has('vow'+i)))+bookItems([...new Set(a)].map(n=>n+' × '+a.filter(t=>t===n).length)),[['Journal',journal],['Close',close]])
}
