# Murder Chickens game plan

Built in Defold for HTML5 (WASM). Robotron-style arena, loosely. The numbers below are what `web/game.js` does today.

## Story (in the browser prototype: web/story.js)
Peaceful farm, clouds and sinister music, a saucer takes the cows, the farmer grabs hens, wires chips and lasers into them in a lab under the barn floor.

Skippable scenes play after levels 2 (twin blaster), 4 (spread shot) and 5 (the rooster), then repeat each loop.

## Arena
- 960x720 screen. Hen speed 300, aliens much slower and never above 80% of hen speed (the rooster dash and tractor warn first).
- Aliens keep arriving for a while, thin out, then stop. Clear the rest to finish the level.
- Only a few hunt you at once. The rest roam.
- Levels 1 to 5 repeat. Speed stops growing after the third loop, then the mix gets nastier.
- Each level number always deals the same hay, mud, arrival order and animals.

## Hen
- Three lives, bonus hen every 10,000. Gun improves at levels 3 and 5 and is never downgraded.
- Three rescues fill the power meter: 10 seconds of five-way piercing fire.

## Hay, mud and patties
- Bales can be shoved (slowly), two at a time. They block shots, acid and the beam, and squash aliens.
- Mud slows. Pigs roll in it and become too slippery to beam or ride.
- Cows drop patties. Aliens get stuck, hens slip.

## Animals and saucers
- Cows, pigs and sheep. They back away from aliens.
- An alien that reaches one rides it at you. Shoot the rider.
- The beam makes you dizzy. Shoot the saucer while it lifts to save the animal.
- A taken animal returns within seconds as a cyborg, carried by a glowing saucer.
- Shooting down a saucer with an animal on board loses it and empties your power.

## Scores
Galaga-style header, one or two players alternating, top ten with initials. Spare hens bottom left, level badges bottom right.

## Controllers (required from the first Defold build)
Xbox and Bluetooth pads: left stick or d-pad to move, right stick to fire, buttons to start, pause and enter initials, one pad per player or one shared, a mapping file for unusual pads. Test on real hardware.

## Later
- More bosses, real music tracks and sound.
- Chicken-wallet: a secret code holding chicken-bucks, spent on rebuilding the farm between games. No real money in or out, and bucks never affect high score runs. Needs a small server.
