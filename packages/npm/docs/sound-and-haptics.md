# Sound and haptics

Optional. Prismata makes no sound and carries no audio unless a product asks for it, and nothing here is ever the only sign that something happened.

## Two libraries

Both libraries have the same sixteen cues, so a product binds them once and the person chooses which they hear.

**Main** says what a hand just did. A press gives, a switch catches when it goes on and lets go when it goes off, a panel comes to rest, a refusal is a drawer that will not open. The cues are made the way film sound is, in passes, on imagined props, and are soft: each takes at least 2ms to swell and keeps under 6% of its energy above 4 kHz.

**Gentle** is for anyone the main library sets on edge. Misophonia is a reaction to particular, patterned sounds whatever their loudness, mostly sounds people make, so a quieter main library would not help. The gentle one has no taps, clicks, rustle or breath. Each cue is one smooth tone, rising for on and arriving, falling for off and leaving. The finger coming up and steps along a slider are silent, and a repeated cue fades and then rests. It is an alternative and makes no medical claim.

| Cue | Main | Gentle |
|---|---|---|
| `tap`, `release` | You press a key and it gives; it comes back up | A soft swell, once; nothing |
| `select` | The last one comes up, then this one goes down and seats | A small lift |
| `toggle-on`, `toggle-off` | You push it across and it catches; the catch lets go | It rises; it falls |
| `detent`, `limit` | You turn a dial over one notch; it meets its stop | Nothing; a low, round swell |
| `present`, `dismiss` | You draw a panel up and it comes to rest; you push it away | A long, slow rise; a slow fall |
| `focus`, `arrive` | Your hand passes on; someone lays a page down beside you | Barely there; two tones open together |
| `success`, `attention`, `danger` | You close a well-made box; someone knocks gently; a drawer is locked | Three tones settle into one; one tone that waits; a low, slow fall |
| `lift`, `drop` | You take hold of it and its weight leaves the table; you set it down and it settles | A quick, small rise; it comes back down |

While a finger moves something, the main library has a soft travelling sound that follows its speed and stops when it stops. The gentle one has none.

## Landing with the animation

An animation arrives later than it starts, and a contact belongs to the arrival. A switch's catch waits for the thumb, a choice's seat for the pill, a sheet's rest for the sheet. Seven cues say so in `lands`: the animation they go `with`, the moments in the cue that wait (`from`), and when that animation gets there (`at`). What leads up to the contact stretches to meet it, and quietens as it does.

`arrivals` has the time for every motion recipe, for a cue played beside another animation. Where motion is reduced, nothing waits and the cue plays as written.

| Cue | Waits for | Contact, as written | Contact, landed |
|---|---|---|---|
| `select` | `selection-travel` | 98ms | 365ms |
| `toggle-on`, `toggle-off` | `switch-on`, `switch-off` | 110, 134ms | 202ms |
| `present` | `sheet-in` | 328ms | 707ms |
| `arrive` | `toast-in` | 184ms | 286ms |
| `success` | `check` | 148ms | 225ms |
| `danger` | `field-invalid` | 62 and 224ms | 112 and 352ms |

Play the sound, the haptic and the animation from the same event. The same function, `landed()`, moves a sound's contacts and a haptic's.

## Volumes

Every volume runs from 0 to 1.5 and is 1 as delivered. They multiply. However they are set, no cue passes one and a half times its library's peak.

| Volume | Sets |
|---|---|
| `overall` | Everything |
| `voices` | A material: `resin`, `stone`, `frost`, `haze`, `plastic` |
| `elements` | A part of every cue: `contact`, `weight` (the table beneath), `travel`, `texture`; `tone` in the gentle library |
| `held` | The sound under a moving finger: `swipe` (sliders, swiped rows), `slide` (a carried item), `draw` (sheets) |
| `cues` | One cue |

A product may set all of them. A person always has the switch, the library and the overall volume, and theirs win.

## Getting them

Core publishes the libraries three ways, and nothing else in the package loads any of them.

| Form | Export | For |
|---|---|---|
| Recipes | `@prismata/core/sounds` | A platform that renders its own, with every volume |
| Renderer and player | `@prismata/core/core/sound` | The web, and the reference for a port |
| Recordings | `@prismata/core/sounds/<library>/<cue>-<take>.wav` | A platform that would rather play a file. 48 kHz mono; three takes in main, one in gentle, and `<cue>-<take>-landed.wav` for the seven that wait; no element volumes |

The Swift package has them as a product of its own, `PrismataSounds`. The specification bundle on each release carries all three under `sounds/` and `tokens/`, for Kotlin, Rust and any platform without npm.

```js
const sounds = require('@prismata/core/sounds');
const { createPlayer } = require('@prismata/core/core/sound');

const player = createPlayer({ sounds, context: () => new AudioContext(), enabled: true });
player.play('toggle-on', { land: true }); // beside its own animation
player.set({ library: 'gentle', volume: { overall: 0.6 } });

const drag = player.hold('swipe');
drag.move(speed); // points a millisecond
drag.end();
```

A port renders at 48 kHz and lets the device resample, because the noise in a slide is made sample by sample. Check it against the recordings.

## Rules

- Off until a product turns it on, and silent whenever the system says so: the silent switch, Do Not Disturb, the interface-sounds setting.
- Never lower what else is playing. Lower Prismata's own by a further 6 dB.
- A cue plays in the frame of its change. One that would land more than 50ms late is not played.
- No sound for typing, scrolling, hovering, loading, or anything that repeats without a person.
- Never two takes the same in a row, in the main library.

## Haptics

`@prismata/core/haptics` holds a pattern for each cue, the same action felt. `on` says whether it plays by default. `feel` says it in words. Each is built like its sound, from contact, weight, travel and texture, so a switch going on resists and snaps home, a stop is a dull wall, and focus is a brush with no edge. Each platform's answer is beside it: Prismata's pattern, marked `*`, wherever strength can be set, and the system's own by name where it cannot.

| Platform | Field | Plays through |
|---|---|---|
| iPhone | `ios` | Core Haptics, then feedback generators |
| iPad with Pencil Pro or a haptic trackpad | `pencil` | Feedback generators at a point, canvas feedback |
| Mac trackpad | `mac` | The haptic feedback performer |
| Android | The pattern as an envelope (API 36), then `a30`, then `a34` | Vibration envelopes; a waveform with strengths (`wave`, pairs of milliseconds and 0 to 255) or composed primitives; view constants |
| Windows 11 | `win` | The input haptics manager |
| Web | `web` | `navigator.vibrate`, where it exists |
| Game controllers, television included | `pad` | Two motors, low and high |

Send an Android pattern as touch feedback, so the person's setting rules it. Not every Android 16 phone supports envelopes: ask, and fall back to `wave`.

`landed` holds the pattern and its numbers with the contacts moved to the cue's own animation. `held` is what a finger feels while it moves something: one small slip for every `every` points, from strength `i` to `j` as it nears the commit point. A carried item has none.

In a pattern, `t` is a tap at a time, with a strength and a crispness; `c` is a hum between two times. A person's own setting always wins, and a repeated step fires no more often than every 50ms.
