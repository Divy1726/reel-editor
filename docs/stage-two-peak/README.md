# Stage-Two Peak Redo — Approved by Divy, integrated into m2d

- Exact 17 characters, 6 shows, no extras, no Doraemon character.
- Researched per show (GitHub/Reddit/internet/model sheets/wikis), brief + sources in each show folder BRIEF.md.
- Unique SVG per character (600x900), no generic template, detailed real show backgrounds.
- Renderer params per show + merged params-all-17.json.
- Renders visually verified by coordinator: one-per-show + all-17 montage + each show proof strip.

## Backgrounds (Divy confirm)
- Friends: Central Perk orange sofa, coffee table, counter, window, menu.
- Doraemon-show: school / street / Nobita room.
- Shinchan: Kasukabe Nohara house / Futaba kindergarten / Suotome mansion.
- Family Guy: Griffin living room sofa, TV, stairs.
- Johnny Bravo: Aron Beach / Aron City Gym.
- Popeye: dock / ship, spinach.

## Honest defects (not claiming OG)
- Friends faces cartoon-generic; likeness from hair/outfit/prop/set, Rachel hair straighter than Rachel cut, pony logo small.
- Shizuka violin slightly guitar-like; Nobita slump mild.
- Peter sleeves wing-like, stairs partly occluded; Brian martini paw behind stem.
- Mitzi minor character, recognition relies on canon cues + label.
- Popeye flat cel vector, no painterly paper grain of approved image; forearms oval.
- Nene outfit yellow top/pink skirt per spec; approved reference pink top/yellow skirt — swap available.
- Ai-chan hair-flip curl blobby.

## Status
- Rendered + checked: yes.
- Pushed: yes, existing m2d branch (see git log).
- Tested on Divy PC: no.
- Cards: public/cast/M2D/stage-two/*.svg (peak, replaces generic) + proofs/.
- Params wired: src/stageTwoPeak.js, stageTwoCast c.peak/c.card, character JSON peak field.
- Next: Divy PC npm test + render check.
