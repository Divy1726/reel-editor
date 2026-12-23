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
