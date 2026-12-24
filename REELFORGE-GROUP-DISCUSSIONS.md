# Group discussions in ReelForge

Use this guide with [the master prompt](REELFORGE-MASTER-PROMPT.md) for a café scene, family conversation, team meeting, panel, or fictional satire. The same syntax works for regular characters, political portraits and compatible custom actors.

## Start with a working pair of files

| Example | Creative brief | Full script |
| --- | --- | --- |
| Three friends and a coffee bill | [Cafe brief](examples/Group-Cafe-Brief.txt) | [Cafe script](examples/Group-Cafe-Script.txt) |
| The Emergency Relationship Summit, fictional satire | [Summit brief](examples/Group-Summit-Brief.txt) | [Summit script](examples/Group-Summit-Script.txt) |

1. Open **Script to Reel → Create**. Choose Clay and 9:16. Use Auto with explicit hook tags. Upload mode plays an existing opening video.
2. Paste the brief into **Creative brief**. Paste the other file into **Voiceover script**. Leave out Markdown fences and explanations.
3. Check **Named speakers** below the script. An automatic match shows the resolved character. Change it here to cast someone else. Give each speaker a separate voice profile if you want different voices. Shared defaults sound alike. An existing narration track supplies all speech.
4. Choose **Generate complete reel**. Check the names, left-to-right order, location and dialogue in Story review before approving. Preview scenes is also useful for checking composition.
5. Review the wide shots and the cuts immediately after them. Change the cast order in the group tag, edit the named bindings, then regenerate. Unlock any shot that must change. Check voice timing separately. Keep a line after the closing hook.

## Three different decisions

| Decision | Where it goes | Example |
| --- | --- | --- |
| Who speaks | Named speaker tag | `[boy: Arlo, confused]` |
| Who is visible in a group | Ordered list immediately above the shot | `[group: Arlo \| Nia \| Kian]` |
| Where and how to stage it | Scene tag | `[scene: Both \| Cafe \| Talk \| Wide \| Warm \| No crowd \| Confused]` |

The list applies to **one spoken line**. Repeat it for another wide shot. Remove it and use a fresh solo scene tag for a close-up. Use 2–5 different names per shared shot. More people can participate in the reel across cuts. Keep one speaker per line. A group of five will look small in a vertical frame. Use close-ups for subtle reactions.

```text
[hook]
[group: Arlo | Nia | Kian]
[scene: Both | Cafe | Talk | Wide | Warm | No crowd | Confused]
[boy: Arlo, confused]
Who ordered three coffees on my card?

[scene: Girl | Cafe | Talk | Close | Warm | No crowd | Deadpan]
[girl: Nia, deadpan]
You did. You said it was on you.

[group: Arlo | Nia | Kian]
[scene: Both | Cafe | Talk | Wide | Warm | No crowd | Smirk]
[boy: Kian, sarcastic]
Should we cancel the cake?
[/hook]

[narrator, calm]
Choose your words carefully.
```

Arlo and Kian share Boy but have independent names and model bindings. On the last wide shot Kian speaks from screen right. Nia and Arlo receive no speech signal. The neutral narrator remains off camera. A narrator line with a group tag shows silent listeners.

## Casting rules

- Keep Boy or Girl consistent for each name. These are library and voice categories. A political portrait is available in either. Use one of the categories enabled for an imported character.
- Use the exact library name for a built-in character. Political portraits also support a unique last word such as Trump, Modi or Putin. Use the full name for multi-part names. Match the **same spelling** in the group and speaker tags.
- A story alias like `[boy: Dev, calm]` is fine. Assign Dev to a character in Named speakers. Installed models may require manual selection and preparation. Use reel cast deliberately selects the role fallback on solo shots. In a group, choose a specific character for each name.
- Every name in a group needs a named speaker tag somewhere in the script, even if they first speak later. For one silent extra use Scenes → Supporting character on an ordinary shot. Crowd settings are separate.
- Use `Both` without a group for the standard two-position shot. It uses one current person per role. For two people sharing the same role, explicitly list both names in a group.
- In a solo reaction cut, if Nia speaks while Arlo listens, use a Boy Listen scene and a Girl Nia speaker tag. The most recently cast Boy will be visible. If several people share Boy, establish the listener first or check the per-shot casting in Scenes.
- The group shot reserves a wide performance view. Use Sit for a seated meeting and Talk for a standing discussion. Use standalone shots for walking, driving, close reactions, prop inserts, hugs or special camera moves. One group uses a shared location and lighting. Avoid group tags during a phone call or a hidden reveal.
- Shared role wardrobe settings can affect multiple actors. Use original outfits for distinct silhouettes. Named voices and models are independent. Speaking order does not change the seating order.
- Keep the animated dialogue between `[hook]` and `[/hook]`. Add at least one non-hook line and use `[outro]` for the ending. Limit the script to 80 spoken lines and 10,000 characters.

## Brief template

```text
STORY
Describe the premise, what each person knows and the final reversal.

CAST AND CONTINUITY
Boy: Arlo, impatient host. Girl: Nia, calm friend. Boy: Kian, amused witness.
Screen order from left to right is Arlo, Nia, Kian.
Keep everyone at the same cafe table. No crowd. No costume changes.

PERFORMANCE AND SOUND
Arlo starts confused. Nia stays dry. Kian waits for the last beat.
Keep the room quiet under dialogue.

HOOK SHOTS
0-3s | Both | Cafe | Talk | Wide | Warm | No crowd | Confused
Arlo speaks. Nia and Kian look toward Arlo.
Boy: "Who ordered three coffees on my card?"
```

Use the role plus exact quoted dialogue for each timed anchor. Keep the name in the visual note and in the actual script speaker tag. Timings guide the edit. Voice duration determines final cuts.

## Prompt to reuse with a writing assistant

> Use REELFORGE-MASTER-PROMPT.md and this group guide. Turn my concept into exactly two paste-ready blocks, Creative brief and Voiceover script. Define each named speaker, role, place, wardrobe, motive and emotional change. Choose 2–5 names for each shared shot. Keep their order consistent. Use a fresh [group: Name | Name | Name] line before each shared [scene: Both | location | Sit | Wide | light | No crowd | mood] shot. Use a named speaker tag for every on-camera line. Give each group member a speaking turn somewhere in the script. Alternate wide shots with solo close-ups. Remove the group tag on solo shots. Keep narrator off camera. Match every timed anchor to the spoken line exactly. End the hook before the kinetic text. Check roles, quotes, reveals and tag spelling before returning the two blocks.

## Remote calls

Use [the call brief](examples/Call-Brief.txt) and [the call script](examples/Call-Script.txt) together. Use Script to Reel with an animated opening. The tags stage a fictional conversation in a reel. They do not connect to a live calling service.

1. Put the call inside `[hook]`. List two to five distinct people, in the order their tiles should appear.
2. Use a named tag on each speaking turn, for example `[boy: Arlo, nervous]` or `[girl: Nia, calm]`. Multiple people can share the same role. Match names exactly and assign each person's character and voice in **Named speakers**. A silent listener can use a unique built-in or imported character name. A narrator stays off camera.
3. Set a location and light per person to keep each feed consistent. Use a place from World Library. Without a location override the current shot supplies the room and lighting. Give a speaker an emotion in their tag. A scene tag can also set the mood. The call controls framing, phone pose and listener reaction.
4. Review names, mode and layout in **Story review**. After approval, preview the finished voice track and check the panels in Animation. Edit the tags and regenerate if the roster changes. Unlock any shot that should follow the new script.
5. End the call before a regular scene. Keep at least one spoken line after `[/hook]`. The call tags are directions and never become spoken lines or captions.

| Tag | What it does |
| --- | --- |
| `[call: Arlo \| Nia]` | Starts a persistent roster. Use once per call. |
| `[mode: Auto]` | Video with two people, conference with three to five. Default. |
| `[mode: Audio]` | A handset shot of the speaking character with telephone sound. |
| `[mode: Video]` or `[mode: Conference]` | Shows independent live character views, speaker highlight and silent listeners. |
| `[layout: Auto]` | Speaker for audio, split for two video feeds, grid for three or more. |
| `[layout: Speaker]` | Cut to whoever has the dialogue. Only one person is visible. |
| `[layout: Split]` | Top/bottom in portrait or side by side in landscape for two. For larger casts the selected person goes first. |
| `[layout: Grid]` | Keep roster order stable while the speaking highlight changes. |
| `[location: Arlo \| Home \| Night]` | Set or update one feed. Lights include Day, Night, Dramatic and Warm. |
| `[focus: Nia]` and `[focus: Auto]` | Pin the Speaker shot to a listener, then return to automatic cuts. The actual dialogue still belongs to its named speaker. |
| `[incoming: Arlo]` | Show the incoming caller on the next line. The name must already be in the call. |
| `[accept: Arlo]` or `[accept]` | Clear incoming status and show the answer on the next turn. |
| `[reject: Arlo]` or `[reject]` | Show the decline on the next line and end the call after that line. |
| `[join: Kian]` and `[leave: Kian]` | Update the roster before the next turn. Keep two to five participants. |
| `[phone filter: On]` or `[phone filter: Off]` | Override the default telephone effect. Only the dialogue intervals are processed. Narration, mixed soundtrack imports and original voice samples stay untouched. |
| `[hangup]` or `[/call]` | End on the preceding line, show a brief end status and clear the roster. |

Events share the dialogue timeline. Place incoming and accept on separate turns. For a hidden caller use **Speaker** and **Focus** on the visible listener. Use a normal `[group: ...]` after the call for an in-person meeting. Each call feed uses its own renderer, so five feeds cost more than two. On a 1050 Ti, preview with two or three feeds before a five-person export.

```text
[hook]
[call: Arlo | Nia]
[mode: Audio]
[location: Arlo | Home | Night]
[location: Nia | Cafe | Warm]
[layout: Speaker]
[focus: Arlo]
[girl: Nia, suspicious]
Why is there a suitcase behind you?
[focus: Auto]
[mode: Video]
[layout: Auto]
[boy: Arlo, nervous]
That's my laundry.
[hangup]
[/hook]
[narrator, deadpan]
With a boarding pass.
```
