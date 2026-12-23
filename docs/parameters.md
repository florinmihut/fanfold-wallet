# Parameters

All parameters are constants at the top of `fanfold.ts`, in mm unless noted. Change them, then run `./run.py fanfold.ts` (see the README). The tables below cover the ones worth changing. The other constants (the lever, the pivot, the dovetail) are tuned together, so change those only if you are prepared to re-check the mechanism.

Total thickness = `tb + cardZone + ledge + floorT + cash + tl`. With the defaults that is 2.0 + 6.8 + 0.7 + 1.0 + 6.8 + 3.0 = **20.3 mm**.

## Cards

| Parameter | Default | What it does |
| --- | --- | --- |
| `nCards` | 7 | Number of cards. The lever has one step per card. |
| `cardZone` | 6.8 | Height of the card stack space. **Change it together with `nCards`**: each lever step is `cardZone / nCards` high and must hold one card plus play. Use about 0.97 mm per card (7 → 6.8, 5 → 4.85). Measure your own stack: embossed cards are thicker. |
| `cardW`, `cardL` | 54.0, 85.6 | Card size (ISO ID-1). The wallet's width and length follow from it. |
| `sideGap` | 0.5 | Play between the cards and each side wall. |
| `topPlay` | 2.5 | Play at the card ends, so the lid lip clears the cards as they rise. |

Tested: 7 cards (printed and in use), and 5 cards with `cardZone = 4.85` (builds, and the lid turns from 0° to 44° without collisions; not printed yet).

## Cash pocket

| Parameter | Default | What it does |
| --- | --- | --- |
| `cash` | 6.8 | Height of the cash pocket. 6.8 fits a Chipolo ONE (6.5 mm) loose, or folded notes. |
| `floorT` | 1.0 | Floor of the drawer. |
| `ramps` | true | Lead-in ramps inside the pocket that lift a sagging lid edge when it closes. They are 4 mm deep (`rampD`), so with `ramps = true` keep `cash` at 4.2 or more. |

**`cash = 0` does not give a wallet without a cash pocket.** The model still builds, but it is wrong:

- the drawer becomes a solid 0.8 mm plate, which still needs its own print and still adds its floor to the thickness;
- the top-right magnet pocket (1.8 mm deep) goes straight through that plate, so the magnets have nothing to sit on;
- the ramps (4 mm deep) hang below the drawer into the card space and hit the cards.

A real no-cash version needs code changes, not just a parameter: drop the drawer, move the dovetail post and the top-right magnets onto the body, and let the lid close straight onto the body walls. That would save about 8.5 mm of thickness (`ledge + floorT + cash`).

## Walls and fit

| Parameter | Default | What it does |
| --- | --- | --- |
| `t` | 2.4 | Side walls. 1.6 was too flexible. |
| `tb` | 2.0 | Back plate. |
| `tl` | 3.0 | Lid plate. Keep it at 3.0 or more: the dovetail slot is 1.7 mm deep and the grip cells are 0.5 mm deep. |
| `c` | 0.25 | Sliding clearance between moving parts, tuned on a Bambu A1. Raise it a little if parts bind on your printer. |

## Magnets

| Parameter | Default | What it does |
| --- | --- | --- |
| `magD` | 8.2 | Pocket diameter for 7.7 mm magnets. 7.9 needed pliers. |
| `magBodyH` | 1.8 | Pocket depth in the body and the drawer: 2 magnets of 0.8 mm plus glue. |
| `magLidH` | 0.9 | Pocket depth in the lid: 1 magnet plus glue. |
| `magTR` | true | Second magnet pair at the top right (drawer and lid). |

## Look and printing

| Parameter | Default | What it does |
| --- | --- | --- |
| `rTop` | 5.0 | Radius of the two top corners. Smaller corners lift off the bed more easily. |
| `gripM` | 5.0 | Solid border around the Voronoi grip cells. A wider border gives the lid more bed contact. |
| `openMax` | 45 (degrees) | Opening angle, set by the slot length. A larger angle also needs `postX` and `postY` checked, so that the slot stays inside the lid. |

## Leave as they are unless you re-check the mechanism

`rEnd` and `lipW` (lever reach and lip width per card), `leverTopOff`, `leverBotOff` and `endR` (lever shape), `rPin`, `rBore` and `rPocket` (pivot), `postX` and `postY` (post position), the dovetail values (`postNeckR`, `slotC`, `neckH`, `flare`, `slotTop`, `postZc`, `postFlankZ`), `bossX0` (magnet boss edge, which the lever passes), and `ledge` (the drawer support ribs: their 45° profile assumes height = width = `ledge`).

`lip.py` is an early check (from v5) of the lid lip against the rising cards. It has its own hard-coded values, so update it before you rely on it for a changed lever or pivot.
