"""Build and compare the release in memory. Requires Python 3, no third-party imports."""

import json
from pathlib import Path
from runpy import run_path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "source"


def declaration(text, name):
    for line in text.splitlines():
        key, sep, data = line.partition("=")
        if sep and key.strip() == "const " + name:
            return json.loads(data.rstrip(";"))
    raise ValueError(name + " was not found")


def verify():
    build = run_path(str(SOURCE / "rebuild.py"))["bundle"]
    output = build()
    assert (ROOT / "index.html").read_bytes() == output.encode("utf-8"), "Stale build"
    assert "window.__court=" not in output and "window.qa=" not in output
    print("PASS  Standalone game is identical to the in-memory build")

    launch = (ROOT / "demo.html").read_text(encoding="utf-8")
    for filename in ("index.html", "wiki/Whispering-Winds-Wiki.html"):
        assert (ROOT / filename).is_file() and f'href="./{filename}"' in launch, filename
    print("PASS  Both launcher links resolve")

    wiki = (ROOT / "wiki/Whispering-Winds-Wiki.html").read_text(encoding="utf-8")
    data = declaration(wiki, "DATA")
    notes = declaration(wiki, "edition")
    actions = (SOURCE / "tests/fixtures.js").read_text(encoding="utf-8")
    boards = declaration(actions, "Walkthroughs")
    gardens = declaration(actions, "GardenMoves")
    assert len(boards) == 34 and len(gardens) == 24
    assert boards == {k: [v["taps"] for v in rounds] for k, rounds in data["puzzles"].items()}
    assert gardens == [b["path"] for b in data["boards"]]
    assert len(notes["alternatives"]) == 60
    assert set(boards) == {str(i) for i, kind in enumerate(notes["alternatives"]) if kind >= 0}
    assert set(notes["alternatives"]) == set(range(-1, 6))
    assert all(len(values) == 6 for values in (notes["paths"], notes["pieces"], notes["glyphs"]))
    print("PASS  All guide moves match the rule test inputs and all puzzle seals have alternatives")


if __name__ == "__main__":
    verify()
