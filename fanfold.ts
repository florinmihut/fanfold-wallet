// 7-card rotating-lid wallet, Maker Wallet mechanism (flowalistik, CC BY-NC-SA) rebuilt.
// SolidCraft run_script source. Frame: wallet lying on its back, X = card width,
// Y = card length (pivot end at y=0), Z = thickness. All mm.
// Parts: Body (print on back), Lid (print outer face down), Lever (flat), Container (floor down).

// ---- parameters ----  (what they do and which are safe to change: docs/parameters.md)
const nCards = 7;
const cardW = 54.0, cardL = 85.6;
const cardZone = 6.8;        // stack 5.9 mm measured + embossed card + play
const sideGap = 0.5;         // card to wall, each side
const topPlay = 2.5;         // card length play: lid lip must clear the rising cards (>=1 mm margin, see lip.py)
const t = 2.4;               // wall (v6: 1.6 flexed)
const tb = 2.0;              // back plate
const tl = 3.0;              // lid plate (v7: 3.0 for the T-slot)
const c = 0.25;              // sliding clearance (Bambu)
const ledge = 0.7;           // container support rib (height and width)
const floorT = 1.0;          // container floor
const cash = 6.8;            // cash pocket height: fits a Chipolo ONE (~6.4 mm) loose, or notes
const rPin = 5.0, rBore = 5.15, rLevRing = 6.6, rHub = 6.6, rPocket = 7.0;   // v6: pin 10 mm
const leverBot = 3.2 - 0, leverTopOff = 7.6, leverBotOff = 4.7, endR = 3.5;
const keyW = 4.0, keyH = 6.0, keyX0 = 6.0, press = 0.05;
const magD = 8.2, magBodyH = 1.8, magLidH = 0.9;   // 7.7 x 0.8 magnets; 7.9 printed too tight (pliers), 8.2 per user
// arc guide (v6): rail on the container, hook under the lid, both concentric with the pivot.
// Hook spans lid angles [hookA0, hookA1]; the flange ends hookA0+open-1.5 so the lid lifts off
// only at the open stop (assembly); stop block at hookA1+open.
const railR = 48.0, railW = 1.6, flangeW = 1.4, flangeH = 1.2, hookT = 1.2, hookC = 0.25, hookCz = 0.2;
const hookA0 = 14, hookA1 = 45, openMax = 45;
// v7 guide: "post" = T-head post on the drawer's left wall riding in a T-slot sunk into the lid
// (slot ends = 0 and openMax stops, entry hole at the open end for assembly); "rail" = v6 arc rail + hook.
const guide: string = "post";
const postX = 6.2, postY = 78.0;                  // ~1/4 from the top, at the drawer's left wall (radius <= ~69 so the 45° slot stays in the lid)
// v7d: dovetail instead of T (T head/chamber overhung ~1 mm and dropped strands when printed). All flanks 45 deg.
// slot: straight neck (half nH) to Hb+neckH, 45 deg flare by `flare` to half fH, flat roof slotTop higher.
// post: neck r postNeckR, cone r postNeckR -> +flare starting postFlankZ above the slot flare (0.25 mm side play).
const postNeckR = 1.5, slotC = 0.2, neckH = 0.5, flare = 1.0, slotTop = 0.2, postZc = 0.15, postFlankZ = 0.05;
// second magnet pair at the top right: 2 in a drawer boss, 1 in the lid
const magTR = true, magTRx = 52.0, magTRy = 88.5;
const ramps = true, rampW = 2.5, rampH = 1.5, rampD = 4.0;  // v7c: lead-in ramps in the cash pocket (width, rise, depth)
const rTop = 5.0;                                 // v7b: top corners (was 1.2): lid corner warped off the bed
const gripM = 5.0;                                // v7b: solid border around the grip cells (was 3.5) for bed contact
const leadR = 0.8;                                // lead-in rounds where the lid lands when closing
const bossX0 = 47.8;                              // magnet boss inner edge (lever end passes at ~45.8)

// ---- derived ----
const W = cardW + 2 * sideGap + 2 * t;          // 59.8
const P = t + rPocket;                            // pivot x = y = 9.4
const levTop = P + leverTopOff;                   // card rest line 17.0
const levBot = P - leverBotOff;                   // 4.7
const L = levTop + cardL + topPlay + 1.2;         // 106.3
const lipY = L - 1.2;                             // lip underside
const zCard1 = tb + cardZone;                     // 8.8
const zFloor0 = zCard1 + ledge;                   // 9.5
const zFloor1 = zFloor0 + floorT;                 // 10.5
const Hb = zFloor1 + cash;                        // body top 17.3, total 19.9
const s = cardZone / nCards;
const rArc = (lipY - P) - 0.5;                    // container top arc radius
const magX = (bossX0 + (W - t)) / 2, magY = t + 0.45 + magD / 2;
const rEnd = (f: number) => 35.5 - (f - 0.1) * 30; // lever reach per layer (from Maker Wallet)
const lipW = (f: number) => 5.4 + 7.0 * f;          // card-zone lip width per layer
const rQ = Math.hypot(postX - P, postY - P), aQ = Math.atan2(postY - P, postX - P) * 180 / Math.PI;   // post radius/angle about the pivot

function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, name: string) {
  solid.box({ length: x1 - x0, width: y1 - y0, height: z1 - z0, corner: [x0, y0, z0], body_name: name, name });
  return name;
}
function cyl(cx: number, cy: number, z0: number, z1: number, r: number, name: string) {
  solid.cylinder({ radius: r, height: z1 - z0, base: [cx, cy, z0], operation: "new", body_name: name, name });
  return name;
}
function wedge(a0: number, a1: number, z0: number, z1: number, name: string) {
  const pts: number[][] = [[P, P]];
  for (let i = 0; i <= 12; i++) {
    const a = (a0 + (a1 - a0) * i / 12) * Math.PI / 180;
    pts.push([P + 90 * Math.cos(a), P + 90 * Math.sin(a)]);
  }
  sketch.create({ plane: "XY", offset: z0, name: name + "Sk" });
  sketch.line({ points: pts, closed: true });
  sketch.finish({});
  solid.extrude({ distance: z1 - z0, operation: "new", body_name: name, name });
  return name;
}
function sector(r0: number, r1: number, a0: number, a1: number, z0: number, z1: number, name: string) {
  cyl(P, P, z0, z1, r1, name);
  cyl(P, P, z0 - 1, z1 + 1, r0, name + "In");
  solid.combine({ target: name, tools: [name + "In"], operation: "cut" });
  wedge(a0, a1, z0 - 1, z1 + 1, name + "W");
  solid.combine({ target: name, tools: [name + "W"], operation: "intersect" });
  return name;
}
const join = (tgt: string, tools: string[]) => solid.combine({ target: tgt, tools, operation: "join" });
const cut = (tgt: string, tools: string[]) => solid.combine({ target: tgt, tools, operation: "cut" });
function roundFootprint(name: string, zMid: number, x0: number, x1: number, y0: number, y1: number) {
  solid.fillet({ edges: [[x0, y0, zMid]], radius: P });
  solid.fillet({ edges: [[x1, y0, zMid]], radius: 6 });
  solid.fillet({ edges: [[x0, y1, zMid], [x1, y1, zMid]], radius: rTop });
}

// @@stage  (run.py runs each stage as its own run_script call, with everything above the first stage prepended,
//           because one call is limited to 120 s)
// ---- Body ----
box(0, W, 0, L, 0, Hb, "Body");
roundFootprint("Body", Hb / 2, 0, W, 0, L);
box(t, W - t, t, L + 5, tb, Hb + 1, "CavT");
solid.fillet({ edges: [[t, t, (tb + Hb) / 2]], radius: rPocket });
solid.fillet({ edges: [[W - t, t, (tb + Hb) / 2]], radius: 6 - t });
cut("Body", ["CavT"]);
box(-1, t, L - 12.4, L + 1, tb, Hb + 1, "LeftTopT");
cut("Body", ["LeftTopT"]);
solid.fillet({ edges: [[W - t, 50, Hb], [30, t, Hb]], radius: leadR });
cyl(P, P, tb, Hb - 0.2, rPin, "Pin");
box(bossX0, W - t + 0.3, t - 0.3, 12, tb, Hb, "Boss");
solid.fillet({ edges: [[bossX0, 7, Hb], [52, 12, Hb]], radius: 0.5 });
// container support ribs, 45 deg underside (v7e: square ribs overhung 0.7 mm and dropped strands; body prints on its back)
// cross-section: flat top 'ledge' wide at zFloor0, sloping down to the wall at zCard1 (ledge = zFloor0 - zCard1), 0.3 into the wall
const ribPts = (w: number, s: number) => [[w - 0.3 * s, zFloor0], [w + ledge * s, zFloor0], [w, zCard1], [w - 0.3 * s, zCard1]];
sketch.create({ plane: "XZ", offset: levTop + 0.5, name: "RibLSk" });       // XZ sketch: [x, -z], extrudes +Y
sketch.line({ points: ribPts(t, 1).map(([x, z]) => [x, -z]), closed: true });
sketch.finish({});
solid.extrude({ distance: (L - 13) - (levTop + 0.5), operation: "new", body_name: "RibL", name: "RibL" });
sketch.create({ plane: "XZ", offset: 12.5, name: "RibRSk" });
sketch.line({ points: ribPts(W - t, -1).map(([x, z]) => [x, -z]), closed: true });
sketch.finish({});
solid.extrude({ distance: 86 - 12.5, operation: "new", body_name: "RibR", name: "RibR" });
sketch.create({ plane: "YZ", offset: P + 12, name: "RibBSk" });             // YZ sketch: [y, z], extrudes +X
sketch.line({ points: ribPts(t, 1), closed: true });
sketch.finish({});
solid.extrude({ distance: bossX0 - (P + 12), operation: "new", body_name: "RibB", name: "RibB" });
join("Body", ["Pin", "Boss", "RibL", "RibR", "RibB"]);
cyl(magX, magY, Hb - magBodyH, Hb + 1, magD / 2, "MagBT");
cut("Body", ["MagBT"]);
// trim the magnet boss corner that pokes through the rounded outer corner
box(0, W, 0, L, -1, Hb + 1, "BodyEnv");
roundFootprint("BodyEnv", -0.5, 0, W, 0, L);
solid.combine({ target: "Body", tools: ["BodyEnv"], operation: "intersect" });

// ---- Lid ----
box(0, W, 0, L, Hb, Hb + tl, "Lid");
box(0, W - t - c, lipY, L, zFloor0 + 0.2, Hb, "LipCash");
box(0, t, L - 12, L, tb + 0.25, Hb, "LidWall");
sketch.create({ plane: "XZ", offset: lipY, name: "LipWedgeSk" });
const zW0 = tb + 0.25, zW1 = zFloor0 + 0.2;
sketch.line({ points: [[0, -zW0], [t + lipW(0), -zW0], [t + lipW(1), -zCard1], [t + lipW(1), -zW1], [0, -zW1]], closed: true });
sketch.finish({});
solid.extrude({ distance: L - lipY, operation: "new", body_name: "LipWedge", name: "LipWedge" });
cyl(P, P, zCard1 + 0.2, Hb, rHub, "Hub");
box(P + keyX0, P + keyX0 + keyW, P - keyH / 2, P + keyH / 2, tb + 2.8, Hb, "Key");
const lidParts = ["LipCash", "LidWall", "LipWedge", "Hub", "Key"];
const hr1 = railR - railW / 2 - flangeW - hookC;          // rail mode: finger outer radius
if (guide === "rail") {
  const zTip1 = Hb - 0.2 - flangeH - hookCz;              // rail top is Hb-0.2
  sector(hr1 - hookT, hr1, hookA0, hookA1, zTip1 - 1.2, Hb + 0.01, "HookF");
  sector(hr1 - hookT, railR - railW / 2 - hookC, hookA0, hookA1, zTip1 - 1.2, zTip1, "HookT");
  lidParts.push("HookF", "HookT");
}
join("Lid", lidParts);
box(0, W, 0, L, tb, Hb + tl + 1, "LidEnv");
roundFootprint("LidEnv", Hb + tl + 0.5, 0, W, 0, L);
solid.combine({ target: "Lid", tools: ["LidEnv"], operation: "intersect" });
cyl(P, P, zCard1, Hb, rBore, "HubBore");
cyl(magX, magY, Hb - 0.01, Hb + magLidH, magD / 2, "MagLT");
cut("Lid", ["HubBore", "MagLT"]);
if (magTR) { cyl(magTRx, magTRy, Hb - 0.01, Hb + magLidH, magD / 2, "MagLT2"); cut("Lid", ["MagLT2"]); }
if (guide === "post") {
  // dovetail slot in the lid: the fixed post moves clockwise in the lid frame as the lid opens
  const deg = 180 / Math.PI;
  const nH = postNeckR + slotC, fH = nH + flare;
  const z0 = Hb - 1, zN = Hb + neckH, zF = zN + flare, zT = zF + slotTop;
  // dovetail cross-section revolved about the pivot, trimmed to the post's travel
  sketch.create({ plane: "XZ", offset: P, name: "SlotSk" });
  const R = P + rQ;
  sketch.line({ points: [[R - nH, -z0], [R + nH, -z0], [R + nH, -zN], [R + fH, -zF], [R + fH, -zT], [R - fH, -zT], [R - fH, -zF], [R - nH, -zN]], closed: true });
  sketch.finish({});
  solid.revolve({ axis: { origin: [P, P, 0], dir: [0, 0, 1] }, angle: 360, operation: "new", body_name: "SlotDT", name: "SlotDT" });
  wedge(aQ - openMax, aQ, z0 - 1, zT + 1, "SlotW");
  solid.combine({ target: "SlotDT", tools: ["SlotW"], operation: "intersect" });
  const at = (a: number) => [P + rQ * Math.cos(a / deg), P + rQ * Math.sin(a / deg)];
  // closed end (stop): round dovetail pocket
  const [cx, cy] = at(aQ);
  cyl(cx, cy, z0, zN + 0.01, nH, "SlotEndN");
  solid.cone({ radius: nH, top_radius: fH, height: flare, base: [cx, cy, zN], operation: "new", body_name: "SlotEndC", name: "SlotEndC" });
  cyl(cx, cy, zF - 0.01, zT, fH, "SlotEndT");
  // open end (45 deg stop): straight entry hole so the post's cone can drop in at assembly
  const [ex, ey] = at(aQ - openMax);
  cyl(ex, ey, z0, zT, fH + 0.1, "SlotEntry");
  cut("Lid", ["SlotDT", "SlotEndN", "SlotEndC", "SlotEndT", "SlotEntry"]);
}

// @@stage
// ---- Lever ----
cyl(P, P, tb + 0.25, zCard1 - 0.1, rLevRing, "Lever");
const parts: string[] = [];
for (let k = 0; k < nCards; k++) {
  const f = (k + 0.5) / nCards;
  const e = P + rEnd(f);
  const z0 = k === 0 ? tb + 0.25 : tb + k * s;
  const z1 = k === nCards - 1 ? zCard1 - 0.1 : tb + (k + 1) * s;
  parts.push(box(P, e - endR, levBot, levTop, z0, z1, `A${k}`));
  parts.push(box(e - endR - 0.01, e, levBot + endR, levTop - endR, z0, z1, `B${k}`));
  parts.push(cyl(e - endR, levBot + endR, z0, z1, endR, `C${k}`));
  parts.push(cyl(e - endR, levTop - endR, z0, z1, endR, `D${k}`));
}
join("Lever", parts);
cyl(P, P, 0, 10, rBore, "LevBore");
box(P + keyX0 - press, P + keyX0 + keyW + press, P - keyH / 2 - press, P + keyH / 2 + press, tb + 2.7, zCard1, "Slot");
cut("Lever", ["LevBore", "Slot"]);

// ---- Container ----
box(t + c, W - t - c, t + c, L + 10, zFloor0, Hb - 0.2, "Container");
cyl(P, P, zFloor0 - 1, Hb + 1, rArc, "ArcT");
solid.combine({ target: "Container", tools: ["ArcT"], operation: "intersect" });
cyl(P, P, zFloor0 - 1, Hb + 1, 11, "PivT");
box(bossX0 - c, W, 0, 12 + c, zFloor0 - 1, Hb + 1, "BossT");
cut("Container", ["PivT", "BossT"]);
box(t + c + 1, W - t - c - 1, t + c + 1, L + 20, zFloor1, Hb + 1, "PocketT");
cyl(P, P, zFloor0 - 1, Hb + 2, 12, "PivT2");
box(bossX0 - c - 1, W, 0, 12 + c + 1, zFloor0 - 1, Hb + 2, "BossT2");
cut("PocketT", ["PivT2", "BossT2"]);
cut("Container", ["PocketT"]);
if (guide === "rail") {
  const zR1 = Hb - 0.2;
  sector(railR - railW / 2, railR + railW / 2, -30, 130, zFloor1 - 0.05, zR1, "Rail");
  sector(railR - railW / 2 - flangeW, railR - railW / 2 + 0.01, -30, hookA0 + openMax - 1.5, zR1 - flangeH, zR1, "Flange");
  sector(hr1 - hookT - 0.4, railR - railW / 2 + 0.01, hookA1 + openMax, 140, zFloor1 - 0.05, zR1, "Stop");
  join("Rail", ["Flange", "Stop"]);
  box(t + c, W - t - c, t + c, L, zFloor0, zR1, "RailEnv");
  cyl(P, P, zFloor0 - 1, Hb + 1, rArc, "RailArc");
  solid.combine({ target: "RailEnv", tools: ["RailArc"], operation: "intersect" });
  box(bossX0 - c, W, 0, 12 + c, zFloor0 - 1, Hb + 1, "RailBossT");
  cut("RailEnv", ["RailBossT"]);
  solid.combine({ target: "Rail", tools: ["RailEnv"], operation: "intersect" });
  join("Container", ["Rail"]);
} else {
  box(t + c, postX + 2.5, postY - 2.5, postY + 2.5, zFloor0, Hb - postZc, "PostCol");
  const zC = Hb + neckH + postFlankZ;
  cyl(postX, postY, Hb - postZc - 0.01, zC + 0.01, postNeckR, "PostNeck");
  solid.cone({ radius: postNeckR, top_radius: postNeckR + flare, height: flare, base: [postX, postY, zC], operation: "new", body_name: "PostHead", name: "PostHead" });
  join("Container", ["PostCol", "PostNeck", "PostHead"]);
}
if (magTR) {
  box(magTRx - magD / 2 - 1.5, W - t - c, magTRy - magD / 2 - 1.5, magTRy + magD / 2 + 3, zFloor0, Hb - 0.2, "MagTRBoss");
  cyl(P, P, zFloor0 - 1, Hb + 1, rArc, "MagTRArc");
  solid.combine({ target: "MagTRBoss", tools: ["MagTRArc"], operation: "intersect" });
  join("Container", ["MagTRBoss"]);
}
// v7c: lead-in ramps inside the cash pocket. Pressed on the right while closing, the lid sags into the open
// pocket and its right edge catches the pocket walls (right wall at 20-30 deg, magnet boss at ~10 deg).
// The ramps rise 1.5 mm over 2.5 mm to the wall top so a sagging lid edge rides up instead; underside 45 deg (printable).
if (ramps) {
  const zTop = Hb - 0.2, xw = W - t - c - 1, yb = 12 + c + 1;
  const tri = (u: number, s: number) => [[u + 0.01 * s, zTop], [u - rampW * s, zTop - rampH], [u + 0.01 * s, zTop - rampD]];
  // right wall, runs along Y (XZ sketch: [x, -z], extrudes +Y)
  sketch.create({ plane: "XZ", offset: yb - 0.5, name: "RampRSk" });
  sketch.line({ points: tri(xw, 1).map(([x, z]) => [x, -z]), closed: true });
  sketch.finish({});
  solid.extrude({ distance: L - yb, operation: "new", body_name: "RampR", name: "RampR" });
  const rampTools = ["RampR"];
  if (magTR) { // pocket-facing (left) face of the top-right magnet boss
    const xb = magTRx - magD / 2 - 1.5;
    sketch.create({ plane: "XZ", offset: magTRy - magD / 2 - 1.5, name: "RampMSk" });
    sketch.line({ points: tri(xb, 1).map(([x, z]) => [x, -z]), closed: true });
    sketch.finish({});
    solid.extrude({ distance: 20, operation: "new", body_name: "RampM", name: "RampM" });
    rampTools.push("RampM");
  }
  // bottom wall above the hinge boss, runs along X, pocket on +Y
  // (YZ sketch: [y, z], extrudes +X)
  sketch.create({ plane: "YZ", offset: bossX0 - c - 1 - 0.5, name: "RampBSk" });
  sketch.line({ points: tri(yb, -1), closed: true });
  sketch.finish({});
  solid.extrude({ distance: xw + 0.5 - (bossX0 - c - 1 - 0.5), operation: "new", body_name: "RampB", name: "RampB" });
  rampTools.push("RampB");
  cyl(P, P, zFloor0 - 1, Hb + 1, rArc, "RampArc");
  join("RampR", rampTools.slice(1));
  solid.combine({ target: "RampR", tools: ["RampArc"], operation: "intersect" });
  join("Container", ["RampR"]);
}
// magnet pocket last, so nothing added above (ramps) can fill it
if (magTR) { cyl(magTRx, magTRy, Hb - 0.2 - magBodyH, Hb + 1, magD / 2, "MagCT"); cut("Container", ["MagCT"]); }

// @@stage
// ---- organic grip pattern (v6): Voronoi cells recessed into lid face and back ----
// jittered hex sites, cells inset by half the wall, clipped to a border; seeded so it rebuilds identically
function rng(seed: number) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function clip(poly: number[][], nx: number, ny: number, d: number) {   // keep nx*x+ny*y <= d
  const out: number[][] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const fp = nx * p[0] + ny * p[1] - d, fq = nx * q[0] + ny * q[1] - d;
    if (fp <= 0) out.push(p);
    if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const u = fp / (fp - fq); out.push([p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]); }
  }
  return out;
}
function voronoiCells(seed: number) {
  const m = gripM, wall = 1.1, sp = 6.8, rnd = rng(seed);
  const sites: number[][] = [];
  for (let j = -1; j * sp * 0.866 < L + sp; j++)
    for (let i = -1; i * sp < W + sp; i++)
      sites.push([i * sp + (j % 2 ? sp / 2 : 0) + (rnd() - 0.5) * sp * 0.7, j * sp * 0.866 + (rnd() - 0.5) * sp * 0.7]);
  const cells: number[][][] = [];
  for (const s0 of sites) {
    if (s0[0] < 0 || s0[0] > W || s0[1] < 0 || s0[1] > L) continue;
    let poly = [[m, m], [W - m, m], [W - m, L - m], [m, L - m]];
    poly = clip(poly, -1, -1, -(2 * P - (P - m) * Math.SQRT2));          // bottom-left round corner
    poly = clip(poly, 1, -1, (W - 6) - 6 + (6 - m) * Math.SQRT2);        // bottom-right round corner
    for (const s1 of sites) {
      if (s1 === s0) continue;
      const dx = s1[0] - s0[0], dy = s1[1] - s0[1], dl = Math.hypot(dx, dy);
      if (dl > 3 * sp) continue;
      const mx = (s0[0] + s1[0]) / 2, my = (s0[1] + s1[1]) / 2;
      poly = clip(poly, dx / dl, dy / dl, (dx * mx + dy * my) / dl - wall / 2);
      if (poly.length < 3) break;
    }
    if (poly.length < 3) continue;
    let a = 0; for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; }
    if (Math.abs(a) / 2 < 3) continue;                                   // drop slivers
    // merge near-duplicate vertices from clipping
    const pp: number[][] = [];
    for (const p of poly) if (!pp.length || Math.hypot(p[0] - pp[pp.length - 1][0], p[1] - pp[pp.length - 1][1]) > 0.05) pp.push(p);
    if (pp.length > 3 && Math.hypot(pp[0][0] - pp[pp.length - 1][0], pp[0][1] - pp[pp.length - 1][1]) < 0.05) pp.pop();
    if (pp.length >= 3) cells.push(pp);
  }
  return cells;
}
const gripD = 0.5;
function gripCut(bodyName: string, z: number, dir: string, seed: number, mirrorX: boolean) {
  const cells = voronoiCells(seed);
  sketch.create({ plane: "XY", offset: z, name: bodyName + "GripSk" });
  for (const cpoly of cells) sketch.line({ points: cpoly.map((p) => [mirrorX ? W - p[0] : p[0], p[1]]), closed: true });
  sketch.finish({});
  solid.extrude({ distance: gripD, direction: dir, operation: "cut", body: bodyName, name: bodyName + "Grip" });
  return cells.length;
}
const nGripLid = gripCut("Lid", Hb + tl, "negative", 7, false);
const nGripBack = gripCut("Body", 0, "positive", 11, false);

// ---- print orientation, export ----
body.print_face({ body: "Body", point: [1.5, 50, 0] });
body.print_face({ body: "Lid", point: [1.5, 50, Hb + tl] });
body.print_face({ body: "Lever", point: [P + 15, P, tb + 0.25] });
body.print_face({ body: "Container", point: [30, 50, zFloor0] });
check(body.print_faces({}).all_set, "print faces set");
const m = inspect.measure({});
({ W, L, total: Hb + tl, rQ, aQ, magTRwallArc: rArc - (Math.hypot(magTRx - P, magTRy - P) + magD / 2), magX, nGripLid, nGripBack, bodies: m.bodies.map((b: any) => [b.name, Math.round(b.volume_mm3), b.bbox.max.map((v: number) => +v.toFixed(2))]) })
