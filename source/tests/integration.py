"""Optional developer smoke test. Needs Playwright and Chromium, never used by the game itself.

Run from an extracted release using python3 source/tests/integration.py.
Set COURT_CHROMIUM to the path of an existing Chromium binary if needed.
The test harness lives only in a temporary HTML copy inside a clean browser context.
"""

from pathlib import Path
import tempfile
import os
from playwright.sync_api import sync_playwright

RELEASE = Path(__file__).resolve().parents[2]
MENU = "document.querySelector('#page').dataset.kind"


def test_browser(browser, temp):
    page = browser.new_page(is_mobile=True, has_touch=True, viewport={"width": 844, "height": 390})
    errors = []
    page.on(
        "pageerror", lambda error: errors.append(str(error)) or print("ERROR", error, flush=True)
    )
    page.set_default_timeout(60000)
    page.goto((RELEASE / "source/tests/index.html").as_uri())
    assert page.locator(".fail").count() == 0 and "passed" in page.locator("h2").inner_text()
    page.goto((RELEASE / "demo.html").as_uri())
    assert page.locator(".play").get_attribute("href") == "./index.html"
    with page.expect_popup() as other:
        page.locator(".wiki").tap()
    wiki = other.value
    wiki.on(
        "pageerror", lambda error: errors.append(str(error)) or print("ERROR", error, flush=True)
    )
    wiki.wait_for_load_state()
    assert "Winter Court Wiki" in wiki.title()
    for route, text in [
        ("riverbound", "Ink bonds"),
        ("wilds/0", "Lantern pasture"),
        ("wilds/5", "The watch above"),
        ("pass/5", "Silk of the sky"),
        ("boss/0", "Split the weir"),
        ("solve/1", "Round 1"),
    ]:
        wiki.evaluate("r=>location.hash=r", route)
        wiki.wait_for_function(
            "s=>document.querySelector('main').textContent.toLowerCase().includes(s.toLowerCase())",
            arg=text,
        )
    wiki.close()
    page.bring_to_front()
    print("PASS  Offline suite, launcher, wiki, boss guide and solution tabs", flush=True)
    # The integration tests advance the actual production simulation with fixed timesteps.
    # They are checks of rules and input, not measurements of rendering performance.
    page.add_init_script("""const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn)""")

    def start():
        page.goto(temp.as_uri(), wait_until="load")
        page.wait_for_function(
            "window.__court && __court('!!(modelReady&&foeMix&&propReady===2)')", polling=90
        )
        run("prefs.voice=false;prefs.volume=0;quality=0;size();$('loading').hidden=true;ready=true")

    def get(script):
        return page.evaluate("code=>window.__court(code)", script)

    def run(script):
        get(script + ";void 0")

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click(force=True)

    def command(script):
        assert get(script), script

    start()
    page.locator("#settings").tap()
    click("Medium")
    command("quality===1")
    click("Low")
    click("Audio & access")
    page.locator("#pane .opt").last.tap()
    command("quality===0&&prefs.safe")
    click("Close")
    page.locator("#start").tap()
    command("movie.opening")
    assert not page.locator("#quickGuide").is_visible()
    page.keyboard.press("Escape")
    assert page.locator("#quickGuide").is_visible()
    assert "Left stick" in page.locator("#quickGuide").inner_text()
    page.locator("#helpKeys").tap()
    command("paused&&$('quickGuide').hidden&&!!$('inputGuide')")
    assert page.locator("#inputGuide button[aria-pressed=true]").inner_text() == "Touch"
    click("Keyboard & mouse")
    command("$('keyRows').textContent.includes('WASD')")
    click("Close")
    command("!paused")
    page.keyboard.press("k")
    command("paused&&!!$('inputGuide')")
    page.keyboard.press("k")
    command("!paused")
    print("PASS  Quick guide, touch controls, keyboard layout and K shortcut", flush=True)
    page.keyboard.press("n")
    command("!!$('bigMap')&&openLand&&$('placeList').children.length>=10")
    page.keyboard.press("n")
    page.keyboard.press("g")
    command("prefs.beacon")
    page.keyboard.down("w")
    run("for(let k=0;k<20;k++)stepGame(.016)")
    page.keyboard.up("w")
    command("hero.position.z<province().spawn.z-.25")
    page.locator("#hit").tap()
    command("move && move.title==='Reed cut'")
    run("clean();hero.position.copy(groundPoint(province().letter));refresh();interact()")
    command("journey.extra.letters.includes(0)")
    run("close();complete(0);endFilm();hero.position.copy(place(1));stream();refresh();interact()")
    click("Original puzzle")
    run("$('matrix').querySelector('button').click()")
    command("journey.state[1].b.some(Boolean)")
    run("close();interact();Routes.play(1)")
    command("!!$('desk')")
    # Pointer input traverses the real drawing surface, not just the numerical classifier.
    rect = page.locator("#desk").bounding_box()
    for shape in get("Rites.inkSequence(1).map(i=>BrushWeights.shapes[i])"):
        for i, (x, y) in enumerate(shape):
            page.mouse.move(
                rect["x"] + rect["width"] * (0.27 + 0.46 * x),
                rect["y"] + rect["height"] * (0.15 + 0.70 * y),
                steps=1 if not i else 4,
            )
            if not i:
                page.mouse.down()
        page.mouse.up()
    command("!!movie&&journey.cleared.has(1)&&journey.extra.paths.includes(1)")
    run("endFilm();storeState()")
    command("readProgress({game:SAVE,format:1,progress:snapshot()}).extra.paths.includes(1)")
    start()
    assert page.locator("#start").text_content() == "Continue"
    page.locator("#start").tap()
    command(
        "journey.cleared.has(1)&&journey.extra.letters.includes(0)&&journey.state[1].b.some(Boolean)"
    )
    print(
        "PASS  Touch attack, keyboard movement, map, letter, puzzle, pointer ink, save and reload",
        flush=True,
    )
    command("openLand")
    command("!$('quickGuide').hidden")
    run("tickBasics(14.1)")
    command("$('quickGuide').hidden")
    page.keyboard.press("h")
    command("Wings.active")
    run("for(let n=0;n<32;n++)stepGame(.024)")
    command("air>3")
    page.locator("#soar").tap()
    command("!Wings.active")
    run("Wings.reset();Roam.chooseMode()")
    click("Travel")
    command("!openLand&&journey.cleared.has(0)")
    run("Roam.chooseMode()")
    click("Travel")
    command("openLand&&journey.cleared.has(1)")
    run("hero.position.copy(groundPoint(province().nodes[10]));refresh();interact()")
    click("The ferryman")
    command("expedition().heard.includes(0)")
    click("Back to camp")
    click("Forge gifts")
    command("$('craftGear').children.length===6")
    click("Back")
    click("Province map")
    click("Wilds")
    command("$('placeList').children.length===6")
    click("Track")
    command("expedition().pin===38")
    run("hero.position.copy(groundPoint(province().nodes[38]));stream();refresh();interact()")
    click("Accept")
    command("trial.myth.s.i===0&&trial.myth.s.objects.length===3")
    run("stepGame(.015);stopTrial();clean()")
    for site in [12, 13]:
        run(f"hero.position.copy(groundPoint(province().nodes[{site}]));refresh();interact()")
        click("Begin")
        page.locator("#desk").tap()
        click("Leave")
    run("hero.position.copy(groundPoint(province().nodes[14]));refresh();interact()")
    click("Launch")
    command("trial.flight&&Wings.active")
    page.locator("#helpKeys").tap()
    command("paused&&trial.flight&&!!$('inputGuide')")
    page.locator("#page .actions").get_by_role("button", name="Close", exact=True).tap()
    command("!paused&&trial.flight&&Wings.active")
    run("""for(const q of trial.race.pts){
      hero.position.copy(groundPoint(q));air=6;Hunts.tick(.45)
    }""")
    command("!trial&&!Wings.active&&expedition().best[2]>0")
    click("Leave")
    run("complete(5);endFilm();storeState()")
    command("journey.seen.has(2)&&journey.cleared.has(5)&&!journey.seen.has(5)")
    start()
    page.locator("#start").tap()
    command("openLand&&expedition().best[2]>0&&expedition().heard.includes(0)&&journey.seen.has(2)")
    print(
        "PASS  Flight, switching travel modes, camps, tracking, field activities and out-of-order save",
        flush=True,
    )
    run("storeState()")
    before = get("localStorage.getItem(SAVE)")
    start()
    page.locator("#echoPlay").tap()
    click("Ink bonds")
    # Label an actual pointer stroke before binding a mark.
    rect = page.locator("#desk").bounding_box()
    for n, (u, v) in enumerate([(0.16, 0.8), (0.5, 0.15), (0.88, 0.8)]):
        page.mouse.move(rect["x"] + rect["width"] * u, rect["y"] + rect["height"] * v, steps=6)
        if n == 0:
            page.mouse.down()
    page.mouse.up()
    click("Teach mark")
    page.locator("#glyphs button").first.tap()
    command("expedition().samples[0].length===1")
    click("Bind mark")
    command("journey.extra.seal===0")
    for i in range(6):
        run(f"$('keeperList').children[{i}].click()")
        command("fight.boss&&fight.bond===0&&!paused")
        if i == 0:
            page.locator("#helpKeys").tap()
            command("paused&&fight.boss&&!!$('inputGuide')")
            page.keyboard.press("k")
            command("!paused&&fight.boss")
        command(f"Keepers.current==={i}&&Keepers.counts.every(n=>n<160)")
        run("""for(let i=0;i<940&&fight;i++){
          fight.life=1000;
          fight.hp=fight.max*(i<280?.96:i<600?.45:.15);
          if(i%42===0)attack('L');
          if(i%50===0)dash();
          if(i%86===0)parry();
          frame++;time.value+=.016;stepGame(.016);if(i%40===0)effects(.016)
        }""")
        command("fight.phase===3&&fight.policy.model.seen>0")
        run("finishFight(true);Exhibit.hall()")
        command("!fight&&hazards.length===0")
    print("PASS  All six boss simulations, phase transitions and model updates", flush=True)
    for k in (3, 4, 5):
        run(f"$('pathList').children[{k}].click();Routes.play(idxAt(hero.position.z))")
        if k == 3:
            run("""for(let i=0;i<1900&&trial;i++){
              let a=trial,cy=Math.floor(a.age/a.period),s=a.age/a.period-cy;
              if((cy*3+a.id+Math.floor(cy/3))%5<2){if(s>.77&&s<.8)jump()}
              else if(s>.87&&s<.90)parry();
              stepGame(.016)
            }""")
        elif k == 4:
            run("""for(let i=0;i<7&&trial;i++){
              let t=targets[i];hero.position.copy(t.position);hero.position.z+=1.58;
              forward.set(0,0,-1);Field.strike({heavy:i%2===1});
            }""")
        else:
            run(
                """for(let i=0;i<7;i++){hero.position.copy(place(trial.j,27+i*16));Field.tick(.16)}"""
            )
        assert page.evaluate(MENU) == "The river remembers"
        run("Exhibit.hall()")
    click("Duel record")
    command("document.querySelectorAll('.report').length===6")
    click("Back")
    click("Sixfold oath")
    click("Take the oath")
    run("fight.life=32;finishFight(true);$('boons').children[0].click()")
    command("fight.life===72&&fight.boons.wins===1&&journey.region===1")
    run("finishFight(false);Exhibit.hall();storeState()")
    assert get("localStorage.getItem(SAVE)") == before
    print("PASS  Outdoor trials, gauntlet reward, loss, isolation of practice saves", flush=True)
    # Walk the campaign state machine independently of the trials and encounter simulations.
    # Complete is invoked directly here, so passing does not imply a human won each encounter.
    start()
    run("begin(true);endFilm();prefs.cinema=false")
    for i in range(6):
        command(f"journey.region==={i}")
        for j in (9, 4, 2, 8, 1, 5, 7, 0, 6, 3, 9):
            run(
                f"hero.position.copy(groundPoint(province().seals[{j}]));stream();stepGame(.016);effects(.016);refresh()"
            )
            command("active?.key==='altar'")
            if j == 9 and get("Frontier.beforeBoss(journey.cleared,journey.region)<9"):
                run("interact()")
                command("paused&&!fight")
                run("close()")
                continue
            run(f"complete({j});stepGame(.016)")
            command("!!movie&&journey.seen.size===journey.cleared.size")
            run("endFilm()")
        command("paused&&journey.seen.size===10*(journey.region+1)")
        run("$('page').querySelector('.actions button').click()")
        if i < 5:
            run("hero.position.copy(groundPoint(province().exit));refresh();interact()")
        else:
            run("endFilm()")
            command("journey.finale==='ash'&&journey.seen.size===60&&journey.endings().length===3")
            for key in ["ice", "dawn"]:
                run(f"endStory('{key}');endFilm()")
                command(f"journey.finale==='{key}'")
    print(
        "PASS  Shuffled 60-site progression, keeper gates, exits, vows and ending transitions",
        flush=True,
    )
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    html = (RELEASE / "index.html").read_text(encoding="utf8")
    marker = "\n})();\n</script>"
    assert html.count(marker) == 1
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as driver:
        temp = Path(tmp) / "harness.html"
        temp.write_text(
            html.replace(marker, "\nwindow.__court=code=>eval(code);" + marker), encoding="utf8"
        )
        browser = driver.chromium.launch(
            executable_path=os.environ.get("COURT_CHROMIUM"),
            args=[
                "--enable-unsafe-swiftshader",
                "--use-angle=swiftshader",
                "--disable-gpu-watchdog",
                "--mute-audio",
            ],
        )
        try:
            test_browser(browser, temp)
        finally:
            browser.close()
