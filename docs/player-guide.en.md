# Find the USB Before the Demo

Your slides left the office with a delivery. The only copy is on a USB stick. Start at the open laptop in the Demo Room, follow the paper trail and bring the drive back before you give your talk.

**Play offline.** Open the built `dist/index.html` in desktop Chrome or Firefox with WebGL 2 and hardware acceleration. For a source checkout, run `npm ci` and `npm run build` with Node.js 24 first. Use a keyboard and mouse. A touch interface is outside the scope of this edition.

![The shared desk hall with colourful reading booths on level 02](media/screenshots/commons.webp)

This unofficial 3D interpretation of SmArt.Point in Almaty connects two floors, 31 named areas and a walk around the building. Rotate the camera at the reception desk and look up to see A-Studio. Find a ride up on the escalators or take the central steps. Two quieter staircases cross between the office wings. See [the location notes](location.md) for references, period differences and changes to the building.

## First five minutes

1. Choose **Play**. Aim at the open laptop and press **E**. Note the exact drinks, quantities, times and whether the brief asks for the first or last eligible entry.
2. Press **M**, switch to level **01** and select **Roast Café**. Close the map and follow the bearing. The compass beside the room name shows which way you face. It points directly to the pin, even through walls. The stairs and doors on the plan show where to walk.
3. Look for the receipts on the counter. Press **E** to open the record. Select a row to mark it. Change your mind by selecting a different row. The game keeps the records you found under **N**. You can type your own notes there.
4. Follow the documents to the next desk. On the hardest difficulties, expect convincing matches from other orders, hidden ink and a physical transfer between floors. Check times and status before trusting a stamp.
5. When you find the USB, use **E** to collect it. Walk back to the open laptop in the **Demo Room on 02** and interact again. After the presentation appears, **My route** lets you save a two-floor PNG of the walk.

The stopwatch counts active exploration. There is no countdown or penalty for reading a document. You can leave the case unfinished and walk through the entire building.

## Choose a case

**Settings → Game** changes the next round. Use **Restart** on the pause screen to replace the current case with a new one. **Continue** resumes the saved case under its original rules.

| Mode | What you have to do |
| --- | --- |
| **Courier** · default | Complete Master, then read two schedules outside, choose a connecting pair and use the final delivery stamp. |
| **Master** | Reveal hidden labels under UV, solve the transfer and recreate a courier’s photo at the right location. |
| **Expert** | Follow the paperwork, recover a punch card and operate the correct light table. The drive is on the other floor. |
| **Hard** | Link a receipt, a print job and a manifest. Find the marked container and open a six-digit seal. |
| **Standard** | Use the documents to find the drive. The case is unlocked. |
| **Explore** | Follow a map marker and bearing directly to the unlocked drive. |

There are 162 searchable objects in 27 locations. New random rounds shuffle the case, stamp values and labels, excluding the last destination. **Daily & case codes** gives everyone the same Master case until midnight in Almaty. A twelve-character code recreates a case from the start. Only unassisted random games qualify for a personal best. Turn on extra notebook clues if you get stuck.

<details>
<summary>Help with the harder puzzles · contains spoilers</summary>

- **Paper trail.** Match the exact order on a PAID receipt between rehearsal and pickup. Apply the first or last rule in the brief. Use that batch to find the requested DONE revision strictly after payment and before pickup. Match the full revision in the van manifest. Read the floor, landmark and shape. A row selection is a bookmark, so you can change it even if you have already visited the room.
- **Labels.** On Master and Courier, use the UV lamp up close. Keep the dot on a label until the ring fills. A matching shape only identifies an object in the correct room. Trail on the map distinguishes scanned objects from searched ones.
- **Transfer.** Take the card. Follow its desk letter to a light table. Rotate with R or the on-screen control and slide the card with the arrow keys or pointer. Match all three stamps simultaneously. The fourth hole gives BAY. The card redirects you to the opposite floor.
- **Camera.** Check the reference print in Transfer. Press P at the destination, stand up and hold F to compare the two views. Move, turn and tilt until the finder confirms a match. Press E. The game checks the position, floor, room and angles, so differences in lighting and people are fine.
- **Courier.** Click either board on the ground-floor map to pin it. Read the two marked outside boards with E. In Shuttle, pick one trip per board. The first trip must leave from the printed bay at or after the threshold. The Link names must match. Allow at least the stated time to change. Minimise the arrival time of the second trip. These are printed times. You never need to wait for a real bus.
- **Lock.** Enter three pairs in the order on the lid. Combine CUP and PAGE with VAN on Hard, BAY on Expert and Master, or DROP from the selected second trip on Courier. Keep leading zeros. Wrong attempts can be retried.

</details>

![Pendant lights above the atrium stairs, opposite reception on level 01](media/screenshots/reception.webp)

## Controls and settings

| Default | Action |
| --- | --- |
| W A S D, left Shift, C, Space | Walk, run, crouch, jump |
| Mouse or arrow keys | Look around. Use left-drag when pointer capture is unavailable. |
| E or left click | Read, open, talk, sit, stand, pick up, place or use |
| F or right button | Zoom, compare a photo or hold and move the mouse to rotate a carried object |
| Wheel, Q | Change reach, throw a loose object |
| L or middle button | Toggle the lamp |
| M | Switch floors, zoom, pan, pin a room or show your trail |
| N | Open the notebook, or the album while using the camera |
| P | Open or put away the pocket camera. E takes a photo. |
| Esc | Close an overlay or pause |

Use **Controls** to invert either axis, adjust look speed and motion, toggle running or crouching, or select drag mode. **Keys** rebinds 18 actions. Choosing a key that is in use swaps the two bindings. **Mouse** assigns three buttons and fine-tunes vertical and zoom sensitivity. **Graphics** offers three presets, brightness, resolution, field of view, shadows, ambient occlusion and five lighting choices. Day cycle takes twelve minutes of active play. Try High for polished-floor reflections, or Performance with a lower render scale if frames drop. **Audio** separates footsteps, effects and ambience from the main volume.

Try a game of pool or table tennis, start the projector in SmArt.Space, make coffee or put on a record. Some chairs and benches let you sit. Take a photo from the library alcove, or watch the evening rain outside. The in-game camera only captures the rendered scene.

## Local data

The game uses browser storage for settings, personal bests and one checkpoint. Progress includes notes, selected rows, labels, locks, route, pin, elapsed time and the player's standing position. Long routes keep a limited history of recent turns. Total distance and visited areas survive trimming. Furniture interactions, loose objects, mini-games and the last eight photos live only in the current session. Save favourite photos as JPEGs before closing the tab. The exported route card omits personal notes.

Stay in the same browser, profile and file location to continue. A new file path or site origin can start a separate save. When storage is blocked, keep the tab open. If a second tab changes the save, the older tab stops saving to protect that progress.

[Lower floor](maps/floor-01.webp) · [Upper floor](maps/floor-02.webp) · [Build and edit](../CONTRIBUTING.md) · [Русская памятка](guides/start.md)
