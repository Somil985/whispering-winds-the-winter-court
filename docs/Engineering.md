# Inside the Winter Court

## The Unbound Provinces

The main change is the relationship between space and progression. The original roads derived a pass from the character’s northward coordinate. Open provinces query an authored set of story positions instead. Ren can reach a later site first. Clearing it awards that site, then releases the earliest unseen scene. The keeper checks the other nine seals in its own province. The original vow still controls access to the next province. The serialized cleared and seen sets serve different purposes.

| Module | What it owns |
| --- | --- |
| [Frontier](../source/src/frontier.js) | Six deterministic road graphs, sample points, height and pond functions, gear ledger and bounded save fields. The map, movement, trail geometry and field challenges share these coordinates. |
| [Highlands](../source/src/highlands.js) | Nine 80 m tiles around Ren. Each tile owns terrain buffers, disposable instances, blockers and light sources. Shared models and materials remain live as tiles turn over. |
| [Roam](../source/src/roam.js) and [WildMap](../source/src/wildmap.js) | Discovery, encounter prompts, travel styles, fast travel and gliding. The two charts reuse a cached province drawing. |
| [WildRules](../source/src/wildRules.js) and [Legends](../source/src/legends.js) | Renderer-independent rules for three recurring field activities and six different regional encounters. [Hunts](../source/src/hunts.js) and [Myths](../source/src/myths.js) own the canvas, 3D props and input. |
| [Ferryman](../source/src/ferryman.js) | One optional account per province, a six-name collection and bonus scene. Six generated MP3 clips are embedded in the build. Closing the panel releases the current voice. |
| [Keepers](../source/src/keepers.js) | Six distinct procedural articulated bodies. Joint transforms drive a fixed set of instance buffers. The original model still serves regular opponents. |

The application uses one private JavaScript scope. The rules have input and output boundaries that the test runner can exercise independently. The rendering and input adapters still share live scene state. The game retains the linear layout as a travel option. The new areas stream within a province, with a transition between provinces.

## From an input to a decision

**A brush stroke.** The player draws into a canvas with a mouse or a finger. [Desk](../source/src/desk.js) captures one pointer, samples at most 1,600 positions and rejects very small strokes. [Rites](../source/src/rites.js) resamples the stroke at 32 evenly spaced distances and normalizes its coordinates. It filters taps, straight swipes, nearly flat lines and excessively long scribbles. A network with 64 inputs, 32 ReLU units and six softmax outputs then scores the six forms. A top score below 0.65 produces a retry. Recognition works in either direction.

In The lost script the result advances a sequence. In Ink bonds the player confirms an effect that can alter stamina use, posture damage, healing, resolve or sword art damage. There is a direct selector for players who find drawing difficult. Every story gate also keeps its original puzzle option.

[Training](../source/training/train.py) starts with six geometric templates. The generator varies direction, aspect ratio, rotation, individual points, noise and closed-shape starting points. It creates 7,500 examples for fitting and early stopping, then 1,800 separate evaluation examples. The classifier identified **1,797 of 1,800** labels on that synthetic holdout. All three errors classified stars as circles. This measures classification on synthetic inputs before the browser’s rejection rules. Human handwriting accuracy remains unmeasured. Confidence is a model output and can be wrong.

[The weights](../source/src/brushWeights.js) are rounded and embedded as data in the playable page. The game never needs the trainer. To reproduce training in a working copy, use Python with NumPy 2.3.5 and scikit-learn 1.8.0, then run `python3 source/training/train.py`. The command overwrites the weights in that working copy. The seeds and original [confusion matrix](../source/training/results.txt) are included. Floating-point results can vary across machines.

**Personal examples.** When teaching a mark, the game retains up to four normalized 32-point strokes per class. It compares each stroke in both directions. A personal match needs mean squared error below 0.056 and a margin greater than 0.012 over the runner-up. Otherwise the network handles the stroke. Test brush scores six freshly drawn marks in a known order without adding them to the example bank. A personal run is a usability check. The supplied model benchmark still uses synthetic data. No independent human recognition rate is claimed.

**A keeper’s prediction.** [Opponent](../source/src/opponent.js) uses a separate online multinomial logistic regression for each keeper. Eleven features encode a bias, distance band, phase band, previous move indicators and last observed reaction. The four labels are parry, dodge, pressure and distance. Each keeper has 44 bounded weights.

1. The combat pattern proposes a move. The model forecasts the player’s response before the windup begins.
2. After at least three observations and at least 0.48 confidence, a prediction may change the move. The allowed counters depend on range. A swap starts a cooldown of two further tactical selections. Fixed follow-up strikes and signature spells use their own timing.
3. The attack commits and displays its tell. A defense can supersede an earlier attack in the observation. At resolution, distance without an explicit action counts as a retreat. Inactive close-range exchanges are skipped.
4. One update uses a learning rate of 0.21, a weight retention factor of 0.988 and bounds of ±3. A change in the player’s habits can reverse the prediction. Only the next eligible selection can change.
5. [Rival](../source/src/rival.js) presents the changed attack, the prediction, its confidence and the response counts in the Duel record. Counter choices, dialogue and signature hazard patterns are authored. Models score strokes and player behavior.

**Counter selection.** After predicting the likely response, the keeper compares three authored candidates for that response, filtering moves by range. A simple upper confidence bound favors useful counters while revisiting less-tested ones. The reward is the player’s lost vitality divided by 24 minus the keeper’s lost health divided by 45, clamped to the range −1 to 1. It is measured at the next selection or fight end. Damage from hazards or a follow-up inside this interval can affect credit. Each keeper stores 12 bounded counters, one per forecast and option. Duel record shows the most recent swap and trial counts.

The local save keeps learned weights, optional normalized examples, counts and the most recent adaptation. It contains no raw drawing, key log or voice recording. Both models run locally with no API. Browser speech synthesis for later dialogue is optional and can use online voices. The generated opening performance and original score are bundled assets.

## Boundaries in the game code

The standalone page runs classic JavaScript in one private scope. [The build script](../source/rebuild.py) lists the script order, checks that every source module is included once, and embeds CSS, Three.js, its license, meshes, textures, audio and code. The game opens from local storage without module requests or a server. The WebGL scene, input, movement and legacy encounter code still share some live state.

| Owner | Responsibility |
| --- | --- |
| [Journey](../source/src/journey.js) | Creates a campaign, handles gate completion, province unlocks, the ending thresholds and serialization. |
| [StorageSlots](../source/src/storage.js) and [backups](../source/src/backups.js) | Handle browser access, practice restrictions, backup validation and preferences. Browser access is injectable for tests. |
| [Boards](../source/src/boards.js) and [gardens](../source/src/gardens.js) | Generate or step the same rules the browser tests run. |
| [Routes and Echo trials](../source/src/routes.js) | Present the choice of route and start a temporary journey for practice. The original board state survives clearing a gate by another route. |
| [Oath](../source/src/oath.js) | Owns a run’s health, rewards, victories and terminal states. Duplicate settlements and unavailable choices are rejected. |
| [Field](../source/src/field.js) and [Desk](../source/src/desk.js) | Reuse trial objects in the world or run a canvas activity. Closing a canvas aborts its listeners and cancels its animation request. |
| [Combat](../source/src/fight.js) | Handles stamina, attack timing, contact checks, hit-stop, phases, counters and hazard disposal. |
| [Letters](../source/src/letters.js) | Places one boat per province. A separate collection unlocks the optional scene without affecting the ending thresholds. |

A campaign retains the key `winds.court.v1` and format 1 backups. The optional `extra` record stores route history, letters, ink and the keeper models. The nested `front` record also stores the layout, discoveries, unique rewards, time of day, equipment, trials, voice story, pin and brush examples. A missing layout loads the classic road coordinates. Older saves use empty defaults for these additions. The separate `winds.oath.best` slot stores a number from zero to six. Leaving Echo trials reloads the title, discarding the temporary journey.

## Reproduce the checks

**Browser only.** Open [the regression page](../source/tests/index.html) from the extracted folder. It exercises the production modules with deterministic inputs. The release passed all 204 checks. Coverage includes both rounds of each of the 34 puzzles, all 577 moves in the 24 garden solutions, each thread chart, simulated ferry steering at three frame rates, all six marks in both directions, keeper learning and reversal, gauntlet transitions, invalid backups, unavailable storage and ending thresholds. Three progression tests serialize and load after each gate using passages, original boards or a mix.

**Optional development commands** run from the extracted root.

| Command | Purpose |
| --- | --- |
| `python3 source/tests/verify_release.py` | Rebuilds in memory, compares the exact bytes, checks launcher links and compares guide moves with test inputs. Standard library only. |
| `python3 source/rebuild.py` | Writes a separate `source/index.html`. The game in the root folder stays untouched. |
| `node source/tests/run.cjs` | Runs the same rule checks plus comparisons between game data and the companion wiki. No npm packages are needed. |
| `python3 source/tests/integration.py` | Requires Python Playwright and Chromium. Set `COURT_CHROMIUM` to an existing browser executable if needed. Uses a fresh browser context and a temporary instrumented copy. |

**Added coverage.** The tests exercise map reachability and terrain, flight order and timeouts, fishing at 24, 60 and 120 time steps per second, compensated and missed shots, winning and idle sequences for all six wild tales, replay-resistant rewards, personal samples, counter feedback, and wide coordinates in saves. The optional command line runner compares the road polylines and map icons against the wiki data.

**Frame timing.** During live play the renderer keeps a rolling window of 240 frame intervals. The Graphics tab shows mean throughput, 95th percentile interval and canvas resolution. Pause and hidden tabs are excluded. These timings describe the player's own recent session. Headless results are unsuitable estimates for a physical phone.

**Scope of verification.** Chromium with an 844 × 390 touch viewport opened the launcher, wiki and live WebGL duel. The integration harness checked settings, story entry, movement, map, touch attack, a letter, board input, drawing, saving, continuing, six keeper simulations, travel styles, gliding, camp menus, field activities, a gauntlet reward and campaign isolation. A separate sequence visits all 60 sites in shuffled order and calls the completion handler directly to check story order, keeper gates, vows and ending transitions. It advances fixed time steps, sets health to reach phases and places the character at targets for specific tests. These checks cover state and input handling. Difficulty, sustained frame rate on a physical Android handset, every voice and a complete human playthrough remain unverified.

A same-path migration check in Chromium created a Riverbound save with two completed sites, a letter, an offering, a bound mark and a keeper record. The Unbound build resumed at the same road position. Switching to free travel and reloading retained the checked progress. Always export a backup before replacing a real game.

The release comparison against the original game confirmed the same 60 named crossings, 262 lines of crossing dialogue, prologue, vows, three ending scripts, province and boss lists, original model files, JPEG textures and audio.
