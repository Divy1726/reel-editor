# ReelForge audit follow-up

Branch `script-to-reel`. The supplied report used an older main snapshot. The entries below describe the checked-out implementation. A render smoke test detects execution errors. It cannot grade an actor's performance.

## Using the changes

* In Script to Reel → Settings, new drafts start at 720p. Choose 540p to rehearse, or 1080p for more detail. A saved draft retains its choice. Export resolution is separate.
* Use Script to Reel → Scenes → Sound effect. Choose the level, and for point cues, the start position within that shot. In the script, use a scene field such as `SFX: Radar`. Explicit None suppresses automatic spot cues. Set ambience separately.
* For an audio file you have permission to use, import it into the editor, open its media details and select **Add sound effect at playhead**. This adds a non-looping clip to Music. Trim, split, move or mute it there. Add it after generation because a new timeline replaces manual timeline work.
* Ask AI → request a voice retake → optionally enable **Refresh mouth movement in the generated opening**. Apply unrelated Director edits in another batch. The default keeps video unchanged. Imported footage does not have an editable actor rig.
* The creative brief can include one direction per line such as `Diagram 2: wave`, `Diagram 3: pendulum` or `Diagram 4: map | Capture -> Process -> Display`. These refer to the 1-based spoken line. Use a solo Lab scene with Point, Type, Talk, Stand, React or Listen. For a cut to the screen choose Push in. The display uses an illustrative diagram, with the labels you supply. It does not fetch facts or call a simulator.

## Finding-by-finding status

| ID | Status | Change or remaining constraint |
|---|---|---|
| RF-001 | Fixed | Reveal keys include both cast members. Solo keys still ignore unrelated cast. Background packets include a renderer version. |
| RF-002 | Verified | The branch already retained the action override clock. A new nested Run and mood regression protects it. |
| RF-003 | Fixed | Camera-space depth and clipping-plane checks reposition an invalid camera before projection. |
| RF-004 | Fixed | Auto accepts direction notes. Explicit controls take precedence. |
| RF-005 | Fixed | SRT resolves review text at local patch boundaries and merges equal contiguous text. |
| RF-006 | Fixed | Split and trim intersect and rebase style and level ranges. Video replacements keep source frame coordinates. |
| RF-007 | Fixed | Hook, Director and final frame counts use the same tolerant ceiling convention. |
| RF-008 | Fixed | Unknown, non-finite or implausible GPU readings prevent offload and overlap. |
| RF-009 | Partial | Additional named humanoid chains, clip priority and a procedural fallback using measured lengths. Unmapped or non-humanoid assets can remain static. |
| RF-010 | Partial | VRM adds wrist targets for typing, clapping and driving plus procedural cheering and dance. Interactions depend on the rig. |
| RF-011 | Partial | GLB and VRM foot references and gait contact flags feed slip measurement. No universal terrain solver. |
| RF-012 | Partial | Measured GLB arm lengths and shared two-link reach. Custom hand offsets still require calibration. |
| RF-013 | Partial | Continuous GLB blink clock and vertical VRM gaze. Face channels depend on morph availability. |
| RF-014 | Partial | Manifest distinguishes actor instance and definition. The main dialogue editor still uses two on-screen role slots. |
| RF-015 | Partial | Explicit and Auto priority, continuity and display inserts. Existing camera branches remain. |
| RF-016 | Partial | Sampled face rays against bounded eligible custom meshes and placed props. Flags possible occlusion. No whole-world collision solver. |
| RF-017 | Partial | Wide framing considers planted feet and held props where anchors exist. Intentional close-ups remain exempt. |
| RF-018 | Partial | Consecutive locomotion across cuts shares a travel center. Long passes over 12 scene units receive a boundary warning. |
| RF-019 | Partial | Reveal render target is capped at 1280 px on its long edge. Full scene quality remains selectable. |
| RF-020 | Partial | Reusable geometry cuts setup work. Isolated stage instances still rebuild between different shots. |
| RF-021 | Implemented | Bound decoded static prop geometry to 24 MiB and coalesce concurrent parses. Clone before per-stage disposal. |
| RF-022 | Partial | Batch repeated static trees using instancing. Dynamic vehicles remain separate. |
| RF-023 | Partial | Static custom meshes participate in obstruction checks. No authored navigation or custom interaction manifest. |
| RF-024 | Improved | Preflight GLB and VRM texture, primitive and vertex limits. Reject repeated ZIP entries and excessive manifests. |
| RF-025 | Partial | 384 MiB or 80 entries trigger reclamation of retired undo history assets. Active and undoable media remain pinned. This is a soft budget. |
| RF-026 | Deferred | No deletion or migration of persistent user media. |
| RF-027 | Improved | Both muxers write 1 MiB chunks to positional Blob storage. Browser allocation policy still controls actual RAM and disk use. |
| RF-028 | Measured | Whole-track offline mixing remains for continuous ducking and mastering. Tested up to 60 seconds. |
| RF-029 | Partial | Existing queue checkpoints remain. No global persistent shot library. |
| RF-030 | Improved | Shared H.264 configuration and encoder preflight. Final export still has additional runtime retry logic. |
| RF-031 | Implemented | Practical 720p default, 540p draft and 1080p option. No automatic quality reduction of existing projects. |
| RF-032 | Improved | Preview and draft shadows reduced. Offline frames captured immediately without preserved drawing buffer. |
| RF-033 | Partial | Existing background GPU reservation plus stricter telemetry checks. Concurrent apps still compete for resources. |
| RF-034 | Deferred | Speech retains isolated workers. No persistent model daemon or new weights. |
| RF-035 | Improved | Review and AI Studio open on demand. Large production bundle warnings remain. |
| RF-036 | Excluded | Portable backup excluded by request. |
| RF-037 | Partial | Save errors surface with quota context. No cross-tab merge or backup changes. |
| RF-038 | Partial | Shot manifests distinguish reveal participants. A dynamic multi-actor casting schema remains open. |
| RF-039 | Existing restriction | Imported costumes remain embedded. Automatic arbitrary mesh fitting is unsupported. |
| RF-040 | Improved | Probe video and audio support, require real narration packets and verify Chrome decoding. No universal hardware or player certification. |
| RF-041 | Implemented | Optional audio-linked mouth refresh uses the new take's amplitude over the targeted generated range. |
| RF-042 | Partial | Local Turbo tested with a real retake. Full Director assertions use fixtures. No blanket quality certification. |
| RF-043 | Partial | Synthetic GLB chains across the action list, selected real import checks and built-in render samples. No exhaustive certification of arbitrary files. |
| RF-044 | Partial | Slip, grip and sampled occlusion diagnostics. No general mesh penetration solver. |
| RF-045 | Improved | Separate modules for the writer, local accents, diagram rendering, mapping and shared reach. |
| RF-046 | Deferred | Existing muxer retained behind the common writer. A complete migration needs checkpoint and playback compatibility checks. |
| RF-047 | Partial | Local worker failures include task, device mode, thread count and exit code. No user scripts or raw audio are added to diagnostics. |

## Verification

Run `npm test` and `npm run build`. With the local server on port 5173 use `npm run test:stress`, `node tests/stress-long.mjs`, `node tests/full-director.mjs`, `node tests/diagrams.mjs`, `npm run test:script` and `npm run test:browser`. The optional live voice test uses `FORGE_LIVE_VOICE=1` with `node tests/review-voice.mjs`. Browser fixtures use disposable profiles. No production projects are required.

The long export test uses kinetic text and a synthetic audio track. Windows desktop playback, lock-screen behavior, and a full minute of complex live 3D are separate workloads.

## Reference scope

[ZapSplat standard licence](https://www.zapsplat.com/license-type/standard-license/) was checked for redistribution limits. No sound library was copied. [Techartist](https://iamtechartist.com/) informed the simulator display and [Learn Anything](https://learn-anything.xyz/) informed the linked topic display. The implementation draws its own graphics, uses the supplied labels and synthesizes audio locally.
