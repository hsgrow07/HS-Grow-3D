# User feedback screenshots: what was wrong, and the rule it created
Every rule here is MANDATORY for every new video.

| File | Video | What the user said | Root cause | Permanent rule |
|---|---|---|---|---|
| IMG_1622.jpg | SunWire v1 | "this face shows up, I couldn't understand it" | A disembodied floating head was used as a scene element | NO disembodied heads. Characters are always full-body (or naturally cropped by the frame edge) and doing a visible action |
| IMG_1623.jpg | SunWire v1 | "the building and people scene could be more creative and better" | Crowd was pins/dots, building flat | Crowds are real people (varied full-body toons); environments have detail layers |
| IMG_1624.jpg | SunWire v1 | "in the paper scene we could have shown sheets, only one wire was shown, I couldn't understand" | The idea (telegraph paper burning) was not literally visible | Show the literal thing the VO says: sheets must read as sheets (stack, curled edges, text lines) |
| IMG_1625.jpg | SunWire v1 | "the person in the boat could be seated properly" | Character hovering over the boat | Characters sit IN/ON things: hips on the seat, legs bent, contact shadow |
| IMG_1626.jpg | SunWire v1 | "the full person could be shown in the next scene" | Cropped head-only shot | Prefer full-body shots |
| (no image) | SunWire v2 | "the starting frames aren't fun" | Static establishing shot at the start | Frames 0-60 must have an action hook (something happens, with SFX) |
| IMG_1627.jpg | SunWire v3 | "characters should be seated properly; no character should levitate in the air" | Operator floating above the stool; 3D props tilted off the table | Every character is grounded: feet on the floor or hips on a seat, with a contact shadow ellipse. 3D props sit flat on surfaces |
| IMG_1628.jpg | SunWire v3 | (same) | Character standing above the floor line | Same: check the y of the feet against the floor in every still |
| (no image) | EmuWar v1 | "consider this was made by someone else and regenerate it with more creative skills" | Same side-on medium shot repeated | Every VO line gets its own visual DEVICE; never repeat the camera setup twice in a row |
| IMG_1634.jpg | EmuWar Director's Cut | "I didn't understand this frame" | The gun floated mid-air, the soldier was cropped in a corner, and the target (emus) was not in frame | 1-SECOND CLARITY TEST: the actor, the action and the target are all in the same frame. Props are held by hands or rest on surfaces |
| (no image) | EmuWar Director's Cut | "don't use the same opening in every reel; read the script first, then design" | A reusable opening template | Script-first design.md + devices ledger; openings and finales never repeat |

## Earlier feedback (2D poster + 3D videos, 2026-11-12/13)
- AI still images + text animation = "basic". The user wants real animation, motion graphics and 3D-style scenes.
- SFX must MATCH each on-screen action. No generic gear/click beds. SFX quieter: music bus 0.16, SFX bus 0.32, master -14 LUFS.
- Remove dead air from the VO (tighten_vo.py), so the voice sounds natural.
- Captions overlapped on-screen text, so the caption band is y 1150-1450 and no other text goes there. Big type starts at y >= 400.
- 3D elements blended into the background, so add ink outlines on all meshes and value contrast between ground and objects.
- 3D needs detailed props and individual varied workers, so it feels real.
- Replies to the user are in Roman Urdu or English only.
