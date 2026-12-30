WHISPERING WINDS
The Winter Court  /  Final Edition


QUICK START

1. Extract the entire ZIP into one folder.
2. Open index.html in the main folder to play.
3. To use the optional guide, open the wiki folder and double-click
   Whispering-Winds-Wiki.html. You can keep it open in a separate tab.

For the game, use a browser that supports WebGL 2. Chrome or Edge with
graphics acceleration enabled is recommended. Both the game and the wiki
open directly in a browser. No installation or local server is required.


FILES IN THE MAIN FOLDER

index.html                         Play the game.
README.txt                         Read setup instructions and controls.
wiki/Whispering-Winds-Wiki.html     Browse the offline companion guide.
source/                            Inspect or rebuild the game.


THE WIKI  /  SPOILER WARNING

The wiki contains the full story, dialogue, puzzle answers and all three
endings. For a spoiler-free first playthrough, use the controls below and
leave the wiki closed.

To look up a specific crossing, select Search or press / in the wiki.
You can also browse by province, filter missions and bookmark pages.

  Story and characters    Follow the six chapters, read the dialogue and
                          see when each character speaks.
  Missions and atlas      Explore all 60 crossings, side activities,
                          offerings and trail maps.
  Puzzle solutions        Step through 68 puzzle rounds and 24 stone
                          gardens. Bell sequences change on each attempt.
                          Use Bell notes to record the pattern you hear.
  Combat and controls     Check sword combos, boss tactics, keyboard
                          shortcuts and touch controls.
  Choices and endings     Enter your choices and discovery count to check
                          which endings are available.

The wiki works offline and does not read or change your game save.
Its bookmarks are separate from your progress in the game.


FIND YOUR WAY

The compass in the top right rotates with the camera. Select it or press N
to open a larger, north-up map of the current pass. The white arrow shows
your view. Gold marks the story seal and passage, blue marks an optional
stop and pink marks an offering.

Select a destination in the list to track it. Press G or select Marker to
show or hide the world marker and distance. The marker starts off. If the
game has captured your mouse, press Alt to release it.

Tracking returns to the story route when you finish a tracked side activity
or leave the pass. You always control Ren. The map and marker hide during
battles, trials and conversations. You can disable either one under
Settings > Camera.


KEYBOARD AND MOUSE

Movement and camera
  W A S D or arrow keys    Move
  Hold Shift               Sprint
  Hold Z                   Walk
  Space                    Jump
  Mouse                    Look around
  V / B                    Rotate the camera
  Alt                      Release the mouse
  E                        Interact

Swordplay
  Left click or F          Light attack
  Right click or R         Heavy attack
  Middle click or Tab      Toggle focus during a duel
  C                        Parry
  Q                        Dash
  X                        Use sword art at full resolve

Navigation and menus
  J                        Journal
  M                        Atlas
  G                        Show or hide the marker
  N                        Open or close the trail map
  P or Escape              Pause or close a menu

Story scenes
  Enter or Space           Advance a line of dialogue
  P                        Pause or resume a scene
  Space                    Pause or resume the prologue
  Escape                   Skip the current scene

Stone gardens
  Arrow keys               Move the crane
  Z                        Undo the last move

Click the scene to capture the pointer. If the browser blocks capture,
drag on the scene to turn the camera. Escape may release the pointer first.


TOUCH CONTROLS

Play in landscape mode. Use the left stick to move and push it toward the
edge to sprint. Swipe the scene to look around. Double-tap the scene to
toggle focus in a duel. Use the buttons on the right to jump and fight.
Tap the interaction prompt when it appears.

Some mobile file managers open HTML in a limited preview. If either page
does not load correctly, open the extracted HTML file in a full browser.


ATTIRE AND SWORDPLAY

Open Pause > Attire to choose one of four outfits. Use the arrows to rotate
Ren in the preview. You can change armor weight and sashes separately.

Quick follow-up attacks favor rising cuts. Later clicks favor downward
strikes. Try light then heavy for Needle in rain, or light, light, heavy
for Falling star. A control reminder appears in the lower right during
boss fights.

The hit counter tracks consecutive hits. The sword trail shifts from white
to gold over eight hits. A miss, taking damage or going 1.65 seconds
without a hit resets the counter. Practice outside combat using the Chain
display.


SAVES AND BACKUPS

The game saves progress in your browser. Keep index.html in the same
location and use the same browser profile when you return. Private windows,
clearing site data and blocked local storage can make saves unavailable.
Leaving or reloading a fight or timed trial restarts that encounter.

To back up progress, open Settings > Save files and export a JSON file.
To restore progress, open Settings > Save files on the title screen,
select the backup, review the progress and choose Restore. This replaces
the active journey in that browser.

Backups include travel, choices, inventory and puzzle progress. Display
and sound preferences stay on each device.

If you are upgrading an existing copy, export a backup first. Close the game
and keep a copy of the old HTML elsewhere. Place the new index.html at the
exact path of the old one. The Winter Court uses the original save key
winds.court.v1. Your Six Roads save is separate.


SOUND, GRAPHICS AND ACCESSIBILITY

The prologue includes a generated voice performance. Later dialogue uses
the browser's English speech voices when available. Some voices require
an internet connection. Subtitles work without speech. The original
instrumental duel score is included in the game.

Settings > Graphics
  Low is the default on touchscreens. Medium is the desktop default.
  High adds shadow detail and cinematic depth of field. Ultra adds a
  shadow from a nearby light and more fog samples. Adaptive resolution
  adjusts the render scale during play. If the game slows down, choose
  Low, reduce the render scale or disable shadows. Film grain and bloom
  have separate switches.

Settings > Camera
  Adjust sensitivity, distance, inversion, cinematic effects and camera
  shake. You can also change map and marker visibility.

Settings > Audio & access
  Adjust volume, toggle voices, enable high-contrast subtitles or reduce
  flashing. Some fire, spell and sword effects remain animated.


WORLD AND CINEMA

The journey spans six provinces and 60 passes. The game renders its world
in real time using WebGL. Fog combines depth samples, particles and
lighting. Reflections use surface roughness, local highlights and an
environment map. Masked apparitions appear during dialogue scenes.


SOURCE AND LICENSE

The main index.html contains the game code, engine, meshes, textures,
prologue and battle audio. The wiki is a separate, self-contained page.
Neither page needs the source folder to run.

The source folder contains the editable game code, original assets,
layout and bundled engine. To rebuild the game, open a terminal in the
source folder and run the following command with Python 3.

  python3 rebuild.py

The script uses only the Python standard library. It writes a separate
source/index.html and leaves the playable copy in the main folder intact.

Three.js is bundled under the MIT license. See source/THREE-LICENSE.txt.
