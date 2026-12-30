const boards=[{"cells": [8, 9, 10, 11, 12, 15, 16, 17, 19, 22, 24, 26, 29, 30, 31, 32, 33, 36, 37, 38, 39, 40], "h": 12, "b": [19, 24], "goals": [11, 26]}, {"cells": [8, 10, 11, 12, 15, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 37, 38, 39, 40], "h": 15, "b": [18, 22], "goals": [23, 29]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 26, 29, 30, 31, 33, 36, 37, 38, 39, 40], "h": 29, "b": [18, 30], "goals": [15, 24]}, {"cells": [8, 9, 10, 12, 15, 16, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 33, 36, 37, 38, 39], "h": 16, "b": [15, 23], "goals": [29, 36]}, {"cells": [8, 9, 10, 11, 12, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 33, 36, 37, 38, 39, 40], "h": 24, "b": [18, 31], "goals": [30, 39]}, {"cells": [8, 9, 10, 11, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 33, 36, 37, 38, 39, 40], "h": 17, "b": [18, 24], "goals": [9, 39]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 36, 37, 38, 39, 40], "h": 39, "b": [18, 32], "goals": [26, 31]}, {"cells": [8, 9, 10, 11, 15, 16, 17, 19, 22, 23, 24, 25, 29, 30, 31, 32, 33, 36, 37, 38, 39, 40], "h": 31, "b": [17, 22, 32], "goals": [8, 29, 33]}, {"cells": [8, 10, 11, 12, 15, 17, 18, 22, 23, 24, 25, 26, 29, 30, 31, 33, 36, 37, 38, 40], "h": 26, "b": [24, 30, 33], "goals": [10, 25, 40]}, {"cells": [8, 9, 10, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 33, 36, 37, 38], "h": 33, "b": [24, 30, 32], "goals": [16, 19, 23]}, {"cells": [8, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 33, 37, 38, 39, 40], "h": 8, "b": [15, 30, 31], "goals": [11, 17, 29]}, {"cells": [8, 9, 10, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 33, 36, 37, 39, 40], "h": 22, "b": [16, 18, 23], "goals": [17, 36, 39]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 23, 24, 29, 30, 31, 32, 33, 36, 37, 38, 39, 40], "h": 10, "b": [16, 17, 31], "goals": [11, 32, 33]}, {"cells": [8, 9, 10, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 33, 37, 39, 40], "h": 26, "b": [15, 17, 25], "goals": [12, 19, 22]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 19, 22, 23, 24, 25, 26, 29, 30, 31, 36, 37, 38, 39, 40], "h": 38, "b": [16, 25, 31, 39], "goals": [11, 37, 38, 40]}, {"cells": [8, 10, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 33, 37, 38, 40], "h": 8, "b": [15, 25, 31, 32], "goals": [10, 22, 29, 37]}, {"cells": [8, 9, 11, 12, 15, 16, 17, 18, 19, 22, 24, 25, 26, 29, 30, 31, 32, 33, 36, 37, 38, 39, 40], "h": 19, "b": [15, 18, 24, 26], "goals": [16, 19, 25, 29]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 31, 32, 33, 36, 37, 39, 40], "h": 33, "b": [18, 25, 26, 32], "goals": [8, 11, 17, 33]}, {"cells": [8, 9, 10, 11, 12, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 33, 36, 37, 39, 40], "h": 40, "b": [23, 31, 32, 33], "goals": [9, 10, 12, 25]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 24, 25, 26, 30, 31, 32, 33, 36, 37, 38, 39, 40], "h": 9, "b": [10, 16, 17, 25], "goals": [8, 11, 30, 38]}, {"cells": [9, 10, 11, 12, 15, 16, 17, 18, 19, 23, 24, 29, 30, 31, 32, 33, 36, 37, 38, 39, 40], "h": 36, "b": [23, 30, 31, 37], "goals": [9, 12, 33, 38]}, {"cells": [8, 9, 10, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 29, 30, 31, 32, 37, 39, 40], "h": 32, "b": [22, 24, 25, 31], "goals": [8, 9, 10, 29]}, {"cells": [8, 9, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 30, 31, 32, 33, 36, 37, 38, 40], "h": 23, "b": [17, 24, 26, 30], "goals": [16, 25, 33, 40]}, {"cells": [8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24, 25, 26, 30, 32, 33, 36, 37, 38, 39, 40], "h": 36, "b": [17, 18, 30, 37], "goals": [26, 38, 39, 40]}];

const archiveTitles=['The ferryman’s ink','Rain on canvas','Swallows at dawn','The potter’s seal','A winter lantern','The final knot'];
const fragments=[
 ['The ferryman ordered ink by the barrel. It took a long time for anyone to wonder where it went.','The empty barrels bobbed at the mouth of the river. Their insides were scrubbed clean.','Under the pier, the names of the missing were written on the planks. Every spring the water washed them away.','The ferryman kept a brush in his sleeve. When the river rose, he wrote the names again.'],
 ['A canvas awning stretches from the post house to a willow. A thousand marks are stitched along its edge.','Each sailor took a needle off a fine red string and added one mark for returning home.','Mei finds a little fish stitched upside down. The tail is unfinished.','“I was short,” she says. “Mother lifted me up, but I couldn’t reach the end.” She stitches the tail.'],
 ['When the first swallows came, the children put cups of milk on the windowsills.','Nobody ever saw a bird drink the milk. The cups were always empty by dawn.','A potter stayed up all night. At four, a small orange cat climbed past the window.','The potter kept the secret for sixty years. The town still sets out milk.'],
 ['All the cups in the valley have a tiny thumbprint on the bottom.','The potter claimed this was a signature. Ren measures the marks. Each belongs to a different hand.','Mei points to a row of chipped cups. “That was my class. We never got the handles right.”','The potter sold every cup at the same price. There was no such thing as a bad first try.'],
 ['Someone carries a lantern up the winter pass each night, though nobody lives on the far side.','The lantern hangs on the last pine until dawn. There is never any oil left in the bowl.','As the snow melts, the shape of a roof appears underneath the tree.','There used to be a house here. An old woman still leaves the porch light on.'],
 ['Mei unties the last knot. A red stain runs along the thread like a line of ink.','There are letters in the stain. Tiny, crooked letters written with a child’s brush.','Ren turns the thread around. It is a set of instructions for folding a paper boat.','At the end, in a different hand, someone has added a step. “Find a friend to run beside it.”']
];
let stoneMove=null,stoneUndo=null;
function archives(){
 page('Ren’s journal · '+tales.size+' / 24','Stone gardens','<p>Restore a stone garden to uncover a page about life in the valley. Each group of four pages tells one story.</p><div id="chapters"></div>',[['Back to journal',journal]]);
 archiveTitles.forEach((name,j)=>{
 let b=document.createElement('button');b.textContent=name+'   ·   '+[0,1,2,3].filter(k=>tales.has(4*j+k)).length+' / 4';
 b.onclick=()=>book(j);$('chapters').append(b)
 })
}
function book(j){
 page(pointName(j),archiveTitles[j],'<div id="chapters"></div>',[['All stories',archives]]);
 for(let n=j*4;n<j*4+4;n++){
 if(!collected.has('garden'+n))continue;let b=document.createElement('button');b.textContent='Garden '+(n%4+1)+(tales.has(n)?'    ✓   Replay':'');b.onclick=()=>stoneBoard(n);$('chapters').append(b);
 if(tales.has(n)){let node=document.createElement('p');node.textContent=fragments[j][n%4];$('chapters').append(node)}
 }
}
function stoneBoard(n){
 let {h,b,cells,goals,path}=boards[n],hist=[],dirs=[-7,1,7,-1],arrows=['↑','→','↓','←'],j=Math.floor(n/4);
 b=b.slice();
 page('Stone gardens · '+(n+1)+' / 24',archiveTitles[j],'<div id="gardenGrid"></div><p>Move the crane. Push each amber stone onto a gold ring. You can only push one at a time.</p><div id="dirPad" class="grid"></div><p id="steps"></p><div class="places" id="helpers"></div>');
 let grid=$('gardenGrid');
 function render(){
 grid.replaceChildren();
 for(let i=0;i<49;i++){
 let c=document.createElement('div');c.className=!cells.includes(i)?'moss':goals.includes(i)?'goal':'pathway';
 if(i===h)c.innerHTML=icon('Sparrow');else if(b.includes(i))c.innerHTML='<i></i>';
 c.onclick=()=>{if(!cells.includes(i))return;let d=dirs.indexOf(i-h);if(d>=0){move(d);return}
 let q=[h],roads={[h]:[]};
 for(let p of q){if(p===i){for(let k of roads[p])move(k);break}
 for(let [k,dx] of dirs.entries()){let y=p+dx;if(cells.includes(y)&&!b.includes(y)&&!roads[y]){q.push(y);roads[y]=[...roads[p],k]}}}};
 grid.append(c)
 }
 $('steps').textContent='Moves · '+hist.length
 }
 function move(k){
 let dx=dirs[k],v=h+dx;if(!cells.includes(v))return;
 let i=b.indexOf(v);if(i>=0&&(!cells.includes(v+dx)||b.includes(v+dx)))return;
 hist.push([h,b.slice(),k]);h=v;
 if(i>=0){b[i]+=dx;tone(goals.includes(b[i])?884:222,.19,.043)}
 if(b.every(x=>goals.includes(x))){
 tales.add(n);storeState();ring(2);
 page('Restored · '+tales.size+' / 24',archiveTitles[j],'<blockquote>'+fragments[j][n%4]+'</blockquote><p>'+hist.length+' moves</p>',[['Read the story',()=>book(j)],['Back to the valley',close]]);return
 }
 render()
 }
 stoneMove=move;
 stoneUndo=()=>{if(hist.length){[h,b]=hist.pop();render()}};
 function button(id,label,cb){let x=document.createElement('button');x.textContent=label;x.onclick=cb;$(id).append(x)}
 for(let k of [3,0,2,1])button('dirPad',arrows[k],()=>move(k));
 button('helpers','Undo',stoneUndo);button('helpers','Reset',()=>stoneBoard(n));
 
 button('helpers','Story list',archives);render()
}
addEventListener('keydown',e=>{
 if(!paused||!$('gardenGrid'))return;
 let k=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.code);
 if(k>=0){e.preventDefault();stoneMove(k)}else if(e.code==='KeyZ')stoneUndo()
});

