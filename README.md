# Fanfold: a 7-card rotating-lid wallet

A slim 3D-printed wallet for 7 cards plus a cash pocket. Turn the lid and a stepped lever fans the cards out. The cash pocket fits folded notes or a Chipolo ONE tracker.

![Fanfold opening](docs/opening.gif)

It is modelled parametrically in [SolidCraft](https://solidcraft.app). `fanfold.ts` builds the whole model from scratch, so you can change a parameter and rebuild.

## Files

| File | What it is |
| --- | --- |
| `print/fanfold.3mf` | All 4 parts, already laid flat for printing. In the slicer, pick the parts you want to print. |
| `fanfold.sc` | The SolidCraft design. |
| `fanfold.ts` | The parametric source, a SolidCraft `run_script` program. |
| `run.py` | Runs `fanfold.ts` in the running SolidCraft app. See below. |
| `lip.py` | Early check (v5) that the lid lip clears the rising cards. It has its own hard-coded values. |

## Changing the model

`fanfold.ts` is a TypeScript program that rebuilds the whole wallet from the parameters at its top (walls, clearances, magnet size, number of cards and so on). To run it:

1. Open SolidCraft. Its control port must be on (`solidcraft --control 27878`).
2. Edit the values you want in `fanfold.ts`.
3. Run `./run.py fanfold.ts`.

The model is built in a new tab of the running app. If a step fails, `run.py` prints the line where it failed. `./run.py --help` lists the options.

It needs Python 3 and `solidcraft-cli`, and no other packages.

What each parameter does, which ones are safe to change and what has been tested: [docs/parameters.md](docs/parameters.md).

## Parts

![Exploded view: lid, container, lever, body](docs/exploded.png)

- **Body**: the shell, with the pivot pin and the card zone.
- **Lid**: turns about the pivot. A dovetail slot rides on a post on the drawer, which holds the lid down and stops it at 0° and 45°.
- **Lever**: the stepped card pusher, keyed to the lid.
- **Container**: the drawer and cash pocket. It carries the dovetail post, a magnet boss, and lead-in ramps that lift a sagging lid edge.

## Printing

Tested on a Bambu A1 with PETG HF, a 0.16 mm layer height, 4 walls and a textured PEI plate. Use PETG rather than PLA: the lever and the slot take repeated load.

- The lid is the part that warps. Clean the plate with dish soap, set the bed to 75–80 °C, use an outer brim (mouse ears skip the rounded corners), and turn the part-cooling fan off for the first 3 layers.
- No supports are needed: every overhang is 45° or less.

## Magnets

Use round magnets 7.7 mm in diameter and 0.8 mm thick. The pockets are Ø8.2 mm, which leaves room for glue (CA glue works on PETG; plastic cement does not).

| Where | Magnets |
| --- | --- |
| Body, bottom right | 2 stacked (pocket 1.8 mm deep) |
| Container, top right | 2 stacked (pocket 1.8 mm deep) |
| Lid, above each of those | 1 (pocket 0.9 mm deep) |

Check the polarity before you glue.

## Assembly

1. Put the lever on the body's pivot pin.

   ![Step 1: lever on the pivot pin](docs/step1.png)

2. Put the container into the body.

   ![Step 2: container into the body](docs/step2.png)

3. Turn the lid to the 45° open position, lower it so the post drops through the entry hole at the end of the slot, then close it.

   ![Step 3: lid lowered at 45 degrees](docs/step3.png)

## Credits

- The card mechanism is based on the **Maker Wallet** by flowalistik ([Printables](https://www.printables.com/model/120570), [MakerWorld](https://makerworld.com/en/models/498971)). It is licensed CC BY-NC-SA 4.0, so this wallet is too.
- The cash-pocket idea comes from the **MIO Slim Wallet** ([MakerWorld](https://makerworld.com/en/models/732289)).

This is a new model, not a copy of either. It uses the same idea of a rotating lid with a stepped lever.

## License

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): share and adapt for non-commercial use, give credit, and keep the same license. See `LICENSE`.
