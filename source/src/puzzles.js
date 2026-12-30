// Generate every trial from a valid configuration. Accept any solution satisfying its visible rules.
function makeBoard(type,id,round){
 let seed=13+919*id+round*3145,random=()=>((seed=seed*16807%2147483647)/2147483647),int=n=>Math.floor(random()*n);
 function array(n,f){return Array.from({length:n},(_,i)=>f(i))}
 function shuffle(a){for(let i=a.length-1;i;i--){let j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 let depth=Math.floor(id/10),hard=round+Number(depth>2);
 let n=({N:6+hard,O:5+hard,T:4+Number(hard>0),Q:7+hard,S:3+Number(hard>0),L:5+Number(hard>0),C:4+Number(hard>1)})[type];
 let ids=array(n*n,i=>i),zero=ids.map(()=>0),row=i=>Math.floor(i/n),col=i=>i%n,rows=array(n,j=>ids.filter(i=>row(i)===j)),cols=array(n,j=>ids.filter(i=>col(i)===j)),lines=[...rows,...cols],moves=[-n,1,n,-1];
 let beside=(i,j)=>j>=0&&j<n*n&&abs(row(i)-row(j))+abs(col(i)-col(j))===1;
 let nbs=i=>moves.map(d=>d+i).filter(j=>beside(i,j)),same=(a,b)=>a.every((x,i)=>x===b[i]);
 let s={type,n,b:zero.slice(),html:i=>s.b[i]||'',extras:[],reset:null},b=s.b;
 if(type==='N'){
 let a=ids.map(()=>Number(random()<.57));
 function runs(m,l){return (l.map(i=>m[i]===1?'1':' ').join('').trim().match(/1+/g)||[]).map(x=>x.length).join(' ')||'0'}
 Object.assign(s,{title:'Ink in snow',rules:'Fill the grid. Each number counts a solid run, in order, with a gap between runs. Tap again to mark an empty cell.',html:i=>['','◆','×'][b[i]],tap:i=>b[i]=(b[i]+1)%3,win:()=>lines.every(l=>runs(b,l)===runs(a,l)),left:rows.map(l=>runs(a,l)),top:cols.map(l=>runs(a,l)),answer:a})
 }else if(type==='O'){
 let a=zero.slice(),seen=new Set([0]),fringe=[0];
 while(fringe.length){
 let i=fringe[fringe.length-1],opts=nbs(i).filter(j=>!seen.has(j));if(!opts.length){fringe.pop();continue}
 let j=opts[int(opts.length)],d=moves.indexOf(j-i);a[i]|=1<<d;a[j]|=1<<((d+2)%4);seen.add(j);fringe.push(j)
 }
 let spin=x=>(x*2)%16+(x>>3);a.forEach((v,i)=>{b[i]=v;for(let j=int(4);j;j--)b[i]=spin(b[i])});
 Object.assign(s,{answer:a,title:'Veins of ice',rules:'Turn the pieces until every line joins the same network. No loose ends.',tap:i=>b[i]=spin(b[i]),html:i=>'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="3"/>'+[[20,0],[40,20],[20,40],[0,20]].map(([x,y],k)=>b[i]&(1<<k)?'<path d="M20 20L'+x+' '+y+'"/>':'').join('')+'</svg>',win:()=>{
 let v=new Set([0]);for(let i of v)for(let k=0;k<4;k++)if(b[i]&(1<<k)){let j=i+moves[k];if(!beside(i,j)||!(b[j]&(1<<((k+2)%4))))return false;v.add(j)}return v.size===n*n
 }})
 }else if(type==='T'){
 let rand=()=>shuffle(array(n,i=>i)),x=rand(),y=rand(),z=rand(),a=ids.map(i=>z[(x[row(i)]+y[col(i)])%n]+1);
 let sight=(grid,line)=>{let m=0,count=0;for(let i of line)if(grid[i]>m){count++;m=grid[i]}return count};
 let both=lines.concat(lines.map(l=>l.slice().reverse())),clues=both.map(l=>sight(a,l));
 let fixed=shuffle(ids.slice()).slice(0,n-1-hard);for(let i of fixed)b[i]=a[i];
 Object.assign(s,{answer:a,title:'Watchtowers',rules:'Each row and column contains heights 1 to '+n+' once each. Edge numbers count visible towers from that direction. Taller towers hide shorter ones.',fixed,tap:i=>{if(!fixed.includes(i))b[i]=(b[i]+1)%(n+1)},left:clues.slice(0,n),top:clues.slice(n,n*2),right:clues.slice(2*n,3*n),bottom:clues.slice(3*n),win:()=>lines.every(l=>l.every(i=>b[i])&&new Set(l.map(i=>b[i])).size===n)&&both.every((l,i)=>sight(b,l)===clues[i])})
 }else if(type==='Q'){
 let a=[];
 function safe(i,j){return col(i)!==col(j)&&row(i)!==row(j)&&abs(row(i)-row(j))!==abs(col(i)-col(j))}
 function rec(k){if(k===n)return true;for(let i of shuffle(rows[k].slice()))if(a.every(j=>safe(i,j))){a.push(i);if(rec(k+1))return true;a.pop()}return false}rec(0);
 let rocks=ids.filter(i=>!a.includes(i)&&random()<.23);b[a[0]]=1;
 Object.assign(s,{answer:ids.map(i=>Number(a.includes(i))),title:'The silent court',rules:'Place '+n+' crowns. No two can share a row, column or diagonal. Stone cells block placement only.',fixed:[a[0]],tap:i=>{if(!rocks.includes(i)&&i!==a[0])b[i]^=1},html:i=>rocks.includes(i)?'▪':b[i]?'♛':'',win:()=>{let pos=ids.filter(i=>b[i]);return pos.length===n&&pos.every(i=>pos.every(j=>i===j||safe(i,j)))}})
 }else if(type==='L'){
 function flip(i){for(let k of [i,...nbs(i)])b[k]^=1}
 for(let i of shuffle(ids.slice()).slice(0,11+hard*4))flip(i);
 Object.assign(s,{title:'The black sun',rules:'Extinguish every sun. A touch reverses the chosen tile and its orthogonal neighbors.',html:i=>b[i]?'☀':'·',tap:flip,win:()=>b.every(v=>!v)})
 }else if(type==='S'){
 let a=ids.map(i=>(i+1)%(n*n));b.splice(0,b.length,...a);
 let old=-1;function tap(i){let j=b.indexOf(0);if(beside(i,j)){[b[i],b[j]]=[b[j],b[i]];old=j}}
 for(let k=0;k<29+hard*17;k++){let l=nbs(b.indexOf(0)).filter(i=>i!==old);tap(l[int(l.length)])}
 Object.assign(s,{title:'A broken calendar',rules:'Slide the dates into ascending reading order. Leave the last space open.',tap,win:()=>same(a,b)})
 }else if(type==='C'){
 let a=shuffle(array(7,i=>i+1)).slice(0,n);b.length=n;b.fill(1);
 Object.assign(s,{answer:a,title:'The salt cipher',rules:'A seal has '+n+' distinct digits from 1 to 7. Test a pattern. Gold counts exact matches. Silver counts correct digits in other positions.',log:[],tap:i=>b[i]=1+b[i]%7,submit:()=>{
 let exact=b.filter((x,i)=>x===a[i]).length,part=[...new Set(b)].filter(x=>a.includes(x)).length-exact;
 s.log.push([b.join('  '),exact,part])
 },win:()=>same(a,b)})
 }
 return s
}
let board=null;
function puzzle(j,reset=false){
 let id=gateID(j),type=routeTypes[region][j],data=state[id]??={round:0},s=board=makeBoard(type,id,data.round);
 if(reset){delete data.b;delete data.log}
 if(data.b){s.b.splice(0,s.b.length,...data.b);if(s.log)s.log=data.log||[]}
 let n=s.n;
 page(stageName(j)+'  /  '+(data.round+1)+' of 2',s.title,'<p class="rules">'+s.rules+'</p><div id="matrix"></div><div id="attempts"></div>',[...(s.submit?[['Test seal',()=>{s.submit();turnBoard(true)}]]:[]),['Reset board',()=>puzzle(j,true)],['Leave',close]]);
 function turnBoard(check){
 data.b=s.b.slice();if(s.log)data.log=s.log;storeState();
 if(check&&s.win()){
 ring(1);delete data.b;delete data.log;data.round++;
 if(data.round===2){delete state[id];close();complete(j)}else puzzle(j);return
 }
 let m=$('matrix');m.replaceChildren();m.style.setProperty('--n',n);
 m.style.gridTemplateColumns=(s.left?'auto ':'')+'repeat('+n+',1fr)'+(s.right?' auto':'');
 function edge(v,vertical=false){let t=document.createElement('span');t.innerText=vertical?String(v).replaceAll(' ','\n'):v;m.append(t)}
 if(s.top){edge('');s.top.forEach(v=>edge(v,true));if(s.right)edge('')}
 s.b.forEach((v,i)=>{
 let r=Math.floor(i/n);if(!(i%n)&&s.left)edge(s.left[r]);
 let a=document.createElement('button');a.innerHTML=s.html(i);a.className= s.fixed?.includes(i)?'fixed':type==='N'&&v===1?'ink':type==='O'?'pipe':'';
 a.onclick=()=>{s.tap(i);tone(375+i*8,.095,.032);turnBoard(!s.submit)};m.append(a);
 if(i%n===n-1&&s.right)edge(s.right[r])
 });
 if(s.bottom){edge('');s.bottom.forEach(v=>edge(v))}
 if(s.log)$('attempts').innerHTML=s.log.slice().reverse().map(([a,b,c])=>'<div>'+a+' &nbsp; <b>◆ '+b+'</b> &nbsp; ◇ '+c+'</div>').join('')
 }
 turnBoard(false)
}
// Physical trials use the same attack volumes and aim as live duels.
let trial=null;
const targets=Array.from({length:7},()=>{
 let g=group(scene),v=mesh(g,prism,ice,0,1.01,0);v.scale.set(.27,1.41,.27);let m=mesh(g,ringG,hot,0,1.3,0);m.scale.setScalar(.65);g.visible=false;return g
});
function stopTrial(){trial=null;for(let v of targets){v.rotation.set(0,0,0);v.scale.setScalar(1)}targets.forEach(t=>t.visible=false);$('trial').hidden=true}
function startTrial(j){
 let t=routeTypes[region][j],memory=t==='I';
 page(stageName(j),memory?'The bell choir':'Reed harvest','<p>'+(memory?'Watch the chimes. Cut them in the same order. Three phrases.':'Cut every moving crystal before the last bell. Three rounds.')+'</p>',[['Begin',()=>{close();clean();trial={j,memory,round:0};startRound()}],['Leave',close]])
}
function startRound(){
 let a=trial,p=place(a.j);a.p=p;a.age=0;a.note=-1;a.seq=[];a.step=0;a.count=a.memory?5:5+a.round;
 for(let i=0;i<4+a.round+Math.floor(region/2);i++)a.seq.push(Math.floor(r(0,5)));
 targets.forEach((g,i)=>{g.visible=i<a.count;g.children[1].material=hot});
 $('trial').hidden=false;hero.position.copy(p);hero.position.z+=a.memory?6.2:1;yaw=0;tilt=.31;
 // Aim and render at this round's targets even before the next physics step.
 trialTick(0)
}
function trialTick(dt){
 if(trial.side){sideTick(dt);return}
 let a=trial;a.age+=dt;
 if(hero.position.distanceTo(a.p)>21){stopTrial();return}
 let i=Math.floor((a.age-.7)/.83),showing=a.memory&&i<a.seq.length;
 $('trial').textContent=(a.round+1)+' / 3     '+(a.memory?(showing?'♪':'◆ '.repeat(a.step)):Math.ceil(16-a.age)+' s');
 for(let [k,v] of targets.entries()){
 if(!v.visible)continue;
 let angle=k*TAU/a.count+a.age*.29,rad=4+.83*cos(2*angle+a.age);
 let x=a.p.x+(a.memory?(k-2)*2.16:sin(angle)*rad),z=a.p.z+(a.memory?-1.4+abs(k-2)*.41:cos(angle)*rad);
 v.position.set(x,floor(x,z),z);let lit=showing&&k===a.seq[i]&&wrap(a.age-.7,.83)<.54;
 v.children[1].material=lit?cold:hot;v.scale.setScalar(lit?1.4:1);
 if(lit&&a.note!==i){ringNote(k);a.note=i}
 }
 if(!a.memory&&a.age>16)trialFail()
}
function ringNote(i){tone(340*pow(1.18,i),.81,.12)}
function trialFail(){let j=trial.j;stopTrial();startTrial(j)}
function fieldCut(h,dir,m){
 if(!trial)return;let a=trial;if(a.side){sideStrike(m);return}if(a.memory&&a.age<.7+.83*a.seq.length)return;
 let k=targets.map((v,i)=>[v,i,v.position.clone().sub(h).setY(0)]).filter(([v,i,d])=>v.visible&&d.length()<2.72&&d.clone().normalize().dot(dir)>.27).sort((x,y)=>x[2].length()-y[2].length())[0]?.[1];
 if(k===undefined)return;
 let v=targets[k];ringNote(k);burst(v.position,18,0x81dfff,2);
 if(a.memory&&k!==a.seq[a.step]){trialFail();return}
 if(!a.memory)v.visible=false;
 if(++a.step===(a.memory?a.seq.length:a.count)){
 if(++a.round===3){stopTrial();complete(a.j)}else{a.note=-1;startRound()}
 }
}
const tasks={
 1:['Catch the embers','Run through all seven moving embers before they vanish.'],
 3:['The bell guard','Deflect five falling bells before they reach the ground.'],
 5:['The trial of air','Touch five suspended shards while airborne.'],
 7:['A quiet blade','Stand in the circle. Make a single cut when the seal turns blue. Three draws.'],
 9:['Broken constellations','Cut the blue shards with light attacks and the gold shards with heavy attacks.']
};
function offerTrial(j){
 let [name,text]=tasks[j];
 page(stageName(j),name,'<p>'+text+'</p>',[['Accept',()=>{
 close();clean();let p=sidePlace(j);
 trial={j,side:true,p,age:0,score:0,cycle:r(1.4,3.4),last:0,seen:-1};
 hero.position.copy(p);yaw=0;tilt=.34;
 targets.forEach((v,k)=>{v.visible=(j===3||j===7)?!k:true;v.children[1].material=k%2?hot:cold});
 $('trial').hidden=false
 }],['Leave',close]])
}
function trialEnd(win){
 let j=trial.j;stopTrial();if(win){ring(2);side(j,true)}else offerTrial(j)
}
function countTrial(i,n){
 if(i>=0){let v=targets[i];v.visible=false;burst(v.position,19,0xffc77e,1.68)}
 ringNote(trial.score++);if(trial.score===n)trialEnd(true)
}
function sideTick(dt){
 let a=trial,h=hero.position,j=a.j;a.age+=dt;
 if(dist(h.x,h.z,a.p)>16){stopTrial();return}
 let t=a.age;
 $('trial').textContent=tasks[j][0]+'   ·   '+a.score+(j!==7&&j!==3?'   /   '+Math.ceil(35-t)+' s':'');
 if(j!==7&&j!==3&&t>35){trialEnd(false);return}
 for(let [i,v] of targets.entries()){
 if(!v.visible)continue;
 let angle=i*TAU/7+(j===1?t*.53:0),d=j===7?1.9:j===3?1.3:4+1.41*sin(t*1.6+i);
 if(j===5||j===9)d=4.64;
 let x=a.p.x+sin(angle)*d,z=a.p.z-cos(angle)*d;
 v.position.set(x,floor(x,z),z);
 if(j===1||j===5){v.scale.setScalar(.4);v.position.y+=j===5?1.32:.32;
 if(dist(h.x,h.z,v)<1.1&&(j===1||air>.46)){countTrial(i,j===5?5:7);if(!trial)return}}
 else if(j===3){
 let cycle=1.6-.067*region,k=Math.floor(t/cycle),s=t/cycle-k;v.position.y+=6.4-7*s;
 v.children[1].material=s>.78?cold:hot;
 if(s>.886&&k!==a.seen){a.seen=k;if(guard<=0||dist(h.x,h.z,v)>2.5){trialEnd(false);return}countTrial(-1,5);if(!trial)return}
 }else if(j===7){
 v.children[1].material=t>a.cycle?cold:hot;if(t>a.cycle+.63-region*.028){trialEnd(false);return}
 }}
}
function sideStrike(m){
 let a=trial,h=hero.position;if(a.j===7){
 if(a.age<a.cycle||dist(h.x,h.z,targets[0].position)>2.6){trialEnd(false);return}
 countTrial(-1,3);a.cycle=a.age+r(1.27,3.51)
 }else if(a.j===9){
 for(let [i,v] of targets.entries())if(v.visible&&dist(h.x,h.z,v.position)<2.51&&v.position.clone().sub(h).normalize().dot(forward)>.24){
 if(m.heavy!==!!(i%2)){trialEnd(false);return}countTrial(i,7);return}
 }}
