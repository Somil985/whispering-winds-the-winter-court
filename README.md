# Whispering Winds · The Winter Court

![Whispering Winds cover art](docs/Cover.webp)

**Forty-seven boarded the ferry. Forty-six stepped off.**

Ren finds his name cut through on a ferry ticket. His sister remembers the knife, the rope and a hand in the water. Cross six provinces, face the keepers who counted the passengers and decide who gets to come home.

**The Unbound Provinces** is a single-player 3D action RPG for desktop and touch browsers.

## Play

Extract the ZIP first. Open **demo.html** for the game and companion wiki, or open **index.html** to play directly. Use a browser with WebGL 2 and graphics acceleration. No login, installation, build step, API key or local server is required.

- **Begin story** starts the campaign. **Continue** resumes a local save.
- **Controls** is beside Pause in the upper right. Tap it or press **K** to pause and see the controls, even during a duel. Select **Close** or press **K** again to resume. A short reminder appears when play begins.
- **Echo trials** opens a separate practice space. Face any keeper or try one example of each of the six alternative passages. You can leave without touching your campaign.
- **Sixfold oath**, inside Echo trials, puts all six keepers in a single run. Health carries over. Choose one of three boons between fights. Death or leaving ends the run.
- The [offline wiki](wiki/Whispering-Winds-Wiki.html) includes puzzle answers, boss tactics and ending spoilers. Choose **Unbound guide** for the six interactive province maps, field challenges and wild tales.

For a hosted demo, publish the contents of this folder together and share the address ending in `/demo.html`. Preserve the lowercase `wiki` directory. The root URL launches the game directly.

## Try the open world

**Begin story** starts with free travel. A save from Riverbound or the original Winter Court resumes on its original road. To switch, leave any encounter and choose **Pause → Open provinces → Travel**. The same menu lets you switch back. Each switch relocates Ren to the first unfinished crossing, or the keeper if the province is complete.

- Start in Willowbrook. Press **N** or tap the compass. Choose **Wilds** and track **Lantern pasture**. A pink star marks each province’s unique tale. Land near it and interact.
- Use **H** or the wing button to glide and land. Revisit a discovered site by choosing **Travel** on its map entry. **G** toggles the marker. Ren never moves automatically.
- Clear the first nine seals in any order to face the keeper. Each newly cleared seal releases the next memory in the original dialogue sequence. The numbered sites and the memory order can differ. Use the journal to replay unlocked scenes.
- Explore six separate 564 × 564 metre landscapes. Roads loop through each province, and crossing the keeper’s gate loads the next one. Use **M** to revisit unlocked provinces.
- At either of the two camps per province, change the light, forge equipment, choose a wing color or speak to the ferryman. Win spirit archery, ice fishing and glider races to recover the passenger book. Visit a camp after recovering all six names.
- Amber comes from first clears, offerings and passengers. Forge six permanent gifts across the journey. They apply in open provinces. The six wild tales each unlock a wing dye.

| Province | Wild tale | What changes |
| --- | --- | --- |
| Willowbrook | Lantern pasture | Move around the clearing to herd lights into a pen. |
| Jade Inlet | The drowned clock | Time blade contact against a reversing clock. |
| Golden Highlands | The listening fox | Approach an alert fox in short bursts. |
| Cinderwood | The cold anvil | Temper a blade by moving between forge and cooling vent. |
| Frostmoon Pass | Footprints of twins | Walk through pairs of crystals from memory. |
| Skyward Peaks | The watch above | Track moving stars by turning the camera. |

## Try the offline AI

1. Choose **Echo trials → Ink bonds**. Draw a large V in a single stroke. When **Valley** is recognized, press **Bind mark** to equip **Still water**. Parrying can now restore vitality. Each of the six marks changes combat. You can select a mark directly, too.
2. Face **Aoi of the Weir**. Try responding to several of Aoi’s windups with the same move. Look for **Adapted** on the attack cue. A keeper that expects a parry may delay a strike. Change your timing and watch the response change over subsequent exchanges.
3. Pause and open **Duel record**. It shows the observations and changes for each keeper. When an adaptation occurs, you can inspect the original move, its replacement, the predicted response and the model’s confidence.
4. In **Ink bonds**, draw and select **Teach mark**, then tap the symbol you intended. Try **Test brush** to score six new drawings. Test strokes are discarded. Personal examples stay with your save in campaign mode. Use **Forget examples** to erase them.

A small neural network recognizes strokes on the device. A separate model learns from completed combat exchanges for each keeper. Each keeper also tracks the results of its counterattacks and tries less-used tactics. These systems run offline. The [engineering notes](docs/Engineering.md) cover the data, constraints, model code and tests.

## The campaign

The six provinces contain **60 crossings, six keepers and three endings**. At each of the 34 puzzle seals, choose the new passage or solve both original boards. Either route counts as one clear. You can return for the other route. The 68 board rounds and 24 optional stone gardens remain playable.

| Passage | What you do |
| --- | --- |
| The lost script | Recreate a sequence of marks with a finger or mouse. |
| Lantern current | Steer a paper boat through lights and rocks as it drifts. |
| Silk of the sky | Find a continuous path through a constellation without repeating an edge. |
| At the last beat | Read a closing ring and time a parry or jump. |
| Twin flames | Match light and heavy strikes to moving targets while avoiding frost. |
| Wind gates | Follow the road through seven arches against the clock. |

A violet envelope on the local map marks a letter from Aya to Mei. Recover all six to see **The seventh coat**. The extra scene leaves the original ending conditions intact.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Move, sprint, walk, jump | WASD or arrows, Shift, Z, Space |
| Look, release pointer | Mouse or V and B, Alt |
| Light, heavy, focus | Left click or F, right click or R, middle click or Tab |
| Parry, dash, sword art | C, Q, X |
| Interact, journal, atlas | E, J, M |
| Optional marker, local map, glide or land | G, N, H |
| Open or close controls | K |
| Pause, close menu | P or Escape |
| Next line, skip scene | Enter or Space, Escape |

Try **light → heavy → light** for Petal return. Change the last strike to heavy for Thousand folds. **Heavy → light → heavy** performs Silent ferry. A perfect evade gives you 1.45 seconds to land a stronger counter.

On a phone, use landscape mode. Move with the left stick, swipe to look, double-tap to focus and use the on-screen actions. Open the hosted version in Chrome if your file manager only supports previews. Low quality is the touch default. The [player guide](docs/Player-Guide.txt) covers controls, accessibility, equipment and graphics.

## Save safety

The campaign uses the existing `winds.court.v1` browser key. Export a JSON backup from **Settings → Save files** before changing files, addresses, browsers or devices. Restore it from the title screen. Keep the same browser profile and path when upgrading a local copy. Private browsing and storage restrictions can prevent persistence. Active fights and timed trials restart on reload.

Backups include the travel mode, personal brush examples, discoveries, wing colors and field records. Loading an Unbound save in an older game can drop those fields or misplace Ren. Keep a separate backup of your earlier save.

Practice uses its own temporary journey. Only its best gauntlet score is stored separately. Display and audio preferences stay on the device.

## Performance

Use Settings → Graphics after playing to see the recent frame rate, 95th percentile frame time and render resolution. The sample is local to this session. Start at Low on a phone. If the frame time rises, lower the scale, turn off shadows and keep adaptive resolution enabled. Actual performance depends on the device. Chrome in landscape is the intended phone setup.

## Inspect and verify

- Open [source/tests/index.html](source/tests/index.html) in a browser for the **204 automated checks**. The offline test page uses the production rules and synthetic saves.
- [source/src](source/src) contains the readable JavaScript. The [build script](source/rebuild.py) creates a separate copy in the source folder using the Python standard library. Rebuilding is optional.
- [Training code](source/training/train.py), [held-out results](source/training/results.txt) and [browser integration checks](source/tests/integration.py) are included for reproducibility.

The bundled [Three.js engine](source/THREE-LICENSE.txt) is distributed under its MIT license. The game includes its original meshes, textures, generated prologue narration, six new generated ferryman voice clips and instrumental duel score. Other lines use available browser speech voices, which can depend on the network or device. Subtitles remain available with voices disabled.
