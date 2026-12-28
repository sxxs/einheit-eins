# Claude Code Instructions

"Einheit Eins: Nur noch drei Kerne", isometric stealth game, https://nurnochdreikerne.de/. One project, one repository. Until December 2026 it was the folder `pocket-heist-2` of `sxxs/misc-public`.

**The move is not finished yet.** The game is still being worked on in `sxxs/misc-public`. Until that ends change nothing about the game itself here; `pocket-heist-2/werkzeug/server/nachziehen.sh` brings the changes over. The order of the last steps is in `pocket-heist-2/werkzeug/server/SERVER.md`, section 4. Remove this paragraph afterwards.

## Repository Structure

```
├── pocket-heist-2/        # the game: served as it is, except tests/, werkzeug/, README.md and offline.mjs
│   ├── art/ film/ klang/ lib/
│   ├── tests/             # node and browser tests
│   └── werkzeug/          # renderers for pictures and sounds; server/ sets up and feeds the server
├── .github/workflows/     # checks after every push to main whether the server has fetched it
├── CLAUDE.md README.md LICENSE
```

The folder keeps its old name on purpose: server, `stand.txt` and tests use it.

## Deployment

The own server fetches `pocket-heist-2/` from `main` every two minutes. No GitHub Pages. **A push to `main` publishes.** The action `nurnochdreikerne.de` turns red when a push does not arrive. Changes to `werkzeug/server/htaccess` and `abholen.sh` have to be installed by hand. New kinds of files have to be added to the list in `abholen.sh`, otherwise they are missing online.

`umzug.js` (classic script, first in the head after lz-string) takes over the saves that the old address on github.io hands over behind `#`; `moveIn` in `share.js` checks and adds them. It never overwrites or removes anything. The forwarding pages for the old address are in `werkzeug/server/alte-adresse/`. No request to another host.

Code comments and commit messages in English, everything the player reads in German.

## The game: Einheit Eins (folder `pocket-heist-2`)

Called "Pocket Heist 2" until 2.11. The folder, the address, the storage keys and the codes (`PH2-`) keep the old name: links and saves depend on it. The first screen says "Dominik Herrmann präsentiert / Einheit Eins / Nur noch drei Kerne". New things kept in `localStorage` have to be named there.

Isometric stealth game for two, taking turns: one builds a level, the other solves it and sends the replay back (v2.13.0). Vanilla ES modules, no build step, no request to another host. Read `pocket-heist-2/README.md` first.

**Rules to keep:**
- One finger plays or uses the tool, two fingers always move the camera, also in the editor. A second finger takes back what the first one began (`input.js`)
- The camera rides along by default; moved by hand it stays there until the next order. The editor starts with the hand tool, so nothing is painted by accident
- The simulation in `engine.js` is deterministic and replays depend on it: a change of rules raises `RULES` and keeps the old behaviour for older numbers
- The rendered models look clean, the backdrop is hazy: `age` in `view.js` and `haze.js` bring them together. Dirt must not hide the details of the models
- The place is a station in space. Music: slow and wide like The Expanse, two themes that answer each other (piano climbs in fifths, cello comes down), recorded instruments; the first score was rejected as too much James Bond, its theme lives on in the menu (`menue.py`: slow, no swing, no walking bass). The air of the station must never sound even: `breathe` and `creak` in `audio.js`
- Vera is a machine that gives orders, no friendly drone: her own dark head with one amber optic, seen through a bad camera, heard through a radio, short exact statements without courtesies
- Lights in the floor are worn LED strips (`led` in `view.js`), never even vector lines. What does not shine cannot be switched: a dark corner (`H`) is painted, not lit
- Guards notice within a third of a second, near ones faster; the cloak has one charge and only a data core refills it (asked for: the game was too easy). Every mission must be solvable without the cloak, checked by `tests/play.mjs`
- The player's drone turns to where it flies (`hero0` to `hero15`, `werkzeug/drohne.py`)
- A closed gate is a closed shutter across the passage with one lamp per switch; the switches still missing are pointed out
- Effects are mixed from CC0 recordings. All sounds are rendered by `werkzeug/`, sources in `klang/QUELLEN.md`
- Vera's briefings: three per mission in `briefings.js`, numbers in them are checked against the level. After changing a text run `werkzeug/stimme.py`
- The briefings tell a small story beside the missions, like the mission videos of old strategy games (asked for): `mood` of a briefing changes her voice, her pose and the sound of her room (matter-of-fact, bored, a fly, a visitor behind the camera, an attack, more feeling than she admits), `do` of a line what happens in her picture. What the player has to know is still said in every version. The camera goes close to what she talks about. `?vera=1b` shows one version
- The long explanation is a telephone menu (`dial` in `briefing.js`, `t0` to `t9` in `briefings.js`): the useful sentence comes first in every topic, then the joke that begins at the very beginning. `t3g`, `t4k` and `t5r` replace `t3` to `t5` in levels with yellow gates, without a cloak or with cores in a back. It never blocks: hanging up starts the mission at any moment, any key interrupts
- A success is an event (`cheer` in `app.js`, `daylight`, `triumph` and `waves` in `view.js`, fanfare `triumph.py`): light breaks through the green gate and pulls the drone out. Never upwards, that would look as if she had been picked up. VOLLER ERFOLG for the huge cheering, BRAVO for all others; largest after the first mission and in hard levels, any tap shortens it but the word always stays for a good second (children tap all the time, it used to be skipped), then Vera has a dry comment (`s0` to `s3`). Her comments hint at the plot, they do not explain it
- Missions open one after the other (`reached` in `app.js`), nobody loses what was open before
- Films are listed in `films` (`film.js`): title, subtitles, `after` = index of the mission they follow. They run once, before the next mission, or later for whoever is already further; afterwards they are in the list of missions. `film/dach.mp4` (small scene after mission 3, 1600 wide) and `film/diebe.mp4` (after mission 6, 800 wide) and `film/logbuch1.mp4` (after mission 8, 1600 wide) and `film/lampen.mp4` (after mission 11, 1600 wide), all rendered on the user's Mac, their sources are not in this repository; raise `?v=` when a film is replaced. A new film also needs its name in `kept` in `app.js`, a line in `offline.mjs` and an entry in both browser tests
- The intro film (`film/vorspann.mp4`, 1600 wide, scenes `werkzeug/vorspann.py`, haze, dust, dirt and grain of the backdrop `werkzeug/patina.py`, sound `werkzeug/filmton.py`, player and subtitles `film.js`) runs once before mission 1 and may never hold up the game. It has to be understood without sound. It must not explain why six hatches are empty
- The cheering after mission 1 is far too much on purpose, Vera comments on it (`s0` to `s2`): she praises loudest when she does not want questions. Not every mission may be celebrated that way
- While Vera speaks everything else steps back (`room` in `audio.js`), a fanfare most of all; she must stay clearly louder
- A lure must be out of sight of the guard it calls, and useful: checked by `tests/play.mjs`
- A mission has one idea that can be said in a sentence (4: free order, the lure opens the court from the side; 5: fly behind the wave of current, never against it; 6: closed gates blind the guards too, so press the last switch last) and is measured before it is drawn: straight to a guarded core fails at every moment, or it is no puzzle. Try every way in and start times in steps of 3 or 29 (patrols repeat after 120+42n ticks, wires after 210, standing scanners after 333.3 = 9 x 37), otherwise the rhythm of the guards deceives
- The key core (`k`, grey ring) opens yellow gates (`G`) while it stands in a socket (`F`). It is no loot and may stay behind. Only a tap on the socket (`use`) moves it, flying past changes nothing. A gate hangs on the nearest socket, `cables` in `engine.js`, the cable on the floor shows it. Only the first pick-up of a core fills the cloak
- `cloak:false` in a level: the cloak is out of order there (mission 8, it would get past the open gate). 7: one key, two gates, the guard does not come before the key is understood. 8: close the gate behind you, with the gate open nobody gets home at any moment (`tests/play.mjs`)
- Cores in the back of a guard (`backs` in a level, missions 9 and 10): whoever comes within 1.3 fields behind it gets all of them at once, and the guard sleeps for good. The open back must be readable from every side, from the front only a faint glow shows; asleep it breathes with closed eyes, never looks broken, and nobody explains the eyes, least of all a briefing before they were seen. A tap on the guard itself is safe from behind: the thief waits one field before it until the back turns up and stays there (`drain`, `step`), it must not hide the face. Overview and briefing show the cores above a guard whose back is turned away (`tell` in `view.js`)
- The empty guard (`W` in a level, mission 11) hangs on a hook in the only way out. With three cores (`NEED`) it is woken (`wake`), then two drones are flown in turns (`swap`) and both have to stand at the exit. Before that it is solid, but light passes. Waiting for two seconds unseen a drone ducks and is then only noticed from close by. `g.player` is always the one that is flown, `g.other` the one that waits. The mission has no other difficulty on purpose: the room at the exit is easy, there one learns to switch
- The second drone has one ear bent and rusty (`zwei0` to `zwei15`, `leer14` with dark eyes, from `werkzeug/drohne.py`), always the same ear. Vera denies that she exists: no briefing calls her a drone, a second unit or "ihr"; what she says about it must still tell what to do. What the player has to know about switching is said by the toasts, not by Vera
- In the interface it is "Kern", not "Datenkern"
- `possible` in `engine.js` checks a level with sockets: one key for two gates in a row is not enough
- Nothing of the plot planned for later missions goes into this public repository before it is played
- The route finder counts a wire as 9 fields: a tap across a long bridge must not lead round the back
- Whoever is seen makes the guards wary for the rest of the attempt (`WARY` in `engine.js`, rules 6): they turn to the spot, catch faster, the cloak lasts half as long and a core does not fill it. Whoever is never seen notices nothing of it. The game adapts between attempts without a word (`form`, `learn`, `suited` in `app.js`): from the second failure in a mission on help (`mercy`), after a win at the first try with alarm tighter limits (`strict`). Both are written into the replay as its first move
- Missions 4 and 6 have a harder version with one more guard (`harder`), with a briefing of its own (`h3`, `h5`): it comes after two first tries won, or by the button after a success. Vera never says which version it is. The dialog and the list show it. Always look up a mission with `number(level)`, never with `missions.indexOf`
- Replay and sharing stand small at the bottom after a mission, large only after levels somebody built
- The huge cheering belongs to missions 1 and 3 (`great` in `app.js`)
- The game starts with a first screen (`welcome` in `app.js`): the shaft seen through a bad camera (slow drift, specks, a strip that slips now and then), title, one gold button that goes on where one was. A shared link leads past it. With `?test` it only shows with `&titel`
- No browser plays sound before the first touch, so the first screen begins with "Tippen zum Starten" (the whole screen is the button) and has its own piece, `titel.py`, which is full from the first beat (asked for: the menu loop begins too quietly)
- A quick swipe is exactly one field, a finger that stays flies on (`holding` in `app.js`)
- Safari on the iPad ends the full screen at every quick swipe down and no page can prevent it: the game pauses and offers the way back and the home screen. The save goes there as a code (`STAND.…`, `standing` and `adopt`)
- The missions are a map of tiles that has to fit on one screen without scrolling, also with 20 missions on an iPad. A film sits as a small button between the tiles where it belongs in the story; where there is none, or one that is not open yet, only an arrow: nothing is given away. The intro has its own button at the top
- On a phone only one small line (cores, switches, key) stays at the top while flying. Safari on the iPhone has no full screen: the button explains the home screen instead (`phone` in `app.js`, `manifest.json`)

**Testing:** `node pocket-heist-2/tests/umzug.mjs` (saves handed over by the old address), `node pocket-heist-2/tests/play.mjs` and `node pocket-heist-2/tests/touch.mjs <address>` (browser, touch events) and `node pocket-heist-2/tests/film.mjs <address>` (the film). **Versioning:** `V` in `app.js`, every `?v=` in `index.html`, here and in `README.md`
