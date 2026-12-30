let ready=false,justLoaded=performance.now(),lagCount=0;
function init(){
 if(!modelReady||!foeMix||propReady<2&&performance.now()-justLoaded<8500){if(performance.now()-justLoaded>22000)$('loading').textContent='The character assets could not load. Reopen the extracted index.html in Chrome.';return}
 let q=region;region=0;hero.position.copy(place(0,6));ren.rotation.y=PI;
 stream(true);cam.position.set(-.42,2.07,-2.29);cam.lookAt(-1.41,1.38,-6.14);cam.updateMatrixWorld();
 titleCamera(0);animate(.033,0,'Idle');effects(.04);draw();$('loading').hidden=true;ready=true;region=q
}
function stepGame(dt){
 if(paused||document.hidden)return;
 if(movie){movieFrame(dt);return}
 saveClock-=dt;clock+=dt;if(hitStop>0){hitStop-=dt;return}
 weapon(dt);motion(dt);stream();connect();
 if(movie||paused)return;
 combat(dt);if(movie||paused)return;
 if(trial)trialTick(dt);
 if(toastClock>0&&(toastClock-=dt)<=0)$('toast').hidden=true;
 camera(dt);if(saveClock<0)storeState();refresh()
}
function loop(t){
 requestAnimationFrame(loop);
 if(!ready){init();prev=t;return}
 let delta=(t-prev)/1000;prev=t;
 if(started&&!movie?.hold&&!document.hidden&&(!paused||$('matrix')||$('gardenGrid')))elapsed+=clamp(delta,0,1);
 if(document.hidden||movie?.hold||paused&&(started||!$('layer').hidden))return;
 if(!started&&frame%2!==0){frame++;return}
 if(started&&prefs.adaptive&&delta>0){
 let threshold=touch?.038:.031;
 lagCount=clamp(lagCount+(delta>threshold?2:delta<.020?-1:0),-200,55);
 if(lagCount>=50&&res>.65){res=max(.64,res-.12);lagCount=0;size()}
 if(lagCount<=-190&&res<.999){res=min(1,res+.06);lagCount=0;size()}
 }
 let dt=clamp(delta,0,.1);time.value+=dt;frame++;
 if(!started){animate(dt,0,'Idle');titleCamera(dt)}
 else if(movie)movieFrame(dt);
 else for(let n=Math.ceil(dt/.01667);n>0;n--){stepGame(dt/n);dt-=dt/n;if(movie||paused)break}
 effects(clamp(delta,0,.095));draw()
}
requestAnimationFrame(loop);
