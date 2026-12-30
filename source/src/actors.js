let hero=group(scene),mixer,clips={},playing='Idle',modelReady=false;
let ren=group(hero);ren.rotation.order="YXZ";
let shadow=mesh(scene,new T.PlaneGeometry(1.55,1.25),flat(0x122517,{transparent:true,depthWrite:false,map:paint(64,(c,n)=>{let g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,n,n)})}),0,0,0,false);shadow.rotation.x=-PI/2;
const textures=new GLTFLoader();
function asset(file,height,cb,fail){
 textures.load(url('assets/'+file+'.glb'),data=>{
 let o=data.scene;
 o.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=true;n.frustumCulled=!n.isSkinnedMesh;n.material.roughness=.86;n.material.metalness=0}});
 o.updateMatrixWorld(true);o.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update()});let bd=new T.Box3().setFromObject(o,true),s=height/(bd.max.y-bd.min.y);o.scale.multiplyScalar(s);
 let root=new T.Group();add(root,o,-(bd.min.x+bd.max.x)*.5*s,-bd.min.y*s,-(bd.min.z+bd.max.z)*.5*s);cb(root,data)
 },undefined,e=>{console.warn(file+' unavailable',e);fail?.()})
}
let fallbacks=[];
function traveler(){
 const robe=lit(0x1e5261),belt=lit(0xddb56f),trim=lit(0xbb321d),brown=lit(0x472e21),leg=lit(0x19353d);
 const cone=(p,m,w,b,h,x,y,z)=>mesh(p,new T.CylinderGeometry(w,b,h,18),m,x,y,z);
 cone(ren,robe,.246,.29,.71,0,1,0);cone(ren,belt,.23,.28,.11,0,1,0);cone(ren,trim,.223,.29,.143,0,1.38,0);cone(ren,brown,.18,.13,.31,0,1.56,0);cone(ren,belt,.05,.54,.21,0,1.81,0);cone(ren,brown,.55,.55,.024,0,1.701,0);
 for(let k of [-1,1]){let f=group(ren,.13*k,.79,0);fallbacks.push(f);cone(f,leg,.124,.081,.74,0,-.37,0);let shoe=mesh(f,ball,brown,0,-.73,.034);shoe.scale.set(.11,.083,.16);
 let a=group(ren,.242*k,1.32,0);fallbacks.push(a);cone(a,robe,.135,.116,.5,.04*k,-.19,0);cone(a,brown,.085,.073,.26,.04*k,-.52,0)}
 let bag=mesh(ren,unitBox,brown,-.13,1.05,-.277);bag.scale.set(.34,.24,.136);bag.rotation.z=-.24
}
traveler();
asset('generate-2909ad2e',2.05,(o,d)=>{
 o.traverse(n=>{if(n.isMesh){n.material.emissiveMap=n.material.map;n.material.emissive.setScalar(.72);n.material.needsUpdate=true}});mixer=new T.AnimationMixer(o);for(let a of d.animations)if(['Walk','Run','Jump_Loop','Idle','Interact','Dance_Loop','Sword_Regular_A','Sword_Regular_B','Sword_Regular_C','Sword_Block','Roll','Sword_Dash','Sword_Idle','Sword_Attack','Sprint_Loop','NinjaJump_Land','Crouch_Fwd_Loop','Idle_Talking_Loop','Hit_Chest','Sword_Heavy_Combo','Sword_Regular_Combo'].includes(a.name))clips[a.name]=mixer.clipAction(a);
 clips.Idle?.play();mixer.update(.06);o.updateMatrixWorld(true);o.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.update()});let bb=new T.Box3().setFromObject(o,true);let ss=2.04/(bb.max.y-bb.min.y);o.scale.setScalar(ss);o.position.set(-(bb.max.x+bb.min.x)*.5*ss,-bb.min.y*ss,-(bb.max.z+bb.min.z)*.5*ss);ren.clear();ren.add(o);dress(o);modelReady=true
});

// Silk, stitched edging and lacquered steel.
const looks=[
 ['Midnight crane',0xffffff,'#bc3125','#f8cc72'],
 ['Verdant tide',0xb1ffe8,'#18d79c','#fff1af'],
 ['Plum blossom',0xffcbd7,'#e32c66','#ffd991'],
 ['Frost pilgrim',0xbddcff,'#bce7ff','#245388']
];
let joints=[],handJoint,shoulders=[],silks=[],sheathed,armour=[],redrawSilk,pony,strands=[],sword,steel,drawn=false,garment,trailSpeed=0;
const metal=(color,roughness=.23)=>new T.MeshStandardMaterial({color,metalness:.82,roughness});
const alloy=metal(0xeabc60),iron=metal(0xe5f4ff,.15),lacquer=metal(0x193140,.34);
function swordRig(){
 const rig=new T.Group(),edge=new T.Shape();
 edge.moveTo(-.025,.17);edge.lineTo(-.023,.84);edge.quadraticCurveTo(-.015,1.09,.092,1.24);edge.lineTo(.058,1.07);edge.lineTo(.029,.75);edge.lineTo(.025,.17);edge.closePath();
 mesh(rig,new T.ExtrudeGeometry(edge,{depth:.008,bevelSize:.004,bevelThickness:.003,bevelSegments:2}),iron);
 mesh(rig,new T.CylinderGeometry(.023,.026,.34,10),lacquer,0,0,0);
 for(let i=0;i<8;i++){let o=mesh(rig,new T.TorusGeometry(.0245,.005,4,14),alloy,0,i*.041-.154,0);o.rotation.x=1.29}
 mesh(rig,new T.CylinderGeometry(.084,.078,.026,24),alloy,0,.164,0);
 return rig
}
function weave(bg,fg){
 return paint(256,(c,n)=>{
 c.fillStyle=bg;c.fillRect(0,0,n,n);c.strokeStyle=fg;
 for(let i=0;i<256;i+=3){c.globalAlpha=.09;c.beginPath();c.moveTo(0,i);c.lineTo(256,i);c.stroke()}
 c.globalAlpha=.48;c.lineWidth=1.7;
 for(let y=0;y<285;y+=30)for(let x=(y/30%2)*31-62;x<300;x+=62)for(let j=0;j<4;j++){c.beginPath();c.arc(x,y,31-j*6,PI,TAU);c.stroke()}
 c.globalAlpha=1;c.lineWidth=4;c.strokeRect(9,3,238,248);c.lineWidth=1.4;c.strokeRect(17,8,222,238);
 for(let y of [21,229]){c.beginPath();c.moveTo(60,y);c.lineTo(128,y-9);c.lineTo(196,y);c.lineTo(128,y+9);c.closePath();c.fillStyle=fg;c.fill()}
 })
}
function fabric(side){
 let p=[],uv=[],idx=[];
 for(let i=0;i<25;i++)for(let j=0;j<6;j++){
 p.push(0,0,0);uv.push(j/5,1-i/24);let k=i*6+j;if(i&&j)idx.push(k-7,k-1,k,k,k-6,k-7)
 }
 let g=geo(p,null,idx,uv),m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.53,metalness:.11});
 let o=mesh(ren,g,m,0,0,0,false);o.frustumCulled=false;silks.push({side,g,o,m})
}
function dress(o){
 o.traverse(n=>{
 if(n.name.endsWith("RightHand"))handJoint=n;
 if(n.name.endsWith("RightArm")||n.name.endsWith("LeftArm"))joints.push(n);
 if(n.isSkinnedMesh){armour.push(n.material);n.material.roughness=.56;n.material.metalness=.16;n.material.emissive.setScalar(.51)}
 });
 sheathed=group(ren,-.27,.98,-.04);sheathed.rotation.set(1.29,0,.28);
 mesh(sheathed,new T.CylinderGeometry(.027,.034,1.12,12),lacquer,0,-.36,0);
 for(let j of [-.91,-.86,-.09,.15,.19,.27,.31,.39,.5])mesh(sheathed,new T.CylinderGeometry(.035,.035,.019,14),alloy,0,j,0);
 mesh(sheathed,new T.CylinderGeometry(.023,.025,.34,12),lacquer,0,.35,0);mesh(sheathed,new T.CylinderGeometry(.075,.071,.025,20),alloy,0,.17,0);
 sword=swordRig();ren.add(sword);
 for(let k of [-1,1])fabric(k);addMantle();
 const braid=lit(0x1f1725);
 for(let j=0;j<7;j++){let v=new T.Mesh(new T.CylinderGeometry(.016,.003,.43,5),braid);ren.add(v);v.position.set(.014*(j-3),1.58,-.245);strands.push(v)}
 changeCoat();
}
function changeCoat(){
 for(let [v,j] of shoulders)v.visible=prefs.armor>=j;let [name,hue,bg,fg]=looks[prefs.coat];
 for(let m of armour){
 m.color.setHex(0xffffff);m.emissive.setHex(0xffffff).multiplyScalar(.039);
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 c0=diffuseColor.rgb;
 float blue=smoothstep(.001,.022,c0.b-c0.r)*smoothstep(.01,.065,c0.b);
 diffuseColor.rgb=mix(c0,vec3(${['.023,.073,.22','.017,.418,.24','.57,.014,.087','.72,.876,.99'][prefs.coat]})*(.21+min(1.43,c0.b*5.8)),blue*.94);`);finishCloth(s)};m.customProgramCacheKey=()=>String(prefs.coat);m.needsUpdate=true
 }
 for(let {m,o} of silks){m.map?.dispose();m.map=weave(bg,fg);m.needsUpdate=true;o.visible=prefs.scarf}
 applyDyes()
}
function bladeLife(dt,speed){
 if(!sword)return;
 if(joints.length===2){
 let arm=joints.map(o=>ren.worldToLocal(o.getWorldPosition(new V()))).sort((a,b)=>a.x-b.x);
 for(let [o,level,side,j] of shoulders){let v=arm[side<0?0:1];
 o.position.set(v.x+side*(.049+.021*j),v.y+.041-j*.058,v.z)}
 }
 let t=time.value;cloth(dt);trailSpeed+=(speed/6-trailSpeed)*min(1,dt*7);
 for(let {side,g,o} of silks){
 let p=g.attributes.position;
 for(let i=0;i<25;i++)for(let j=0;j<6;j++){
 let u=i/24,w=j/5-.5,h=prefs.hem;
 let sway=sin(t*3.1-u*7.7+side*.5)*(.037+.075*trailSpeed)*prefs.wind;
 p.setXYZ(i*6+j,side*(.115+u*.14)+w*.138+u*sway+lagX*u*u,.96-h*u*(.68-.3*trailSpeed)+.043*u*sin(u*8-t*3.8),-.18-u*u*lagZ-.12*sin(u*PI*.84)-u*h*(.13+.62*trailSpeed)+u*sway*.56+.016*sin(w*7+u*3))
 }
 p.needsUpdate=true;g.computeVertexNormals()
 }
 strands.forEach((s,i)=>{s.rotation.x=.32+trailSpeed*.49+.09*cos(t*3+i*.5);s.rotation.z=lagX*1.7+.074*sin(t*3.7+i*.14)+.014*(i-3)});
 equipBlade(dt,speed);fitMantle(speed);
}
function addMantle(){
 const plate=suitPlate;
 for(let side of [-1,1])for(let j=0;j<4;j++){
 let root=group(ren,side*(.26+j*.026),1.538-j*.066,0);root.rotation.z=side*-.27;shoulders.push([root,j<2?1:2,side,j]);
 let g=new T.CylinderGeometry(.117+j*.006,.157+j*.006,.091,8,1,false);g.scale(.89,1,1.14);
 mesh(root,g,plate);
 let trim=mesh(root,new T.CylinderGeometry(.155+j*.006,.16+j*.006,.014,8),suitRim,0,-.042,0);trim.scale.set(.89,1,1.14);
 for(let s of [-1,1]){let b=mesh(root,new T.OctahedronGeometry(.027),suitRim,.031*side,0,(.156+j*.006)*s);b.scale.y=1.23}
 }
}

const foe=group(scene),echo=group(foe),halo=mesh(foe,new T.TorusGeometry(.94,.028,8,48),alloy,0,2.16,-.33);
let foeMix,enemyClips={},enemyAnim='Idle',sparksTime=0;
foe.visible=false;
mesh(echo,new T.IcosahedronGeometry(.91),lit(0x12616a),0,1.36,0);mesh(echo,new T.OctahedronGeometry(.52),alloy,0,2.1,0);
asset('generate-82302753',2.35,(o,d)=>{
 foeMix=new T.AnimationMixer(o);for(let a of d.animations)enemyClips[a.name]=foeMix.clipAction(a);
 enemyClips.Idle.play();foeMix.update(.06);o.updateMatrixWorld(true);o.traverse(n=>{if(n.isSkinnedMesh){n.skeleton.update();n.material.metalness=.28;n.material.roughness=.39;n.material.emissiveMap=n.material.map;n.material.emissive.setScalar(.055)}});
 let b=new T.Box3().setFromObject(o,true),s=2.35/(b.max.y-b.min.y);
 o.scale.setScalar(s);o.position.set(-(b.max.x+b.min.x)*s*.5,-b.min.y*s,-(b.max.z+b.min.z)*s*.5);echo.clear();echo.add(o);enemyAnim='Idle';armFoe(o)
});
