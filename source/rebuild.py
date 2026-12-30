"""Optional development helper. All runtime code and assets are embedded in index.html."""
from pathlib import Path
import json,base64,sys
base=Path(__file__).resolve().parent
order='base terrain light actors scenery weather motion fight extra archive puzzles story game ui rendering landscape effects cast interface edge wardrobe detail navigation footing finery cinema backups main'.split()
def source(name):return (base/name).read_text('utf-8')
game='\n'.join(source('src/'+n+'.js') for n in order)
assets={'assets/'+a.name:'data:'+{'.glb':'model/gltf-binary','.jpg':'image/jpeg','.mp3':'audio/mpeg'}[a.suffix]+';base64,'+base64.b64encode(a.read_bytes()).decode('ascii') for a in sorted((base/'assets').iterdir()) if a.suffix in ['.jpg','.mp3','.glb']}
engine='/* Three.js r160\n'+source('THREE-LICENSE.txt')+'*/\n'+source('engine.js')
code='<script>window.FOREST_ASSETS='+json.dumps(assets)+'</script><script>'+engine.replace('</script','<\\/script')+'</script>\n<script>\n(()=>{\n"use strict";\n'+game.replace('</script','<\\/script')+'\n})();\n</script>'
(base/'index.html').write_text(source('layout.html').replace('@GAME',code),'utf-8')
