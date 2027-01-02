"""Recreate the standalone game from this folder using only the standard library."""

from pathlib import Path
import base64
import json

ROOT = Path(__file__).resolve().parent

# All scripts execute in one private scope. List dependencies before their adapters.
RULES = "legends frontier wildRules brushWeights rites opponent oath journey storage atlasData boards gardens"
WORLD = "base terrain light actors scenery weather motion fight extra archive puzzles story game ui"
PRESENTATION = "rendering landscape effects cast interface edge wardrobe detail navigation footing finery cinema"
ACTIVITIES = "backups desk field rival letters routes highlands roam wildmap hunts myths keepers ferryman main"
ORDER = " ".join((RULES, WORLD, PRESENTATION, ACTIVITIES)).split()
TYPES = {
    ".glb": "model/gltf-binary",
    ".jpg": "image/jpeg",
    ".mp3": "audio/mpeg",
    ".webp": "image/webp",
}


def source(name):
    return (ROOT / name).read_text(encoding="utf-8")


def script(program):
    return "<script>" + program.replace("</script", r"<\/script") + "</script>"


def bundle():
    files = {p.stem for p in (ROOT / "src").glob("*.js")}
    if set(ORDER) != files or len(ORDER) != len(files):
        raise ValueError(f"Recheck module order, extra or missing names: {set(ORDER) ^ files}")
    layout = source("layout.html")
    if layout.count("@ECHO") != 1 or layout.count("@GAME") != 1:
        raise ValueError("Missing or duplicate template placeholder")

    assets = {}
    for path in sorted((ROOT / "assets").iterdir()):
        if path.suffix not in TYPES:
            continue
        content = base64.b64encode(path.read_bytes()).decode("ascii")
        assets["assets/" + path.name] = "data:" + TYPES[path.suffix] + ";base64," + content

    engine = "/* Three.js r160\n" + source("THREE-LICENSE.txt") + "*/\n" + source("engine.js")
    game = "\n".join(source("src/" + name + ".js") for name in ORDER)
    code = script("window.FOREST_ASSETS=" + json.dumps(assets)) + script(engine)
    code += "\n" + script('\n(()=>{\n"use strict";\n' + game + "\n})();\n")
    return layout.replace("@ECHO", source("echo.css")).replace("@GAME", code)


if __name__ == "__main__":
    target = ROOT / "index.html"
    target.write_bytes(bundle().encode("utf-8"))
    print("Built", target)
