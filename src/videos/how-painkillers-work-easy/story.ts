// Timeline of Video 94 — "How Painkillers Actually Work" (Ricks Clips #126, True Toon Tales).
// Our version of Ricks Clips "How Painkillers Actually Work"
// (https://www.youtube.com/watch?v=_sUAXTvJquk, 2026-10-17, 0:35).
// Beat + shot order + framing + pacing follow the Ricks pattern (hook mustahil
// -> masalah tokoh -> sejarah singkat -> mekanisme tersembunyi -> twist otak ->
// punchline); the script is ORIGINAL words, NOT a copy of the original
// narration. Facts (verified, see SOURCES.md): pain is an alarm (nociceptors
// -> electrical signal -> brain); hurt cells release prostaglandins that make
// nerves hypersensitive; COX enzymes build prostaglandins; NSAIDs block COX;
// aspirin blocks COX IRREVERSIBLY, ibuprofen only reversibly; the pill has no
// GPS (dissolves in stomach, absorbed in gut, floods the whole body via blood,
// peak blood level ~30-60 min); paracetamol works mostly in the brain, barely
// touches swelling, mechanism still not fully understood after 70+ years (sold
// since 1956); opioids bind the same receptors as the body's own endorphins;
// COX-1 prostaglandins also guard the stomach lining — blocking COX thins
// that shield. History: 1763 Edward Stone wrote to the Royal Society (willow
// bark cured fevers); 1828 Buchner isolated salicin; 1897 Felix Hoffmann
// (Bayer, Elberfeld) made pure acetylsalicylic acid; 1899 Bayer marketed
// Aspirin. MARCUS + DR. AMARA are FICTIONAL characters created for this
// script. Do NOT claim "Hippocrates prescribed willow bark" — no evidence.
// Vertical 9:16, 720x1280, 30 fps, 2089 frames (69.63 s; voice ends f2089,
// last word "share." ends f2081; fade f2058-2089).
// 8 WORLDS in one static world (cameras never leave it, hard cuts only):
// LIVING ROOM (S1-S2, S6, S13-S14) + WILLOW GROVE 1763 (S3) + BAYER LAB 1899
// (S4) + BLOODSTREAM (S5) + TISSUE FACTORY (S7, S9) + PHARMACY (S8, reuses
// the living-room footprint, different walls/shelves) + MIND SPACE (S10-S11,
// reuses the lab footprint, dark blue) + STOMACH INTERIOR (S12, reuses the
// grove footprint, pink). Hard cuts between shots. NO visual end card — CTA
// is VOICE ONLY over the closing scene (S14), then a plain fade out.
// Shots timed to voice-en/segments.json + words.json
// (~/cartoon-shorts-10/how-painkillers-work/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in + HARD CUT)
// INSIDE the new 3D camera style (Kondo 6 Des 2026 ~04:03 WIB — FULL AKTIF):
// 3 layers per shot (foreground + midground + background), >=5 angles, no two
// consecutive shots from the same angle, helpers from ./camera3d.ts (vendored
// copy of src/assets/camera/camera3d.ts — the composition is self-contained).
// DIALOG (Kondo 6 Des 2026 ~14:15 WIB — KARAKTER HARUS BERBICARA): DR. AMARA
// speaks (voice Aria) in seg 7 ("The pill doesn't find the pain. It turns the
// alarm down — everywhere at once.", f1026-1133). Lip-sync 4.2 Hz while she
// talks (talkAt); mouth closed otherwise. MARCUS does not speak in this video
// (visual reactions only).
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI — standar karakter): every
// character draw is wrapped in apply298 v2 (toon.ts, copied unchanged from
// Video 92 — top-light 0.62 + head-ball + torso trio + terminator + core
// shadow 0.40 + reflected 0.32 + crisp rim 0.85 + AO 0.20-0.22) and the pool
// key carries `|298`.
// GAYA DUDUK (Kondo 6 Des 2026 ~17:54 WIB): MARCUS sits facing the TV
// (punggung 3/4 ke kamera), kepala menoleh 3/4 hanya di shot yang butuh wajah
// (S1 hook, S14); punggung penuh di shot tanpa dialog (S2/S13). Sofa HARUS
// kelihatan + kontak pantat. EDWARD STONE sits on a wooden chair writing
// (facing south, front view — he is at a writing desk, not a sofa; the rule
// targets sofa/machine seating, and his desk faces the camera by design).
//
// WORLD LAYOUT (metres, y=0 floor, cameras mostly south (+z) looking north (-z)):
// - LIVING ROOM (x -10..10, z -8..12): brown sofa at (0,2.5) facing north
//   (-z, to the TV on the north wall z=-7.9), MARCUS sits on it; round wood
//   coffee table at (0,0.5); red-patterned rug; standing lamp + table lamp;
//   bookshelf + plants on the walls; east window; paintings; wall clock.
//   The pharmacy console + shelves share the north wall (see PHARMACY).
// - WILLOW GROVE 1763 (x 14..26, z -8..6): big weeping willow at (20,-2)
//   drooping over the pond (x 16..24, z -6..-2), EDWARD STONE sits on a
//   wooden chair at (20,1.5) writing a letter at a small table, cottage +
//   fence + 6 willow trees + bushes + grass blades + rocks + clouds.
// - BAYER LAB 1899 (x -26..-14, z -8..6): long lab bench (x -22..-16, z -3),
//   hero aspirin bottle at (-19,-3.5) (short glass bottle + cork + yellowed
//   ASPIRIN label, ref 03), test tubes + glass bottles + candle, HOFFMANN
//   (white lab coat) stands at (-19,-2), bottle shelf on the north wall.
// - BLOODSTREAM (x -26..-14, z 12..24): red vessel tunnel (curved walls),
//   red blood cells (biconcave discs, MANY) floating, white capsule pill
//   drifting north toward the bright light at the north end.
// - TISSUE FACTORY (x 14..26, z 12..24): mini factory — 4 COX machines
//   (gear + stamp) in a row, conveyor belt, red prostaglandin sirens (MANY),
//   big white ibuprofen pill jamming a gear.
// - PHARMACY (x -10..10, z -8..12 — REUSE living room footprint): white
//   console counter at (0,-4), colourful medicine shelves on the north +
//   east walls, DR. AMARA behind the counter (0,-5), MARCUS in front (1.3,-2.5).
// - MIND SPACE (x -26..-14, z -8..6 — REUSE lab footprint, dark blue): big
//   glowing brain on a pedestal at (-20,1.0) (ref 06: folded pink-beige
//   cerebrum + reddish cerebellum + pale brainstem), floating question marks,
//   paracetamol pill orbiting, MARCUS (silhouette/back) watching from (-20,3.8).
// - STOMACH INTERIOR (x 14..26, z -8..6 — REUSE grove footprint, pink):
//   curved pink stomach wall + rugae folds, golden mucus shield on the wall
//   (thins visibly), small COX machines guarding the wall, dissolving pill +
//   bubbles.
//
// 14 SHOT (14 narration segments = 14 shots, storyboard 1:1):
// S1 hook f0-85: LOW ANGLE CU — MARCUS BIG (60-70%+) on the sofa, BACK to
//   camera, head turned 3/4 so the face reads; he raises a white pill toward
//   the camera (ref 05: both hands to the head, tense). First subtitle word
//   "Your" at f0 (0.5 s = f15).
// S2 f88-234: MEDIUM 3/4 — MARCUS seated on the SOFA (visible + butt
//   contact), BACK to camera, swallowing the pill with a glass of water;
//   blister pack on the coffee table; wall clock.
// S3 f237-350: WIDE ESTABLISHING — willow grove 1763: EDWARD STONE writing
//   his letter under the big weeping willow, pond + cottage + 6 willows.
// S4 f353-504: MEDIUM CLOSE-UP — hero aspirin bottle on the lab bench +
//   HOFFMANN behind it; he lifts the bottle, candlelight flickers warm.
// S5 f507-660: TRACKING — white capsule pill drifting through the red
//   bloodstream tunnel, red blood cells flowing past (parallax).
// S6 f663-850: MACRO CLOSE-UP — MARCUS's toe stubs the coffee-table leg;
//   hurt cells scream — red prostaglandin sirens flash, nerves throb.
//   Cut at f760 to a wider view: MARCUS seated, sirens around his foot.
// S7 f853-1023: MEDIUM WIDE (factory) — COX machines (gears) stamping out
//   red prostaglandin sirens; the big white ibuprofen pill slides in and
//   JAMS a gear at f950 — the gear stops dead, the sirens go quiet.
// S8 f1026-1133: MEDIUM (pharmacy) — DIALOG DR. AMARA (lip-sync 4.2 Hz):
//   behind the counter, pointing at the medicine shelves, talking to MARCUS
//   (back to camera in front of the counter).
// S9 f1136-1299: SPLIT / TWO STATES (factory, reuse S7) — TWO machines side
//   by side: LEFT aspirin (red-white pill) BREAKS the gear for good
//   (shattered teeth, debris); RIGHT ibuprofen borrows the off-switch (gear
//   stops, then turns again when the drug fades).
// S10 f1302-1466: LOW ANGLE (mind space) — big glowing brain + floating
//   question marks; paracetamol pill orbiting; MARCUS (back view) watching.
// S11 f1469-1591: CLOSE-UP (mind space) — spine column + glowing endorphin
//   sockets on the brain surface; the dark opioid key slides into a socket —
//   the yellow signal line dims.
// S12 f1594-1745: MEDIUM (stomach interior) — pink stomach wall + golden
//   mucus shield THINNING visibly; small COX machines guarding the wall;
//   pill dissolving + bubbles.
// S13 f1748-1897: MEDIUM 3/4 (living room) — LUCKILY/UNLUCKILY: MARCUS on
//   the sofa, relieved (the alarm stops) — then points at his still-bandaged
//   toe (the injury is still there). Record scratch 0.4 s BEFORE "Unluckily"
//   (f1793) → f1781; music stops there (noted for the mix).
// S14 f1900-2089: MEDIUM CLOSE-UP (living room) — MARCUS, head turned 3/4,
//   holding the pill bottle, smiling + shrugging; a big volume knob turns
//   DOWN in sync with "turned down the volume". CTA VOICE (no UI end card);
//   fade out f2058-2089.
//
// ANGLE PLAN (camera3d anglePlan):
// S1 low | S2 medium 3/4 | S3 wide | S4 medium CU | S5 tracking |
// S6 macro CU | S7 medium wide | S8 medium | S9 medium wide (split) |
// S10 low | S11 close-up | S12 medium | S13 medium 3/4 | S14 medium CU.
// 7 distinct angles, no two consecutive the same.
//
// RIG CHECK: sofa visible + contact — BISA (sofa 3D + bodyBack "sit");
// aspirin bottle hero — BISA (bottle 3D + label Fx, ref 03); willow grove —
// BISA (layered willow + pond + cottage, ref 02); bloodstream tunnel + red
// cells — BISA (tunnel 3D + disc cells, ref 08); COX gear jam — BISA
// (gearFx rotating canvas + pill Fx wedge); AMARA dialog lip-sync — BISA
// (talkAt 4.2 Hz, mouth "O" override); brain + question marks — BISA
// (brainFx, ref 06); stomach shield thinning — BISA (shieldFx, shieldAt);
// volume knob turning down — BISA (knobFx, knobAt); CTA voice, no UI — BISA
// (no end card component anywhere in the tsx).
import {
  lowAngle, highAngle, pushIn3d, ots, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2089; // 69.63 s; voice ends f2089 ("share." ends f2081), fade f2058-2089
export const D0 = 0;
export const GATE_X = -30; // unused (kept for import compat)
export const FLAG_X = 30; // unused
export const FLAG_Z = 10; // unused
export const SIGN_X = -70; // unused
export const ARSENAL_X = 28; // unused
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- shared world constants ----------------
export const MARCUS_HOME: [number, number] = [0, 2.5];   // MARCUS + sofa (living room)
export const SOFA_POS: [number, number] = [0, 2.5];      // brown sofa (faces north, to the TV)
export const COFFEE_POS: [number, number] = [0, 0.5];    // round wood coffee table
export const TV_POS: [number, number] = [0, -7.9];       // TV on the north wall
export const STONE_HOME: [number, number] = [17.5, 0.2];   // Edward Stone (willow grove) — v2: NORTH of his writing desk (faces south/camera, quill over the letter); x 17.5 keeps his chair OUT of the stomach chamber (S12) and inside the S3 frame; v2r2: moved +0.5 east so he sits ~11° off the S3 camera axis (was 15°+ off, at the frame edge)
export const WILLOW_POS: [number, number] = [20, -2];    // big weeping willow
export const POND_POS: [number, number] = [20, -4];      // pond under the willow
export const HOFFMANN_HOME: [number, number] = [-19, -2]; // Felix Hoffmann (Bayer lab)
export const BOTTLE_POS: [number, number] = [-19, -3.5]; // hero aspirin bottle 1899
export const LAB_TABLE: [number, number] = [-19, -3];    // lab bench
export const BLOOD_POS: [number, number] = [-20, 18];    // bloodstream tunnel centre
export const FACTORY_POS: [number, number] = [20, 18];   // tissue factory centre
export const AMARA_HOME: [number, number] = [0, -5];     // Dr. Amara behind the counter
export const COUNTER_POS: [number, number] = [0, -4];    // pharmacy counter
export const BRAIN_POS: [number, number] = [-20, 1.0];   // glowing brain pedestal (mind space)
export const STOMACH_POS: [number, number] = [20, 2];    // stomach interior centre
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, -3];
export const TABLE_POS: [number, number] = COFFEE_POS;
export const CHAIR_POS: [number, number] = SOFA_POS;
export const TENT_POS: [number, number] = [0, -5];
export const CALENDAR_POS: [number, number] = [0, -7.9];
export const SURFACE: [number, number] = [0, 15.5];
export const TEXAS: [number, number] = [20, -2];
export const MOUTH: [number, number] = [0, 8];
export const JAKE_HOME: [number, number] = MARCUS_HOME;
export const MACHINE_POS: [number, number] = [0, -0.6];
export const STOOL_POS: [number, number] = SOFA_POS;
export const FEY_HOME: [number, number] = STONE_HOME;
export const BELL_POS: [number, number] = WILLOW_POS;
export const CLARK_HOME: [number, number] = HOFFMANN_HOME;
export const MRI_POS: [number, number] = BLOOD_POS;
export const MONITOR_POS: [number, number] = BRAIN_POS;
export const SKINNER_HOME: [number, number] = [20, 1.5];
export const SKINNER_BOX: [number, number] = [20, 18];
export const STRIP_POS: [number, number] = [-2.5, 3.5];
export const SCALE_POS: [number, number] = [3.5, -2.5];
export const VAULT_POS: [number, number] = [2.5, 1.8];
export const LENA_POS: [number, number] = [1.3, -2.5];

// ---------------- story beats (frames at 30 fps, from segments.json) ----------------
// Shot boundaries = segment starts (segments.json): each shot starts exactly
// when its narration segment starts; shot ends where the next segment starts.
export const HOOK_END = 85;     // seg 0 ends ("clue." ends f85)
export const YOUR_W = 0;        // "Your" — first word, f0 (subtitle < 0.5 s = f15)
export const CLUE_W = 85;       // "clue." ends f85 (seg 0)
export const MARCUS_W = 88;     // "Marcus" — seg 1 starts
export const HEAD_W = 234;      // "head." ends f234 (seg 1)
export const IN1763_W = 237;    // "In" — seg 2 starts (Stone 1763)
export const FEVERS_W = 350;    // "fevers." ends f350 (seg 2)
export const THEN1899_W = 353;  // "Then" — seg 3 starts (Bayer 1899)
export const CABINET_W = 504;   // "cabinet." ends f504 (seg 3)
export const HERE_W = 507;      // "Here's" — seg 4 starts (pill journey)
export const EVERYWHERE_W = 660;// "Everywhere." ends f660 (seg 4)
export const IT_W = 663;        // "It" — seg 5 starts (no GPS / alarm)
export const HYPER_W = 850;     // "hypersensitive." ends f850 (seg 5)
export const TINY_W = 853;      // "Tiny" — seg 6 starts (COX machines)
export const QUIET_W = 1023;    // "quiet." ends f1023 (seg 6)
export const AMARA_W = 1026;    // "The" — DR. AMARA dialog starts (seg 7, Aria)
export const ONCE_W = 1133;     // "once." ends f1133 (seg 7)
export const ASPIRIN_W = 1136;  // "Aspirin" — seg 8 starts (permanent vs temporary)
export const FADES_W = 1299;    // "fades." ends f1299 (seg 8)
export const PARA_W = 1302;     // "And" — seg 9 starts (paracetamol mystery)
export const BRAIN_W = 1466;    // "brain." ends f1466 (seg 9)
export const OPIOIDS_W = 1469;  // "Opioids" — seg 10 starts
export const SIGNAL_W = 1591;   // "signal." ends f1591 (seg 10)
export const BUT_W = 1594;      // "But" — seg 11 starts (the catch / stomach)
export const THIN_W = 1745;     // "thin." ends f1745 (seg 11)
export const LUCKILY_W = 1748;  // "Luckily," — seg 12 starts
export const UNLUCKILY_W = 1793;// "Unluckily," (59.76 s, words.json) — record scratch 0.4 s BEFORE → f1781 (mix note)
export const SCRATCH_W = 1781;  // record scratch (0.4 s before "Unluckily") — MUSIC STOPS here (mix)
export const MESSENGER_W = 1897;// "messenger." ends f1897 (seg 12)
export const SO_W = 1900;       // "So" — seg 13 starts (callback + CTA voice)
export const SUBSCRIBE = 2045;  // "subscribe," (~68.2 s)
export const SHARE_LAST = 2089; // "share." — last word ends f2081, total f2089
// compat aliases (cast.ts/world.ts import some earlier-video names)
export const YEAR156 = 0; export const NAME_LIVES = 0; export const TODAY = SHARE_LAST;
export const CTA = SUBSCRIBE; export const MALUKU = 0; export const SPICE = 0; export const THOMAS = 0;
export const SANIRI_DAY = 0; export const NAME = 0; export const MORNING = 0;
export const WALL = 0; export const FALL_WORD = 0; export const RESIDENT = 0;
export const MARTHA = 0; export const DUTCH300 = 0;
export const HABIS = 0; export const WIPE = 0; export const IMAGINE = 0;
export const ONE_FORT = 0; export const THAT_IS = 0; export const ARREST = 0;
export const BETRAYED_W = 0; export const AGE34 = 0;
export const IN_W = 0; export const CLOCK_END = 0; export const NO_W = 0; export const ITSELF = 0;
export const NAME_W = 0; export const CLIMBED = 0; export const FIELD_PHONE = 0; export const DATE_W = 0;
export const EVERY_W = 0; export const COUNT_W = 0; export const TWO_MIN = 0; export const ONE_W = 0;
export const FIVE_COUNT = 0; export const TOOK_W = 0; export const PHONE_RANG = 0; export const MICHEL_TIM = 0;
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0; export const LOST_W = 0;
export const HALF_W = 0; export const TEN_W = 0; export const TEXAS_W = 0; export const ROCKS_W = 0;
export const LIVES_W = 0; export const DAY_LAST = SHARE_LAST;

// ---------------- animated world state ----------------
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** COX gear angle (radians) for machine k at frame f.
 *  S7 (f853-1023): all 4 gears turn; machine 1 (k=1) is JAMMED by the big
 *  ibuprofen pill at f950 — its angle freezes there, the others keep turning.
 *  S9 (f1136-1299): LEFT machine (k=0, aspirin) is BROKEN — angle frozen +
 *  a small wobble (shattered teeth); RIGHT machine (k=2, ibuprofen) stops
 *  f1180-1240 (off-switch borrowed), then turns again slowly.
 *  S12 (f1594-1745): small stomach COX machines (k=10..12) turn slowly. */
export const coxAngle = (f: number, k: number): number => {
  if (f >= 853 && f < 1026) {
    if (k === 1) return f < 950 ? (f - 853) * 0.12 : (950 - 853) * 0.12;
    return (f - 853) * 0.12 + k * 0.7;
  }
  if (f >= 1136 && f < 1302) {
    if (k === 0) return 2.1 + 0.05 * Math.sin(f * 0.4); // broken gear: frozen + wobble
    if (k === 2) {
      if (f < 1180) return (f - 1136) * 0.12;
      if (f < 1240) return (1180 - 1136) * 0.12; // borrowed off-switch
      return (1180 - 1136) * 0.12 + (f - 1240) * 0.05; // turns again, slowly
    }
    return (f - 1136) * 0.12 + k * 0.7;
  }
  if (f >= 1594 && f < 1748) return (f - 1594) * 0.06 + k * 0.5; // stomach COX, slow
  return f * 0.02 + k * 0.7; // idle drift elsewhere
};
/** prostaglandin siren flash (0..1): S6 the alarm screams (flashing); S7 it
 *  flashes until the pill jams the gear at f950, then goes quiet (0.1). */
export const sirenAt = (f: number): number => {
  if (f >= 663 && f < 853) return 0.5 + 0.5 * Math.sin(f * 0.9);
  if (f >= 853 && f < 1026) return f < 950 ? 0.5 + 0.5 * Math.sin(f * 0.9) : 0.1;
  return 0;
};
/** golden mucus shield thickness (S12): 1.0 at f1594 → 0.45 at f1745. */
export const shieldAt = (f: number): number => {
  if (f < 1594) return 1;
  if (f >= 1745) return 0.45;
  return 1 - 0.55 * smooth((f - 1594) / 151);
};
/** brain glow pulse (S10): gentle 1 Hz throb. */
export const brainPulseAt = (f: number): number => {
  if (f < 1302 || f >= 1469) return 0.4;
  return 0.55 + 0.45 * Math.sin((f - 1302) * 0.21);
};
/** paracetamol pill orbit angle (S10): one slow orbit around the brain.
 *  v2r2: phase -1.4 rad — at the QA frame f1380 the pill sits at the FRONT
 *  of its orbit (z 1.85, in front of the brain card, centred) instead of at
 *  its westernmost point (x -21.97, outside the 9:16 frame), where v2 put it. */
export const orbitAt = (f: number): number => {
  if (f < 1302) return 0;
  return ((f - 1302) / 165) * Math.PI * 2 - 1.4;
};
/** S5 pill drift: z 22 → 14 (north, toward the light) across f507-660. */
export const pillZAt = (f: number): number => {
  if (f < 507) return 22;
  if (f >= 660) return 14;
  return 22 - 8 * smooth((f - 507) / 153);
};
/** opioid signal brightness (S11): bright until the key enters the socket
 *  at f~1520, then dims to 0.25 ("hush the signal"). */
export const signalAt = (f: number): number => {
  if (f < 1469) return 1;
  if (f < 1520) return 1 - 0.75 * smooth((f - 1469) / 51);
  return 0.25;
};
/** S13 alarm bell: rings until the record scratch at f1781, then silent. */
export const bellAt = (f: number): number => {
  if (f < 1748 || f >= 1781) return 0;
  return Math.abs(Math.sin((f - 1748) * 0.6));
};
/** S14 volume knob rotation (radians): 0 at f2000 → -0.9 at f2080 (turned down). */
export const knobAt = (f: number): number => {
  if (f < 2000) return 0;
  if (f >= 2080) return -0.9;
  return -0.9 * smooth((f - 2000) / 80);
};
/** candle flicker (S4 lab): warm flame breathes, never dark. */
export const candleAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.35) + 0.05 * Math.sin(f * 1.3);
/** willow leaves sway (S3): slow breeze. */
export const swayAt = (f: number): number => Math.sin(f * 0.05);
/** warm lamp glow (living room): steady, never dark. */
export const neonAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);
/** lip-sync 4.2 Hz: 0 when nobody talks; 0..1 mouth-open amount while
 *  DR. AMARA speaks. Dialog window from segments.json: seg 7 f1026-1133 (Aria). */
export const talkAt = (f: number): number => {
  const talking = f >= AMARA_W && f < ONCE_W;
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const amaraTalking = (f: number): boolean => f >= AMARA_W && f < ONCE_W;
/** plain fade-out (S14 tail f2058-2089, like Video 88/90/91/92). */
export const fadeAt = (f: number): number => {
  if (f < 2058) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - 2058) / 31);
};
/** no rain in this video (world.ts interface stubs). */
export const rainAt = (_f: number): number => 0;
export const fireAt = (f: number): number => neonAt(f);
export const scanAt = (_f: number): number => 0;
export const scanOn = (_f: number): boolean => false;
export const vanishAt = (_f: number): number => 0;
export const matU = (_f: number): number => -1;
export const wipeLy = (_f: number): number => 0;
export const neuronFadeAt = (_f: number): number => 0;
export const oxygenAt = (_f: number): number => 0;
export const memoryAt = (_f: number): number => 0;
export const flowAt = (_f: number): number => 0;
export const sliceAt = (_f: number): number => 0;
export const BURST_FRAMES: number[] = [];
export const helmetAt = (_f: number): number => 0;
export const copyWakeAt = (_f: number): number => 0;

// ---------------- character positions ----------------
const lerpKeys = (keys: [number, number][], f: number): number => {
  let x = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0] = keys[i - 1], [f1, x1] = keys[i];
    if (f >= f0 && f <= f1) return x0 + (x1 - x0) * smooth((f - f0) / Math.max(1, f1 - f0));
    x = x1;
  }
  return x;
};
export type CharState = { x: number; y: number; z: number; mode: string };
// MARCUS: seated on the sofa (S1-S2, S6b, S13-S14) — stands in front of the
// pharmacy counter in S8, stands watching the brain in S10. POSITION CHANGES
// ONLY EXACTLY AT SHOT CUTS (lesson Video 88 v1). Every key pair below is
// [cut-1, old] -> [cut, new].
const MARCUS_X: [number, number][] = [
  [0, 0], [1025, 0], [1026, 1.3], [1133, 1.3], [1136, 0], [1301, 0], [1302, -20], [1466, -20], [1469, 0], [2089, 0],
];
const MARCUS_Z: [number, number][] = [
  [0, 2.5], [1025, 2.5], [1026, -2.5], [1133, -2.5], [1136, 2.5], [1301, 2.5], [1302, 3.8], [1466, 3.8], [1469, 2.5], [2089, 2.5],
];
export const marcusAt = (f: number): CharState => ({
  x: lerpKeys(MARCUS_X, f), y: 0, z: lerpKeys(MARCUS_Z, f),
  mode: (f >= 1026 && f < 1136) || (f >= 1302 && f < 1469) ? "stand" : "sit",
});
export const marcusVisible = (f: number): boolean =>
  (f < 237) || (f >= 760 && f < 853) || (f >= 1026 && f < 1136) || (f >= 1302 && f < 1469) || (f >= 1748);
// DR. AMARA: only S8, standing behind the pharmacy counter.
export const amaraAt = (f: number): CharState => ({ x: 0, y: 0, z: -5, mode: "stand" });
export const amaraVisible = (f: number): boolean => f >= 1026 && f < 1136;
// EDWARD STONE: only S3, seated on a wooden chair writing his letter.
// v2: sits NORTH of the desk at (17.5,0.2) — facing the camera (south), quill
// over the letter; the desk sits between him and the camera.
export const stoneAt = (f: number): CharState => ({ x: 17.5, y: 0, z: 0.2, mode: "sit" });
export const stoneVisible = (f: number): boolean => f >= 237 && f < 353;
// FELIX HOFFMANN: only S4 (second half), standing at the lab bench.
export const hoffmannAt = (f: number): CharState => ({ x: -19, y: 0, z: -2, mode: "stand" });
export const hoffmannVisible = (f: number): boolean => f >= 430 && f < 507;
// compat (world.ts/cast.ts import some earlier-video names)
export const jakeAt = (f: number): CharState => marcusAt(f);
export const lenaAt = (f: number): CharState => amaraAt(f);
export const feyAt = (f: number): CharState => stoneAt(f);
export const clarkAt = (f: number): CharState => hoffmannAt(f);
export const skinnerAt = (f: number): CharState => stoneAt(f);
export const jakeVisible = (f: number): boolean => marcusVisible(f);
export const lenaVisible = (f: number): boolean => amaraVisible(f);
export const feyVisible = (f: number): boolean => stoneVisible(f);
export const clarkVisible = (f: number): boolean => hoffmannVisible(f);
export const skinnerVisible = (f: number): boolean => stoneVisible(f);
export const siffreAt = (f: number): CharState => marcusAt(f);
export const timAt = (f: number): CharState => amaraAt(f);
export const siffreVisible = (f: number): boolean => marcusVisible(f);
export const timVisible = (f: number): boolean => amaraVisible(f);
export const nelsonAt = (f: number): CharState => marcusAt(f);
export const auditorAt = (f: number): CharState => amaraAt(f);
export const leoAt = (f: number): CharState => marcusAt(f);
export const alexAt = (f: number): CharState => amaraAt(f);
export const travelerAt = (f: number): CharState => marcusAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => amaraAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => amaraAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = 3.4;
export const ANVIL_X = -1.2; export const ANVIL_Z = -0.8;
// grove onlookers (S3) + pharmacy customer (S8): whole people, standing.
export const CROWD_N = 3;
export const crowdAt_pos = (i: number): [number, number] => {
  const P: [number, number][] = [
    [18.5, -1], // grove onlooker (S3) — between STONE and the willow, watching
    [19.2, -0.5], // grove onlooker (S3) — right of STONE, watching him write (v2r2: was (19,2), 17° off-axis = outside the S3 frame)
    [-2.5, -1.5],          // pharmacy customer waiting (S8)
  ];
  return P[i % P.length];
};
/** crowd member i: "front" (faces the camera) or "side" (profile). */
export const crowdSide = (i: number): boolean => i === 1;
export const crowdCard = (i: number): string => (i === 2 ? "CUP" : "BTN");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "headache" | "willow" | "aspirin" | "blood" | "alarm" | "cox" | "dialog" | "split" | "brain" | "opioid" | "stomach" | "luckily" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 88, light: "golden", crowd: "hook", tau: (t) => t },
  { id: 2, a: 88, b: 237, light: "golden", crowd: "headache", tau: (t) => t },
  { id: 3, a: 237, b: 353, light: "day", crowd: "willow", tau: (t) => t },
  { id: 4, a: 353, b: 507, light: "day", crowd: "aspirin", tau: (t) => t },
  { id: 5, a: 507, b: 663, light: "night", crowd: "blood", tau: (t) => t },
  { id: 6, a: 663, b: 853, light: "golden", crowd: "alarm", tau: (t) => t },
  { id: 7, a: 853, b: 1026, light: "day", crowd: "cox", tau: (t) => t },
  { id: 8, a: 1026, b: 1136, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 9, a: 1136, b: 1302, light: "day", crowd: "split", tau: (t) => t },
  { id: 10, a: 1302, b: 1469, light: "night", crowd: "brain", tau: (t) => t },
  { id: 11, a: 1469, b: 1594, light: "night", crowd: "opioid", tau: (t) => t },
  { id: 12, a: 1594, b: 1748, light: "night", crowd: "stomach", tau: (t) => t },
  { id: 13, a: 1748, b: 1900, light: "golden", crowd: "luckily", tau: (t) => t },
  { id: 14, a: 1900, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): "golden" = warm living room
 *  (S1-S2, S6, S13-S14); "day" = grove + lab + factory + pharmacy (S3-S4,
 *  S7-S9); "night" = dark interiors (bloodstream S5, mind space S10-S11,
 *  stomach S12). */
export const lightAt = (f: number): Light =>
  f < 237 ? "golden" : f < 507 ? "day" : f < 663 ? "night" : f < 853 ? "golden" : f < 1302 ? "day" : f < 1748 ? "night" : "golden";
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "establishing" },
  { id: 4, kind: "emosi" },
  { id: 5, kind: "klimaks" },
  { id: 6, kind: "klimaks" },
  { id: 7, kind: "emosi" },
  { id: 8, kind: "emosi" },
  { id: 9, kind: "establishing" },
  { id: 10, kind: "emosi" },
  { id: 11, kind: "klimaks" },
  { id: 12, kind: "emosi" },
  { id: 13, kind: "establishing" },
  { id: 14, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — MARCUS BIG (60-70%+) seated, BACK to camera, head turned 3/4, pill raised toward the camera" },
  { id: 2, angle: "medium 3/4", move: "pushIn3d (az -25)", note: "headache — MARCUS on the sofa, BACK to camera, swallowing the pill with a glass of water, blister on the coffee table" },
  { id: 3, angle: "wide", move: "pushIn3d (az -25)", note: "willow 1763 — STONE writing his letter under the big willow, pond + cottage + 6 willows" },
  { id: 4, angle: "medium CU", move: "pushIn3d, cut to medium", note: "aspirin 1899 — hero bottle macro, cut to HOFFMANN lifting the bottle, candlelight" },
  { id: 5, angle: "tracking", move: "pushIn3d (moving target)", note: "bloodstream — tracking shot follows the white capsule north through the red tunnel, cells flowing past" },
  { id: 6, angle: "macro CU", move: "pushIn3d, cut to medium", note: "alarm — toe stubs the table leg, red sirens flash, nerves throb; cut to MARCUS seated" },
  { id: 7, angle: "medium wide", move: "pushIn3d (az 0)", note: "COX factory — gears stamping sirens; ibuprofen pill JAMS gear 2 at f950, sirens go quiet" },
  { id: 8, angle: "medium", move: "pushIn3d (az -10)", note: "dialog AMARA (lip-sync) — behind the counter, pointing at the shelves; MARCUS (back) in front" },
  { id: 9, angle: "medium wide (split)", move: "pushIn3d (az 0)", note: "permanent vs temporary — LEFT aspirin breaks the gear (shattered), RIGHT ibuprofen stops then restarts" },
  { id: 10, angle: "low", move: "lowAngle", note: "mind space — big glowing brain + question marks, paracetamol pill orbiting, MARCUS watching" },
  { id: 11, angle: "close-up", move: "pushIn3d (az 10)", note: "opioid — spine + glowing endorphin socket, dark key slides in, signal dims" },
  { id: 12, angle: "medium", move: "pushIn3d (az 0)", note: "stomach — golden mucus shield THINS visibly, small COX guard the wall, pill dissolves" },
  { id: 13, angle: "medium 3/4", move: "pushIn3d (az -20)", note: "luckily/unluckily — MARCUS relieved, then points at his bandaged toe; record scratch f1781, music stops" },
  { id: 14, angle: "medium CU", move: "pushIn3d (az -8)", note: "finale — MARCUS head turned 3/4, smiling, pill bottle in hand; volume knob turns DOWN; CTA voice, no UI" },
];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

// S1 hook — LOW ANGLE CU on seated MARCUS (0,2.5), head turned 3/4 so the face
// reads; right arm RAISED with a single white pill (handPillFx at his raised
// hand, cast.ts). QA STILLS v1+v2: the south low camera + the sofa capped
// MARCUS at ~37% (only head+shoulders cleared the 1.15 m back; the 0.6 m lip
// still hides his waist from the south) — and a 9:16 frame cannot fit both a
// 60%+ character and a 0.3 m blister at his outstretched hand (0.34 m
// lateral). So the hook is shot from the NORTH-EAST (az 135, 3/4 front — he
// still faces the TV, the seated pose stays natural): from the NE his waist
// (0.5) clears the sofa, so torso+head (0.84 m) fills ~61% at dist 1.8 /
// fov 42, and the single 0.10 m pill just fits inside the right edge.
const S1 = toCamFn(lowAngle([0, 0, 2.5], 1.8, 0.9, { azDeg: 135, lookY: 1.0, fov: 42, creep: 0.02 }), 0, 88);
// S2 — MEDIUM 3/4 push-in from the south-west (az -25): MARCUS on the sofa,
// glass of water in hand, blister pack on the coffee table, wall clock on
// the north wall. elev 6° so the empty foreground rug stays out of frame.
const S2 = toCamFn(pushIn3d([0, 0, 2.5], 5.8, 4.8, 5.0, { azDeg: -25, elevDeg: 6, lookY: 1.1, fov: 50 }), 88, 149);
// S3 — WIDE grove from due SOUTH (az 0): STONE at (17,0.2) writing at his
// desk, the big willow at (20,-2) behind him, pond + onlookers.
// v2 (PERBAIKAN v2): v1 aimed at the willow (20,-2) from az -25 — STONE at
// (20,1.5) sat ~30° off-axis, OUTSIDE the 9:16 frame (±14.7°) for the whole
// glide. Now the target (18.3,0,-0.9) sits between STONE and the willow, so
// both read (STONE ~11° left, willow canopy ~12° right at f300).
// v2r2: v2's dist 8.0->7.0 put the camera at z 6.4-7.4 — AMONG the grove's
// south trees (18,5.5), whose canopy (1 m away) filled 70% of the frame as a
// green blob and hid STONE. Now dist 5.6->4.9 (camera z 3.9-4.6, NORTH of
// those trees) and STONE moved to (17.5,0.2) so he stays ~11° off-axis.
const S3 = toCamFn(pushIn3d([18.3, 0, -0.9], 5.6, 4.9, 6.2, { azDeg: 0, elevDeg: 10, lookY: 1.0, fov: 50 }), 237, 116);
// S4 — MEDIUM CU on the hero aspirin bottle (dist 3.2 -> 2.4, fov 44), then
// HARD CUT at f430 to a medium of HOFFMANN at the bench lifting the bottle.
const S4a = toCamFn(pushIn3d([-19, 0, -3.5], 3.2, 2.4, 2.0, { azDeg: 0, elevDeg: 5, lookY: 1.0, fov: 44 }), 353, 77);
const S4b = toCamFn(pushIn3d([-19, 0, -2.5], 4.5, 3.8, 3.0, { azDeg: -15, elevDeg: 8, lookY: 1.1, fov: 46 }), 430, 77);
// S5 — TRACKING: the camera follows the capsule pill north through the
// bloodstream tunnel (pillZAt: z 22 -> 14). The target moves with the pill,
// so the pill stays centred while the red cells stream past (parallax).
// pushIn3d's target fn receives t = u * dur (frames here), matching pillZAt.
// v2 (PERBAIKAN v2): v1 lookY 1.0 put the pill (y 1.6) high in frame and the
// camera (dist 3.0) sat OUTSIDE the tunnel mouth at the shot start (pill
// z 22 + 3.0 = 25.4 > tunnel end 24) — the tunnel walls vanished (BackSide),
// the grey lab wall + night sky leaked through the mouth, and the big
// emissive end disc (r 1.6) bloomed into a giant ball swallowing the pill.
// Now: lookY 1.6 (pill centred), dist 3.4->3.0 (pulled back), tunnel
// extended to z 10..26 (buildRandom.ts) so the camera stays inside it.
const S5 = toCamFn(pushIn3d((t: number) => [-20, 0, pillZAt(507 + t)], 3.4, 3.0, 153, { azDeg: 0, elevDeg: 5, lookY: 1.6, fov: 50 }), 507, 153);
// S6 — MACRO CU on the toe + table leg, then HARD CUT at f760 to a medium
// of MARCUS seated with sirens around his foot.
// v2 (PERBAIKAN v2): v1 S6a sat ON the sofa (cam z 2.69, y 0.5) looking north
// over the coffee table — the table top filled the frame as a dark disc, the
// rug filled the bottom 2/3, and the toe card (centre y 0.12, bottom y -0.13
// BELOW the rug top y 0.06) was swallowed by the rug horizon; the foot never
// showed. Now: the toe card is raised (centre y 0.32) and the camera stands
// off at dist 3.0->2.6, elev 14°, clearing the sofa backrest, so the foot +
// the drawn table leg + sirens + nerves all read. S6b: camera pulled back
// (dist 4.2->3.6) and the sirens/nerve moved to the floor IN FRONT of the
// sofa (z 1.5-1.8) where MARCUS no longer occludes them.
// v2r3: S6a elev 14°->22° — v2r2's floor sirens (z 1.5) hid behind the sofa
// base (y 0.45) from the low camera; the raised camera sees over the base.
const S6a = toCamFn(pushIn3d([0.15, 0, 0.9], 3.0, 2.6, 2.0, { azDeg: -10, elevDeg: 22, lookY: 0.35, fov: 44 }), 663, 97);
const S6b = toCamFn(pushIn3d([0, 0, 1.8], 4.2, 3.6, 2.5, { azDeg: -12, elevDeg: 12, lookY: 0.7, fov: 48 }), 760, 93);
// S7 — MEDIUM WIDE factory push-in from the south (az 0): the row of 4 COX
// machines + conveyor + red sirens; the ibuprofen pill slides in and jams
// gear 2 at f950 (cast.ts gearFx + jamPillFx). QA STILLS v1: dist 6.5 was too
// far — machines 34% of frame + a third of empty floor; now 5.2->4.6 so the
// two centre machines + the jam fill the frame.
const S7 = toCamFn(pushIn3d([20.75, 0, 18], 5.2, 4.6, 6.0, { azDeg: 0, elevDeg: 8, lookY: 1.2, fov: 52 }), 853, 173);
// S8 — MEDIUM pharmacy: AMARA behind the counter (0,-5), MARCUS standing in
// front at (1.3,-2.5) with his back to camera. QA STILLS v1: dist 4.2 put
// AMARA's head at 9% of frame + the blank counter filled half of it; now
// 2.9->2.5 so her head is ~15% and the shelves read. MARCUS is out of frame
// right (the dialog gate is AMARA + counter + shelves).
const S8 = toCamFn(pushIn3d([0, 0, -5], 2.9, 2.5, 3.3, { azDeg: -5, elevDeg: 4, lookY: 1.45, fov: 46 }), 1026, 110);
// S9 — MEDIUM WIDE split: TWO machines side by side (aspirin-breaks-left,
// ibuprofen-restarts-right); same closer framing as S7 (QA STILLS v1: dist
// 6.0 was too far, same empty-floor problem as S7).
const S9 = toCamFn(pushIn3d([20.75, 0, 18], 5.2, 4.6, 5.0, { azDeg: 0, elevDeg: 8, lookY: 1.2, fov: 52 }), 1136, 166);
// S10 — LOW ANGLE mind space: the big glowing brain on its pedestal
// (-20,1.0), question marks floating, paracetamol pill orbiting; MARCUS
// (back view) watching from the front-right edge, SMALL (~30% of frame).
// v2 (PERBAIKAN v2): v1 MARCUS stood at (-20,3.8), 1.7 m from the camera —
// he filled ~135% of frame height and hid the brain entirely, the side "?"s
// sat outside the 9:16 frame, and the orbit pill hid behind the brain.
// Now: MARCUS is placed at (-19.6,1.5) at scale 0.6 (cast.ts case 10), the
// brain card is smaller (w 2.1, cast.ts brainFx) so it no longer overflows
// the frame, the "?"s moved inside the frame (z 1.3, in front of the brain),
// and the orbit pill is smaller-radius with a phase shift (story.ts orbitAt)
// so it crosses IN FRONT of the brain, centred, at the QA frame f1380.
// v2r2: v2's brain card (w 3.2) was 145% of the 2.2 m frame so it filled the
// whole width, the pedestal (r 0.85, h 1.0) filled the bottom 45% as a black
// slab, and the orbit pill sat at x -21.97 (outside the frame) at f1380.
// v2r3: v2r2's dist 5.0 put the camera at z 5.88 — INSIDE the lab's south
// wall box (z 5.7-6.0) — and all S10 Fx cards (brain, "?"s, orbit pill)
// vanished from the still while the 3D pedestal + MARCUS still rendered.
// Now dist 4.5 (camera z 5.38, clear of the wall) + brain w 1.9.
const S10 = toCamFn(lowAngle([-20, 0, 1.0], 4.5, 0.8, { azDeg: 0, lookY: 1.7, fov: 50, creep: 0.05 }), 1302, 167);
// S11 — CLOSE-UP mind space: spine column + glowing endorphin socket on the
// brain; the dark opioid key slides into the socket (cast.ts socketFx).
// v2 (PERBAIKAN v2): v1 dist 3.0->2.4 gave a 1.23 m-wide frame for a 2.2 m
// card — only a middle slice showed (spine at the left edge, socket cut off
// at the right, key a dark sliver) and 70% of the frame was empty dark
// backdrop. Now: dist 4.6->4.0 (frame ~2.05 m wide), the socket card is
// redrawn smaller (w 1.9) with a curved round-vertebra spine + a glowing
// RING socket with a keyhole (no filled disc — v1 read as an eyeball), and
// the big brain (brainFx) fills the background behind it.
const S11 = toCamFn(pushIn3d([-20, 0, 1.0], 4.6, 4.0, 2.2, { azDeg: 10, elevDeg: 5, lookY: 1.7, fov: 46 }), 1469, 125);
// S12 — MEDIUM stomach interior: the pink wall + golden mucus shield
// (thinning, shieldAt) + small COX machines + dissolving pill.
// v2r2: v2's camera (dist 4.5->3.8, elev 6, lookY 1.0) showed 40% empty pink
// floor at the bottom, only the middle COX machine (the side machines at
// x 18/22 sat outside the 2.1 m frame), and the dissolving pill read as a
// small faint oval at 58% height. Now: dist 4.2->3.6, elev 10, lookY 1.3
// (less floor, machines + pill bigger), side machines moved in to x 19.3/20.7.
const S12 = toCamFn(pushIn3d([20, 0, 1.5], 4.2, 3.6, 4.0, { azDeg: 0, elevDeg: 10, lookY: 1.3, fov: 48 }), 1594, 154);
// S13 — MEDIUM 3/4 living room: MARCUS on the sofa, relieved, then pointing
// at his bandaged toe in the foreground; dist 5.0 -> 4.4, az -20.
const S13 = toCamFn(pushIn3d([0, 0, 2.5], 5.0, 4.4, 4.5, { azDeg: -20, elevDeg: 8, lookY: 1.0, fov: 50 }), 1748, 152);
// S14 — FINALE medium CU push-in to MARCUS (head turned 3/4, smiling, pill
// bottle in his raised hand); the big volume knob on the coffee table turns
// down in sync with "turned down the volume". dist 3.4 -> 2.7, az -8.
const S14 = toCamFn(pushIn3d([0, 0, 2.5], 3.4, 2.7, 6.2, { azDeg: -8, elevDeg: 3, lookY: 1.25, fov: 46 }), 1900, 189);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 88, s: S2 }],
  3: [{ f: 237, s: S3 }],
  4: [{ f: 353, s: S4a }, { f: 430, cut: true, s: S4b }],
  5: [{ f: 507, s: S5 }],
  6: [{ f: 663, s: S6a }, { f: 760, cut: true, s: S6b }],
  7: [{ f: 853, s: S7 }],
  8: [{ f: 1026, s: S8 }],
  9: [{ f: 1136, s: S9 }],
  10: [{ f: 1302, s: S10 }],
  11: [{ f: 1469, s: S11 }],
  12: [{ f: 1594, s: S12 }],
  13: [{ f: 1748, s: S13 }],
  14: [{ f: 1900, s: S14 }],
};

// No impact kick in this video (no explosion — skill TANPA GETAR).
export const kickAt = (_t: number) => 0;
export const camAt = (id: number, f: number): Cam => run(CAMS[id], f);
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
export const focusAt = (id: number, f: number): V3 => camAt(id, f).look;

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
