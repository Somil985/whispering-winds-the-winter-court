// A region has ten continuous passes. Only the strips around the camera stay resident.
const provinces=['Willowbrook','Jade Inlet','Golden Highlands','Cinderwood','Frostmoon Pass','Skyward Peaks'];
const bosses=['Aoi of the Weir','The Tide Reader','Lady of Tall Grass','The Lacquer Warden','White Antler','Keeper of the Last Wind'];
const titles=[
'The Bell in the Snow|Mill of Moths|Yew Steps|The Glass Warren|Kettle Row|The Ropewalk|Court of Offerings|Night Ferry|Cathedral of Ash|The Weir',
'Salt Stair|Hull of the Swan|Windlass Hall|Field of Oars|The Flooded Crypt|Shell Market|Grave of Sails|The Throat|Pearl Gate|High Water',
'The Watchfire|Hundred Roofs|Milk Hollow|Fox Teeth|Flags of the Lost|Swallow Rock|Black Plum|Steps of the Blind|The Wind Orchard|Court of Grass',
'Kiln Road|The Third Hand|Charred Scribes|The Copper Mine|Smokehouse|Orphans’ Choir|Red Library|Pyre Bridge|The Firing Line|The Glaze',
'Grave of Summer|Salt Mirror|The Lost Class|Winter Teeth|Hollow Stars|Knife Forest|The Petitioners|The Last Stove|The Witness Tree|White Tribunal',
'The Long Climb|Singing Fault|Seven Towers|The Fallen Belfry|The Narrow Sky|Hush|The Bellfoundry|Steps of Rain|Dawn Reservoir|The Winter Court'].map(s=>s.split('|'));
// pines, frozen galleries, sanctuaries, village, red grove, exposed ridges
const worlds=['0311340252','5130145112','5302543142','4341314252','0111543022','5152152422'];
const routeTypes=['DNOIFTSHQB','CTDLOSINHB','FTIDSQHCOB','SOLHNCIDTB','NFDCSOTIHB','ITQHOCLSNB'];
const pointName=i=>provinces[i],idxAt=z=>clamp(Math.floor(-z/160),0,9),kindAt=z=>+worlds[region][idxAt(z)];
const gateID=j=>region*10+j,stageName=j=>titles[region][j];
function road(z){
 let u=clamp(-z/160,0,10),i=Math.floor(u),a=u-i,k=i+region*10;
 let g=smooth(.08,.68,a);
 return 23*mix(sin(k*2.3),sin((k+1)*2.3),g)+sin(g*TAU)*10*cos(k*5.2)
}
function fork(z){let v=(-z%160)/160;return 35*smooth(.05,.38,v)*(1-smooth(.5,.74,v))}
function paths(x,z){let a=abs(x-road(z));return min(a,abs(a-fork(z))+.64)}
function stoneAt(x,z){
 let i=idxAt(z),u=-z-160*i,k=kindAt(z),w=abs(x-road(z));
 return (k===2||k===1)?w<57:u>108&&u<154&&w<16||u<23&&w<7||k===5&&w<4
}
function rawLand(x,z){
 let i=idxAt(z),v=clamp((-z-i*160)/160),k=i+region*10,d=abs(x-road(z)),a=smooth(.07,.67,v),b=sin(PI*a);
 let tilt=7.6*(a+i)+4*mix(sin(k*3.4),sin((k+1)*3.4),a),hills=sin(x*.12+z*.084)*1.61+sin(z*.27)*.37+.7*sin(x*.29-z*.09);
 return tilt+b*(hills*(.26+.74*smooth(2,13,paths(x,z)))+sin(x*.91+z*.6)*.053)+smooth(44,77,d)*(12+sin(z*.084)*6)
}
function river(j){return ('03'.includes(worlds[region][j])||region===1&&j%3===0||region===4&&j===7)&&j!==9}
function bankLine(j,x){return -160*j-43+2.1*sin(.121*x+region*2+j)}
function bankY(j){return rawLand(road(-160*j-43),-160*j-43)}
function iceHere(x,z){let j=idxAt(z);return river(j)&&abs(z-bankLine(j,x))<4.4&&abs(x-road(z))>2.05}
function land(x,z){
 let y=rawLand(x,z),j=idxAt(z);
 if(!river(j)||abs(z+160*j+43)>15)return y;
 let d=abs(z-bankLine(j,x));
 return mix(bankY(j)-.31+.42*smooth(3.95,5.95,d),y,smooth(6,12,d))
}
function deckHeight(x,z){
 let j=idxAt(z),a=abs(z-bankLine(j,x));
 if(!river(j)||a>6.5)return -999;
 let b=bankY(j),w=abs(x-road(z));
 return w<2.1&&abs(z+160*j+43)<6.5?b+.14+.125*cos((z+160*j+43)*.24):a<4.66?b-.045:-999
}
function floor(x,z){let b=land(x,z);return max(deckHeight(x,z),b+(stoneAt(x,z)?.033+.014*sin(Math.floor(x/1.5)*7+Math.floor(z/1.1)*4.7):0))}
function place(j,d=126,offset=0){let z=-160*j-d,x=road(z)+offset;return new V(x,floor(x,z),z)}
// Packed height and roughness atlas, with chipped chamfers and recessed joins
function paving(){
 let N=768,data=new Uint8Array(N*N*4),clay=data.slice();
 function frac(a){return a-Math.floor(a)}
 let hash=(x,y)=>frac(sin(93.41*x+47.34*y)*43758.18);
 function noise(x,y,n){let a=Math.floor(x*n),b=Math.floor(y*n),f=smooth(0,1,frac(x*n)),g=smooth(0,1,frac(y*n));
 return mix(mix(hash(a,b),hash((a+1)%n,b),f),mix(hash(a,(b+1)%n),hash((a+1)%n,(b+1)%n),f),g)}
 for(let i=0;i<N*N;i++){
 let x=i%N/N,y=Math.floor(i/N)/N,f=hash(i,6),grain=noise(x,y,88),m=noise(x,y,6)*.6+noise(x,y,24)*.27+.13*grain;
 let row=Math.floor(y*6),a=x*5+row%2*.5,rock=hash(Math.floor(a)%5,row),u=abs(frac(a)-.5),v=abs(frac(y*6)-.5);
 let gap=min(.5-u,.5-v,.956-u-v)+.033*(grain-.5)+.008*(f-.5),edge=smooth(.008,.047,gap),top=smooth(.016,.08,gap),mud=smooth(.44,.68,m),value=(.46+.34*rock+.15*grain+.14*f-.4*mud)*(.25+.75*edge);
 let height=clamp(.29*edge+.29*top+.13*m+.08*grain+.04*f+.12*rock);
 data.set([value*189,value*201,value*211,255],i*4);clay.set([255*height,255*clamp(.19+.5*mud+.18*grain+.068*f),0,255],i*4)
 }
 function texel(a,s){let t=new T.DataTexture(a,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
 return [texel(data,true),texel(clay)]
}
const [slab,relief]=paving();
const groundMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:slab,roughnessMap:relief,bumpMap:relief,roughness:.95,bumpScale:.22,metalness:.075});
groundMat.onBeforeCompile=s=>{
 s.uniforms.frostLevel=frostLevel;
 s.uniforms.earth={value:dirt};s.uniforms.frost={value:soil};
 s.fragmentShader='uniform float frostLevel; uniform sampler2D earth,frost;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec3 crumbs=texture2D(earth,vMapUv*2.9).rgb;
 float soil=texture2D(frost,vMapUv*1.36).r;
 float grain=texture2D(frost,vMapUv*8.35).g;
 float pool=texture2D(earth,vMapUv*.53).r;
 float path=clamp(vColor.g*1.4+(soil-.3)*.61+crumbs.g*1.2-.18,0.,1.);
 float frostDust=smoothstep(.23,.72,soil*.51+grain*.25+pool*.64+frostLevel*.44);
 vec3 snowColor=vec3(.69,.82,.93)*(.82+grain*.47+soil*.28);
 vec3 base=mix(snowColor,vec3(.041,.034,.032)+crumbs*.78+vec3(.05)*grain,path);
 vec3 stoneTint=texture2D(map,vMapUv).rgb*(.68+.42*pool+.34*grain);
 stoneTint=mix(stoneTint,snowColor,.36*frostDust);
 diffuseColor.rgb*=mix(base,stoneTint,vColor.r)*vColor.b;`).replace('#include <color_fragment>','')
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(.83-.39*path-.08*grain,clamp(texture2D(roughnessMap,vMapUv).g+grain*.06-pool*.44,.19,.83),vColor.r);`)
 .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd(),','mix(vec2(dFdx(soil+grain*.29),dFdy(soil+grain*.29))*.024,dHdxy_fwd(),vColor.r),'));
};
function terrain(root,n){
 let P=[],I=[],U=[],clr=[],w=160,N=80,sub=n*80;
 for(let j=0;j<=N;j++)for(let i=0;i<=w;i++){
 let z=-sub-j,x=i-80,y=land(x,z),a=P.length/3;
 let d=paths(x,z),st=stoneAt(x,z),b=.9+.12*sin(x*1.2+sin(z)*.4)+.09*cos(x+z*.5);
 P.push(x,y+(st?.029:0),z);U.push(x/7.5,z/6.6);
 clr.push(st?1:0,1-smooth(.45,2.58,d+r(-.52,.56)),b*(.93-.38*smooth(35,60,abs(x-road(z)))));
 if(i*j)I.push(a-w-2,a-w-1,a,a,a-1,a-w-2)
 }
 let m=mesh(root,geo(P,clr,I,U),groundMat,0,0,0,false);m.userData.dispose=true
}
