# design.md: The Great Emu War (Director's Cut), 44.7 s
## Story DNA
- Topic: 1932, the Australian army vs emus. Tone: deadpan comedy-history. Strangest fact: the emus won. Payoff: "The emus kept the wheat."
- Opening hook (from the story's world): a 1930s NEWSREEL (a Fox Movietone cameraman really filmed it). Soldiers march, a title card, "WAR!" slams in, then a FILM BURN into colour on "birds".
- Finale: an Iwo Jima silhouette parody with emus raising a wheat stalk, a wink to camera, and a newsreel THE END "(of the wheat)" with an iris close = a callback to the opening.
## Shot list (frame = 30 fps global)
| # | f | Line | We SEE (who/doing/what) | Camera | Device | Trans in | SFX | Music act |
|---|---|---|---|---|---|---|---|---|
| A | 0 | November 1932. Australia declared war... | Soldiers march past the newsreel camera; the WAR! card slams | push-in, gate weave | period newsreel | cut | projector, march, stamp | newsreel march (lo-fi) |
| A2 | 120 | ...on birds. | Film burns into colour, an emu ECU chewing, staring into the lens | snap to ECU, zoom into the eye | film burn + ECU | burn | film_burn, munch, scratch | silence then pizzicato |
| B | 164 | Twenty thousand emus were eating the wheat belt | Parchment map of Australia, an arrow draws, emu icons swarm, counter 0 to 20,000 | push-in to the region | map + counter | iris | counter_roll, pops | comedy pizzicato |
| C | 252 | So the army sent Major Meredith. Two machine guns. Ten thousand bullets. And a newsreel camera. | Game LOADOUT: the Major salutes, slots fill per word, the last slot is "EMU INTEL x0" | static UI + pops | game inventory | whip | level_up per slot, stamp | pizzicato |
| D | 458 | At a dam, a thousand emus walked straight into the ambush. | Soldiers behind sandbags (fg), the herd approaches at the dam (bg) | rack focus fg to bg | rack focus | zoom | footsteps of the herd, gulp | dusk tremolo |
| E | 580 | Then... the gun jammed. | Gunner behind sandbags firing at the emus (dust kicks), then *click*, FREEZE, JAMMED stamp; then the emus SCATTER | snap zoom, freeze, chaos wide | freeze frame + scatter | flash | machine_gun, casings, click, record_scratch, stamp | silence on the freeze |
| F | 654 | So they bolted a gun onto a truck. The emus outran it. | Truck chase with a racing HUD, the position board swaps to "1 EMU", OVERTAKEN! | tracking chase | racing HUD | whip | engine, skid, boing | oom-pah chase |
| G | 776 | Every flock had a six-foot lookout. | Tilt-up of the lookout emu with a 6 FT ruler, then binocular POV, then a squawk | tilt-up, POV | ruler + binoculars | flash | creak, squawk | pizz suspense |
| H | 850 | The major said they faced machine guns like tanks. | Typewriter types the real quote, "TANKS" circled red, MATCH CUT to an emu with treads, PING! | macro typewriter, match cut | typewriter quote | zoom | typewriter, bell, ping | anthem sting |
| I | 954 | His report listed no casualties... except their dignity. | Top-down desk: report fields type in, a NONE stamp, red pen writes "DIGNITY: LOST", stamp slam + shake | top-down | desk document | slide | paper_slide, scribble, stamp | bassoon walk |
| J | 1086 | The army pulled out. Came back. Pulled out again. | Same static wide: the truck exits and returns, faster each time; emus' heads follow like tennis | static on purpose | repetition gag | flash | engine x3 (faster) | repeated phrase, faster |
| K | 1204 | The emus kept the wheat. | Iwo Jima parody with a wheat stalk at golden hour, a hero emu winks, THE END card | slow push, iris close | iconic parody + wink | dissolve | fanfare, wink_ding, projector | triumph fanfare |
## QA fixes
- E (f 580-627): the gun floated with the soldier cropped in a corner and no emus visible (user: "I didn't understand this frame"). Rebuilt with the gunner behind sandbags, both hands on the gun resting on a bipod on the bags, and 5 emus at the dam on the right with dust kicks only.
- K: finale emus overlapped into a blob, so they were spaced 160 px apart.
- C: loadout slot positions; G: truck/emu placement; H: typewriter paper carriage; B: wheatbelt label.
