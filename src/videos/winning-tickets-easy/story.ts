// Timeline of Video 102 — "He Could Spot Winning Tickets Just by Looking"
// (Ricks Clips #135, True Toon Tales).
// Our version of Ricks Clips "He Could Spot Winning Tickets Just by Looking"
// (https://www.youtube.com/watch?v=DEe0iKH4KIw, 2026-10-25, 1:04).
// Beat + shot order + framing + pacing follow the Ricks pattern (hook mustahil
// -> masalah tokoh -> mekanisme bertingkat -> snap -> luckily-unluckily ->
// penjelasan analogi -> akibat sejarah -> callback + CTA); the script is
// ORIGINAL words, NOT a copy of the original narration. Facts (verified, see
// SCRIPT.md): Mohan Srivastava, Toronto 2003, geological statistician (MIT +
// Stanford), scratched a $3 tic-tac-toe ticket and won $3; the Ontario
// "Tic Tac Toe" ticket shows 8 little boards, 72 visible numbers 1-39;
// the SINGLETON method: numbers appearing exactly once are almost always
// among the hidden numbers; three singletons in a row = ~90% winner (Wired);
// he sorted 20 tickets without scratching one (Wired test: 4 of 6 predicted
// winners hit); he reported it to OLG instead of cashing in; the game was
// pulled within days — the first recall ever started by a customer; prizes
// are printed first (fixed winners per pack), so the prize-placing computer
// left fingerprints on the ticket face; the drill-core analogy is his day
// job (a handful of drill cores -> where the gold is buried).
// RAKA (teen in a navy suit, the story's lead demonstrator) + TOMMY (the
// channel's main host, fedora + olive field jacket + rust scarf) DEMONSTRATE
// the story — Raka is NOT Mohan; the narration names Mohan Srivastava.
// DUO WAJIB (Kondo 7 Des 2026): Tommy + Raka appear in EVERY video; the
// scenes NAME them (Raka says "Tommy" S3/S6, Tommy says "Raka" S4/S8);
// RAKA is the story lead; they DEBATE the fact (4 exchanges: S3 Raka ->
// S4 Tommy -> S6 Raka -> S8 Tommy). Dialog lip-sync 4.2 Hz via talkAt;
// mouth closed otherwise. Raka voice Twenty, Tommy voice Weary Suitcase.
// Vertical 9:16, 720x1280, 30 fps, 2038 frames (67.93 s;
// voice-en-combined.mp3 67.93 s, 282 display words, last word "share."
// f2030-2035; fade f2026-2038).
// THREE sets (no sea, no ships): A. CONVENIENCE STORE interior (0,0) —
// wooden counter, 42-slot lottery ticket dispenser rack on the back wall,
// goods shelves, fridge, window to the street; B. OFFICE interior (30,0) —
// desk, beige CRT computer (2003, downloading), paper stacks, mining map,
// PRIZE LIST board, drill-core samples, mini printer; C. TORONTO STREET
// exterior (60,0) — storefront row, brick houses, layered trees, street
// lamps, 2000s parked cars, MANY pedestrians, CN Tower in the distance.
// Hard cuts between shots. NO visual end card — CTA is VOICE ONLY over the
// closing scene (S15), then a plain fade out.
// Shots timed to words.json (~/cartoon-shorts-10/winning-tickets/voice-en/).
// Camera grammar = REFERENSI Ricks Clips (mostly statis + slow push-in + HARD CUT)
// INSIDE the new 3D camera style (Kondo 6 Des 2026 ~04:03 WIB — FULL AKTIF):
// 3 layers per shot (foreground + midground + background), >=5 angles, no two
// consecutive shots from the same angle, helpers from ./camera3d.ts (vendored
// copy of src/assets/camera/camera3d.ts — the composition is self-contained).
// 2.98D v2 (Kondo 6 Des 2026 ~16:30 WIB, DISETUJUI — standar karakter): every
// character draw is wrapped in apply298 v2 (toon-tommy.ts / toon-raka.ts /
// toon.ts) and the pool key carries `|298`. Seed 7 for Tommy + Raka (the
// approved stills' deterministic faces).
// HERO OBJECT: the Ontario "Tic Tac Toe" scratch ticket (yellow, red
// "TIC TAC TOE" title, YOUR NUMBERS column left, 8 boards 2x4 right, red
// prize box above each board, diagonal singleton 29-24-12 on GAME 3) —
// drawn once here (drawTicketFace) and shared by build.ts (3D texture) +
// cast.ts (Fx cards), so the numbers are ALWAYS the same.
// GOLD GLINTS, NOT WHITE FLASHES: flashAt() is always 0 in this video —
// the singleton glow is a GOLD Fx card (cast.ts), never a white overlay.
//
// WORLD LAYOUT (metres, y=0 floor; cameras stay inside the room they shoot):
// - STORE (0,0): floor x -6..6, z -5..5, ceiling 3.4; counter (x -2.2..2.2,
//   z -1.4..-0.7, top y=1.02); dispenser rack on the back wall (z=-4.9,
//   x -3.6..-1.2, y 1.1..3.0, 42 slots); shelves on the west wall; fridge
//   on the east wall; window on the east wall (x=+6, z 0.5..3.5) with a
//   painted Toronto skyline backdrop (CN Tower) outside.
// - OFFICE (30,0): floor x 25..35, z -4..4, ceiling 3.2; desk (x 28.8..31.2,
//   z -2.0..-1.0, top y=0.78); CRT on the desk (screen faces south);
//   mining map on the north wall; PRIZE LIST board on the west wall;
//   mini printer behind the desk (ticket strip extends in S11).
// - STREET (60,0): road along x (44..78, z -2..2), sidewalks, storefront
//   row on the north side (z=-6.5, middle shop = the convenience store with
//   a big window + interior nook), brick houses on the south side (z=+7),
//   trees, lamps, parked 2000s cars, 12 pedestrians, CN Tower at (60,-50).
//
// 15 SHOT (15 narration segments = 15 shots, storyboard 1:1):
// S1 hook f0-94: LOW ANGLE CU — RAKA BIG (60-70%+) at the store counter,
//   holding the UNSCRATCHED ticket up to the camera (8 boards + numbers
//   readable, 3 singletons glowing gold); TOMMY sceptical behind his
//   shoulder. First subtitle word "He" at f0 (0.5 s = f15).
// S2 f94-289: MEDIUM 3/4 — OFFICE: Raka at the desk, CRT downloading,
//   papers + map + drill cores; he scratches a ticket with a coin, then
//   is startled (won $3 — three dollar bills on the desk).
// S3 f289-417: MEDIUM TWO-SHOT — STORE: Raka shows the ticket to Tommy,
//   pointing at the numbers (prop "write"), confident grin; Tommy frowns.
//   Dialog RAKA (lip-sync).
// S4 f417-536: MEDIUM TWO-SHOT REVERSE — Tommy challenges back, pointing
//   at the ticket (prop "write"), stern; Raka listens, thin smile.
//   Dialog TOMMY (lip-sync).
// S5 f536-679: MACRO — THE TICKET on the counter: 8 boards, 72 numbers;
//   slow push-in; numbers clearly readable.
// S6 f679-822: MEDIUM 3/4 — Raka counts on the ticket, pointing one by
//   one; repeated numbers dim, singletons LIGHT UP gold one by one;
//   Tommy leans in from the side. Dialog RAKA (lip-sync).
// S7 f822-938: MACRO — SINGLETONS light up gold one by one over the silver
//   latex panels; a coin lies beside the ticket; small gold glint.
// S8 f938-1053: MEDIUM TWO-SHOT — Tommy demands proof (prop "chest",
//   hand on chest), Raka grins. Dialog TOMMY (lip-sync).
// S9 f1053-1216: MEDIUM TABLE — Raka sorts a ROW of tickets on the counter
//   into two piles (win/lose); the winning ticket with 3 singletons in a
//   row glows gold; Tommy's eyes go wide (shock).
// S10 f1216-1337: MEDIUM TWO-SHOT — LUCKILY/UNLUCKILY: Raka puts the
//   sorted tickets in an envelope into the mailbox; Tommy nods in
//   agreement; record scratch f1246 + music STOPS (audio-side).
// S11 f1337-1495: MEDIUM OFFICE — EXPLANATION 1: Raka at the desk, stacks
//   of printed tickets + PRIZE LIST board (fixed prizes); the mini printer
//   behind him prints a ticket out.
// S12 f1495-1585: MACRO — the computer screen + a ticket side by side;
//   a light trace (fingerprint) runs from the computer to the ticket numbers.
// S13 f1585-1777: MEDIUM — ANALOGY: Raka holds a drill-core sample with a
//   gold glint; cut to the ticket with gold numbers; mining map + paper
//   stacks on the desk.
// S14 f1777-1912: WIDE HIGH — STREET: the clerk pulls the tic-tac-toe
//   game from the storefront dispenser rack (that slot is now EMPTY);
//   customers watch inside; Toronto street + pedestrians outside.
// S15 f1912-2038: SLOW PUSH-IN CU — Raka + Tommy together at the counter,
//   holding the ticket up together; golden hour through the store window;
//   CTA VOICE over this scene (no UI); fade out f2026-2038.
//
// ANGLE PLAN (camera3d anglePlan):
// S1 low (lowAngle) | S2 medium 3/4 | S3 medium two-shot |
// S4 medium two-shot reverse | S5 macro | S6 medium 3/4 | S7 macro |
// S8 medium two-shot | S9 medium table push-in | S10 medium two-shot |
// S11 medium office | S12 macro | S13 medium | S14 wide high |
// S15 slow push-in CU.
// 10 distinct angles, no two consecutive the same.
//
// RIG CHECK: ticket 8 boards + numbers — BISA (3D card + canvas texture,
// numbers are diegetic prop content, not captions); singleton glow gold —
// BISA (Fx card overlay per number); scratching with a coin — BISA (prop
// "crank" + ticket card + coin card at the hand); pointing — BISA (prop
// "write"); sorting tickets — BISA (ticket Fx cards on the counter, positions
// lerp per frame); mini printer — BISA (box + roller + ticket strip out);
// light trace computer->ticket — BISA (Fx line); lip-sync — BISA (talkAt
// 4.2 Hz, mouth "O" override); dispenser slot empties in S14 — BISA (the
// tic-tac-toe ticket mesh hides from f1777).
import {
  lowAngle, highAngle, pushIn3d, toCamFn,
  anglePlan,
} from "./camera3d";
import type { Beat, AngleChoice } from "./camera3d";

export const FPS = 30;
export const TOTAL = 2038; // 67.93 s; voice ends f2035 ("share."), fade f2026-2038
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
export const RAKA_HOME: [number, number] = [0.5, -2.3];   // RAKA behind the store counter
export const TOMMY_HOME: [number, number] = [-0.6, -0.2]; // TOMMY in front of the counter
export const CLERK_HOME: [number, number] = [3.6, -3.6];  // store clerk (near the fridge)
export const COUNTER_POS: [number, number] = [0, -1.05];  // store counter centre
export const TICKET_POS: [number, number] = [0, -1.05];   // hero ticket lying on the counter
export const DESK_POS: [number, number] = [30, -1.5];     // office desk centre
export const CRT_POS: [number, number] = [29.4, -1.5];    // CRT computer on the desk
export const STORE_POS: [number, number] = [0, 0];        // store set centre
export const OFFICE_POS: [number, number] = [30, 0];      // office set centre
export const STREET_POS: [number, number] = [60, 0];      // street set centre
export const SHOPFRONT_POS: [number, number] = [60, -6.5];// convenience storefront (street)
export const MAILBOX_POS: [number, number] = [1.9, -1.05]; // mailbox on the counter
// compat names (world.ts/cast.ts import some earlier-video names)
export const CAMP: [number, number] = [0, -1.05];
export const CHAIR_POS: [number, number] = [30, -2.9];
export const TENT_POS: [number, number] = [60, -6.5];
export const CALENDAR_POS: [number, number] = [30, -3.9];
export const SURFACE: [number, number] = [60, 0];
export const TEXAS: [number, number] = [60, -50];
export const MOUTH: [number, number] = [0, -1.05];
export const JAKE_HOME: [number, number] = RAKA_HOME;
export const MACHINE_POS: [number, number] = [29.4, -1.5];
export const STOOL_POS: [number, number] = [30, -2.9];
export const FEY_HOME: [number, number] = TOMMY_HOME;
export const BELL_POS: [number, number] = [60, -6.5];
export const CLARK_HOME: [number, number] = CLERK_HOME;
export const MRI_POS: [number, number] = [30, -1.5];
export const MONITOR_POS: [number, number] = [29.4, -1.5];
export const SKINNER_HOME: [number, number] = CLERK_HOME;
export const SKINNER_BOX: [number, number] = [31.8, -3.2];
export const STRIP_POS: [number, number] = [60, -6.5];
export const SCALE_POS: [number, number] = COUNTER_POS;
export const VAULT_POS: [number, number] = TICKET_POS;
export const LENA_POS: [number, number] = TOMMY_HOME;
export const SIFFRE_HOME: [number, number] = RAKA_HOME;
export const TIM_HOME: [number, number] = TOMMY_HOME;

// ---------------- story beats (frames at 30 fps, from words.json) ----------------
// Shot boundaries = segment starts (segments.json): each shot starts exactly
// when its narration segment starts; shot ends where the next segment starts.
export const HOOK_END = 94;    // seg 0 ends ("thing." ends f89)
export const ONE_W = 0;         // "He" — first word, f0 (subtitle < 0.5 s = f15)
export const THING_W = 89;      // "thing." ends f89 (seg 0)
export const TORONTO_W = 94;    // "Toronto," — seg 1 starts
export const DOLLARS_W = 286;   // "dollars." ends f286 (seg 1)
export const RAKA_W = 289;      // "Tommy," — RAKA dialog starts (seg 2, Twenty)
export const WINNER_W = 414;    // "winner." ends f414 (seg 2)
export const TOMMY_W = 417;     // "Raka," — TOMMY dialog starts (seg 3, Weary Suitcase)
export const COATING_W = 533;   // "coating!" ends f533 (seg 3)
export const BUT_W = 536;       // "But" — seg 4 starts
export const THIRTYNINE_W = 676;// "thirty-nine." ends f676 (seg 4)
export const COUNT_W = 679;     // "Count" — RAKA dialog starts (seg 5, Twenty)
export const ONCE_W = 819;      // "once." ends f819 (seg 5)
export const CALLED_W = 822;    // "He" — seg 6 starts (singletons)
export const LATEX_W = 935;     // "latex." ends f935 (seg 6)
export const SO_W = 938;        // "So" — TOMMY dialog starts (seg 7, Weary Suitcase)
export const WINNER2_W = 1050;  // "winner." ends f1050 (seg 7)
export const THREE_W = 1053;    // "Three" — seg 8 starts (sorting)
export const ONE2_W = 1213;     // "one." ends f1213 (seg 8)
export const LUCKILY_W = 1216;  // "Luckily," — seg 9 starts
export const UNLUCKILY_W = 1258;// "Unluckily," — 41.94 s (record scratch f1246, music stops)
export const SCRATCH_W = 1246;  // record scratch 0.4 s before "Unluckily"
export const IT_W = 1334;       // "it." ends f1334 (seg 9)
export const HERE_W = 1337;     // "Here's" — seg 10 starts (explanation)
export const PACK_W = 1492;     // "pack." ends f1492 (seg 10)
export const COMPUTER_W = 1495; // "The" — seg 11 starts (fingerprints)
export const TICKET_W = 1582;   // "ticket." ends f1582 (seg 11)
export const ITS_W = 1585;      // "It's" — seg 12 starts (drill-core analogy)
export const GOLD_W = 1774;     // "gold." ends f1774 (seg 12)
export const WITHIN_W = 1777;   // "Within" — seg 13 starts (recall)
export const CUSTOMER_W = 1909; // "customer." ends f1909 (seg 13)
export const SO2_W = 1912;      // "So" — seg 14 starts (callback + CTA voice)
export const SUBSCRIBE = 2005;  // "subscribe," (66.84 s)
export const SHARE_LAST = 2035; // "share." — last word (67.66-67.82 s)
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
export const EVERY_W = 0; export const COUNT_W2 = 0; export const TWO_MIN = 0; export const ONE_W2 = 0;
export const FIVE_COUNT = 0; export const TOOK_W = 0; export const PHONE_RANG = 0; export const MICHEL_TIM = 0;
export const TEST_OVER = 0; export const THATS_W = 0; export const AUG20_W = 0; export const LOST_W = 0;
export const HALF_W = 0; export const TEN_W = 0; export const TEXAS_W = 0; export const ROCKS_W = 0;
export const LIVES_W = 0; export const DAY_LAST = SHARE_LAST;
// legacy dialog names (cast.ts compat)
export const ONE_MORE_W = RAKA_W; export const THE_ONE_W = WINNER_W; export const LENA_W = TOMMY_W; export const WINNING_W = COATING_W;
export const HE_W = 0; export const STOPPED = THING_W; export const JAKE_W = TORONTO_W; export const ELEVEN_W = 0;
export const PLAYING_W = DOLLARS_W; export const IN1895_W = BUT_W; export const SEEMED_W = THIRTYNINE_W; export const DECIDES_W = COUNT_W;
export const THEATER_W = ONCE_W; export const RIGGED_W = CALLED_W; export const MILLION_W = LATEX_W; export const ALMOST_W = SO_W;
export const DIFF_W = WINNER2_W; export const IN2009_W = THREE_W; export const KEPT_W = ONE2_W; export const TRICK_W = LUCKILY_W;
export const FOREVER_W = IT_W; export const WORST_W = HERE_W; export const HIGH_W = PACK_W; export const LOSING_W = COMPUTER_W;
export const COINS_W = TICKET_W; export const KEEPS_W = ITS_W; export const PLAYING2_W = GOLD_W;

// ---------------- the Ontario "Tic Tac Toe" ticket (ref ontario-tic-tac-toe-ticket.jpg) ----------------
// Yellow ticket, red "TIC TAC TOE" title, YOUR NUMBERS column left (18 numbers),
// 8 boards 2 cols x 4 rows right, red prize box above each board.
// NUMBER DISCIPLINE (the story's mechanism, must be exact): every pool number
// appears EXACTLY 3 times across the 72 board cells; 29, 24, 12 appear EXACTLY
// ONCE (the singletons) — and they sit on the diagonal of GAME 3, so three
// singletons in a row = the winning line.
export const TICKET_BOARDS: number[][] = [
  [5, 17, 3, 8, 21, 13, 14, 6, 19],      // GAME 1 — prize $3
  [2, 10, 15, 4, 16, 22, 7, 11, 23],     // GAME 2 — prize $20
  [29, 8, 17, 5, 24, 13, 14, 21, 12],    // GAME 3 — prize $100 — DIAGONAL 29-24-12
  [3, 19, 9, 20, 25, 1, 18, 2, 10],      // GAME 4 — prize $5
  [4, 15, 6, 16, 7, 22, 11, 23, 20],     // GAME 5 — prize $10
  [9, 25, 1, 18, 3, 19, 2, 10, 5],       // GAME 6 — prize $250
  [4, 15, 6, 16, 7, 22, 11, 23, 8],      // GAME 7 — prize $3
  [9, 25, 1, 18, 20, 13, 14, 21, 17],    // GAME 8 — prize $1,000
];
export const TICKET_PRIZES = ["$3", "$20", "$100", "$5", "$10", "$250", "$3", "$1,000"];
export const YOUR_NUMBERS = [3, 7, 11, 15, 19, 23, 27, 31, 35, 2, 6, 10, 14, 18, 22, 26, 30, 34];
export const SINGLETONS = [29, 24, 12]; // appear exactly once; GAME 3 diagonal (0,0),(1,1),(2,2)
/** draw the ticket face on a canvas context (shared by build.ts 3D texture +
 *  cast.ts Fx cards, so the numbers are always identical). W:H = 512:920.
 *  glow = per-singleton gold amount 0..1 (29, 24, 12 — GAME 3 diagonal). */
export const drawTicketFace = (g: CanvasRenderingContext2D, W: number, H: number, glow: [number, number, number] = [0, 0, 0]) => {
  const sx = W / 512, sy = H / 920;
  g.save();
  g.scale(sx, sy);
  // yellow ticket + red border
  g.fillStyle = "#ffd93b"; g.fillRect(0, 0, 512, 920);
  g.strokeStyle = "#c8352a"; g.lineWidth = 10; g.strokeRect(8, 8, 496, 904);
  g.fillStyle = "#c8352a";
  g.font = "900 58px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("TIC TAC TOE", 256, 52);
  g.font = "700 24px Arial, sans-serif"; g.fillStyle = "#7a1f1a";
  g.fillText("WIN UP TO 8 TIMES", 256, 92);
  // YOUR NUMBERS column (left): 2 cols x 9 rows
  g.fillStyle = "#c8352a"; g.font = "900 22px Arial, sans-serif";
  g.fillText("YOUR", 82, 128); g.fillText("NUMBERS", 82, 152);
  g.font = "700 24px Arial, sans-serif"; g.fillStyle = "#241726";
  for (let i = 0; i < 18; i++) {
    const cx = 48 + (i % 2) * 68, cy = 188 + Math.floor(i / 2) * 34;
    g.fillStyle = "#fff7d6"; g.fillRect(cx - 30, cy - 14, 60, 28);
    g.strokeStyle = "#c8352a"; g.lineWidth = 2; g.strokeRect(cx - 30, cy - 14, 60, 28);
    g.fillStyle = "#241726"; g.fillText(String(YOUR_NUMBERS[i]), cx, cy + 1);
  }
  // 8 boards (right): 2 cols x 4 rows; red prize box above each board
  const bw = 158, bh = 150, gapX = 12, gapY = 14, ox = 168, oy = 122;
  for (let b = 0; b < 8; b++) {
    const bx = ox + (b % 2) * (bw + gapX), by = oy + Math.floor(b / 2) * (bh + gapY);
    // prize box (red)
    g.fillStyle = "#c8352a"; g.fillRect(bx, by, bw, 26);
    g.fillStyle = "#ffffff"; g.font = "900 20px Arial, sans-serif";
    g.fillText("GAME " + (b + 1) + "  " + TICKET_PRIZES[b], bx + bw / 2, by + 14);
    // 3x3 grid
    const cell = 40, gx = bx + 4, gy = by + 30;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const n = TICKET_BOARDS[b][r * 3 + c];
        const cx = gx + c * (cell + 2), cy = gy + r * (cell + 2);
        const si = SINGLETONS.indexOf(n);
        const isSingleton = b === 2 && si >= 0;
        if (isSingleton && glow[si] > 0) {
          // gold glow behind the singleton number
          const gr = g.createRadialGradient(cx + cell / 2, cy + cell / 2, 4, cx + cell / 2, cy + cell / 2, 34);
          gr.addColorStop(0, `rgba(255,215,0,${0.95 * glow[si]})`);
          gr.addColorStop(1, "rgba(255,215,0,0)");
          g.fillStyle = gr; g.fillRect(cx - 12, cy - 12, cell + 24, cell + 24);
          g.fillStyle = "#fff3b0"; g.fillRect(cx, cy, cell, cell);
        } else {
          g.fillStyle = "#fff7d6"; g.fillRect(cx, cy, cell, cell);
        }
        g.strokeStyle = "#8a6a2a"; g.lineWidth = 2; g.strokeRect(cx, cy, cell, cell);
        g.fillStyle = isSingleton && glow[si] > 0 ? "#7a5a00" : "#241726";
        g.font = "900 26px Arial, sans-serif";
        g.fillText(String(n), cx + cell / 2, cy + cell / 2 + 1);
      }
    }
    // silver latex panel under the board (the hidden numbers live here)
    g.fillStyle = "rgba(192,192,200,0.55)";
    g.fillRect(gx, gy + 3 * cell + 6, 3 * cell + 4, 10);
  }
  // barcode + serial at the bottom (diegetic, no words)
  g.fillStyle = "#241726";
  for (let i = 0; i < 40; i++) {
    const bx = 180 + i * 7, bw2 = i % 3 === 0 ? 4 : 2;
    g.fillRect(bx, 868, bw2, 34);
  }
  g.restore();
};

// ---------------- animated world state ----------------
/** NO WHITE FLASHES in this video — the singleton glow is gold Fx (cast.ts).
 *  flashAt stays 0 so the tsx white overlay never shows. */
export const FLASHES: number[] = [];
export const flashAt = (_f: number): number => 0;
export const flashU = flashAt;
export const fogAt = (_f: number): number => 0;
export const gateOpenAt = (_f: number): number => 0;
export const flagDropAt = (_f: number): number => 0;
export const emberAt = (_f: number): number => 0;
export const islandAt = (_i: number, _f: number): number => 0;
/** gold glow per singleton (29, 24, 12 — GAME 3 diagonal), 0..1.
 *  S1: all three ramp in f30-60 (the hook reveal). S6: one by one as Raka
 *  counts (f700 / f740 / f780). S7: one by one over the latex (f830 / f860 /
 *  f890). S9: the winning ticket glows (all three, f1100+). S13: gold numbers
 *  on the ticket (f1650+). S15: gentle gold (0.5) in the golden hour. */
export const singletonGlowAt = (f: number): [number, number, number] => {
  const ramp = (a: number, b: number) => smooth((f - a) / Math.max(1, b - a));
  if (f < 94) return [ramp(30, 60), ramp(30, 60), ramp(30, 60)];
  if (f >= 679 && f < 822) return [ramp(700, 715), ramp(740, 755), ramp(780, 795)];
  if (f >= 822 && f < 938) return [ramp(830, 845), ramp(860, 875), ramp(890, 905)];
  if (f >= 1053 && f < 1216) return [ramp(1100, 1130), ramp(1100, 1130), ramp(1100, 1130)];
  if (f >= 1585 && f < 1777) return [ramp(1650, 1680), ramp(1650, 1680), ramp(1650, 1680)];
  if (f >= 1912) return [0.5, 0.5, 0.5];
  return [0, 0, 0];
};
/** S9 sorting progress 0..1 (tickets slide from the row into win/lose piles). */
export const sortU = (f: number): number => {
  if (f < 1053) return 0;
  if (f >= 1216) return 1;
  return smooth((f - 1053) / 163);
};
/** S10 envelope travel 0..1 (Raka's hand -> mailbox slot). */
export const envelopeAt = (f: number): number => {
  if (f < 1216) return 0;
  if (f >= 1337) return 1;
  return smooth((f - 1240) / 60);
};
/** S11 printer strip 0..1 (a ticket slides out of the mini printer). */
export const printerAt = (f: number): number => {
  if (f < 1337) return 0;
  if (f >= 1495) return 1;
  return smooth((f - 1380) / 80);
};
/** S14: the tic-tac-toe slot in the dispenser rack is EMPTY (game pulled). */
export const emptySlotAt = (f: number): boolean => f >= 1777;
/** S13 drill-core gold glint 0..1. */
export const drillGlowAt = (f: number): number => {
  if (f < 1585 || f >= 1777) return 0;
  return smooth((f - 1620) / 40) * (1 - smooth((f - 1720) / 57));
};
/** CRT download bar 0..1 (S2: the file downloads while Raka waits). */
export const downloadAt = (f: number): number => {
  if (f < 94) return 0;
  if (f >= 289) return 1;
  return smooth((f - 110) / 120);
};
/** warm shop light (the "fire" interface): lamps + window glow burn all video. */
export const fireAt = (f: number): number => 0.85 + 0.15 * Math.sin(f * 0.05);
export const neonAt = fireAt;
/** lip-sync 4.2 Hz: 0 when nobody talks; 0..1 mouth-open amount while the
 *  speaker talks. RAKA S3 f289-414 + S6 f679-819; TOMMY S4 f417-533 + S8 f938-1050. */
export const talkAt = (f: number): number => {
  const talking = (f >= RAKA_W && f < WINNER_W) || (f >= TOMMY_W && f < COATING_W) ||
    (f >= COUNT_W && f < ONCE_W) || (f >= SO_W && f < WINNER2_W);
  if (!talking) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 4.2 * (f / FPS)));
};
export const rakaTalking = (f: number): boolean => (f >= RAKA_W && f < WINNER_W) || (f >= COUNT_W && f < ONCE_W);
export const tommyTalking = (f: number): boolean => (f >= TOMMY_W && f < COATING_W) || (f >= SO_W && f < WINNER2_W);
export const mollyTalking = rakaTalking;
export const jakeTalking = tommyTalking;
export const lenaTalking = rakaTalking;
/** plain fade-out (S15 tail f2026-2038, like Video 88/90/91/92). */
export const fadeAt = (f: number): number => {
  if (f < TOTAL - 12) return 0;
  if (f >= TOTAL) return 1;
  return smooth((f - (TOTAL - 12)) / 12);
};
/** no rain in this video (world.ts interface stubs). */
export const rainAt = (_f: number): number => 0;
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
// RAKA: IN FRONT of the store counter (0.5,-0.2) for the S1 hook (the
// counter hides him from a low camera — stills v1 proved it); behind the
// counter (0.5,-2.7) for the S3/S4 profile debate; (0.5,-2.3) for S6/S8/
// S10; (0.5,-2.0) for S9 only — he steps closer so his hands reach the
// tickets he sorts; behind the office desk (30,-2.6) for S2/S11/S12/S13;
// beside Tommy in S15 (0.0,-2.3). POSITION CHANGES ONLY EXACTLY AT SHOT CUTS.
const RAKA_X: [number, number][] = [
  [0, 0.5], [93, 0.5], [94, 30], [288, 30], [289, 0.5], [1336, 0.5], [1337, 30], [1911, 30], [1912, 0.0], [2038, 0.0],
];
const RAKA_Z: [number, number][] = [
  [0, -0.2], [93, -0.2], [94, -2.6], [288, -2.6], [289, -2.7], [678, -2.7], [679, -2.3], [1052, -2.3], [1053, -2.0], [1215, -2.0], [1216, -2.3], [1336, -2.3], [1337, -2.6], [1911, -2.6], [1912, -2.3], [2038, -2.3],
];
export const rakaAt = (f: number): CharState => ({
  x: lerpKeys(RAKA_X, f), y: 0, z: lerpKeys(RAKA_Z, f), mode: "stand",
});
export const rakaVisible = (f: number): boolean =>
  (f >= 0 && f < 94) || (f >= 94 && f < 289) || (f >= 289 && f < 536) || (f >= 679 && f < 822) ||
  (f >= 938 && f < 1216) || (f >= 1216 && f < 1337) || (f >= 1337 && f < 1777) || (f >= 1912 && f < 2038);
// TOMMY: peeking over Raka's shoulder in S1 (-0.15,-1.2, close beside Raka
// so he is fully in frame, NOT hidden behind him — v1 (-0.35,-1.3) put him
// half off the left edge); profile debate partner in S3/S4
// (0.5,-1.9, 0.8 m south of Raka); leaning in from the east in S6
// (1.3,-1.8); beside Raka behind the counter in S8/S10 (-0.6,-2.3);
// shocked at the counter end in S9 (-0.9,-2.0, stepped closer with Raka);
// beside Raka in S15 (1.0,-2.3).
const TOMMY_X: [number, number][] = [
  [0, -0.15], [93, -0.15], [94, -0.15], [288, -0.15], [289, 0.5], [678, 0.5], [679, 1.3], [937, 1.3],
  [938, -0.6], [1052, -0.6], [1053, -0.9], [1215, -0.9], [1216, -0.6], [1911, -0.6], [1912, 1.0], [2038, 1.0],
];
const TOMMY_Z: [number, number][] = [
  [0, -1.2], [93, -1.2], [94, -1.2], [288, -1.2], [289, -1.9], [678, -1.9], [679, -1.8], [937, -1.8],
  [938, -2.3], [1052, -2.3], [1053, -2.0], [1215, -2.0], [1216, -2.3], [1911, -2.3], [1912, -2.3], [2038, -2.3],
];
export const tommyAt = (f: number): CharState => ({
  x: lerpKeys(TOMMY_X, f), y: 0, z: lerpKeys(TOMMY_Z, f), mode: "stand",
});
export const tommyVisible = (f: number): boolean =>
  (f >= 0 && f < 94) || (f >= 289 && f < 536) || (f >= 679 && f < 822) ||
  (f >= 938 && f < 1053) || (f >= 1053 && f < 1216) || (f >= 1216 && f < 1337) || (f >= 1912 && f < 2038);
// CLERK: in the store (3.6,-3.6) until S13; inside the street storefront
// nook (60,-7.6) in S14, reaching up to pull the game from the rack.
const CLERK_X: [number, number][] = [[0, 3.6], [1776, 3.6], [1777, 60], [2038, 60]];
const CLERK_Z: [number, number][] = [[0, -3.6], [1776, -3.6], [1777, -7.6], [2038, -7.6]];
export const clerkAt = (f: number): CharState => ({
  x: lerpKeys(CLERK_X, f), y: 0, z: lerpKeys(CLERK_Z, f), mode: "stand",
});
export const clerkVisible = (f: number): boolean => (f >= 0 && f < 1337) || (f >= 1777 && f < 1912);
// compat (world.ts/cast.ts import some earlier-video names)
export const rookAt = rakaAt; export const mollyAt = tommyAt; export const bartyAt = clerkAt;
export const rookVisible = rakaVisible; export const mollyVisible = tommyVisible; export const bartyVisible = clerkVisible;
export const jakeAt = rakaAt; export const lenaAt = tommyAt; export const feyAt = rakaAt; export const clarkAt = clerkAt; export const skinnerAt = clerkAt;
export const jakeVisible = rakaVisible; export const lenaVisible = tommyVisible; export const feyVisible = rakaVisible; export const clarkVisible = clerkVisible; export const skinnerVisible = clerkVisible;
export const siffreAt = (f: number): CharState => rakaAt(f);
export const timAt = (f: number): CharState => tommyAt(f);
export const siffreVisible = (f: number): boolean => rakaVisible(f);
export const timVisible = (f: number): boolean => tommyVisible(f);
export const nelsonAt = (f: number): CharState => rakaAt(f);
export const auditorAt = (f: number): CharState => tommyAt(f);
export const leoAt = (f: number): CharState => rakaAt(f);
export const alexAt = (f: number): CharState => tommyAt(f);
export const travelerAt = (f: number): CharState => rakaAt(f);
export const novaAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const novaVisible = (_f: number): boolean => false;
export const repAt = (_f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const copyAt = (f: number): CharState => tommyAt(f);
export const walkerAt = (_i: number, _f: number): CharState => ({ x: 0, y: 0, z: 0, mode: "stand" });
export const walkerPhase = (_i: number, _f: number): number => 0;
export const pattAt = (f: number): CharState => tommyAt(f);
export const pattPhase = (_f: number): number => 0;
export const hammerK = (_f: number): number => 0;
export const STRIKE_FRAMES: number[] = [];
export const SMITH_X = 0; export const SMITH_Z = -2.3;
export const ANVIL_X = 0; export const ANVIL_Z = -1.05;
// store customers (4, whole, watching the counter) + street pedestrians (12).
export const CROWD_N = 16;
export const CUSTOMER_POS: [number, number][] = [[2.8, 0.6], [3.9, 1.6], [-3.4, 1.2], [-2.4, 2.4]];
export const crowdAt_pos = (i: number): [number, number] => {
  if (i < 4) return CUSTOMER_POS[i];
  const k = i - 4;
  const z = k % 2 === 0 ? -3.2 : 3.2; // north / south sidewalk
  return [46 + (k % 6) * 4.6, z];
};
/** pedestrian i walks slowly along the sidewalk during S14 (0.4 m/s). */
export const pedestrianAt = (i: number, f: number): CharState => {
  const [x0, z] = crowdAt_pos(4 + i);
  const dir = i % 2 === 0 ? 1 : -1;
  const dx = f >= 1777 ? dir * 0.4 * ((f - 1777) / FPS) : 0;
  let x = x0 + dx;
  if (x > 78) x -= 32; if (x < 44) x += 32;
  return { x, y: 0, z, mode: "stroll" };
};
/** crowd member i: store customer (i<4) or street pedestrian (i>=4). */
export const crowdPirate = (i: number): boolean => i < 4;
export const crowdSide = (i: number): boolean => i >= 4 && i < 8;
export const crowdCard = (i: number): string => (i % 3 === 0 ? "LOAD" : i % 3 === 1 ? "DUCK" : "CHEER");

// ---------------- shots ----------------
export type Light = "day" | "golden" | "night" | "silver";
export type Crowd = "hook" | "office" | "dialog" | "macro" | "count" | "singleton" | "proof" | "sort" | "envelope" | "explain" | "trace" | "analogy" | "recall" | "finale";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 94, light: "day", crowd: "hook", tau: (t) => t },
  { id: 2, a: 94, b: 289, light: "day", crowd: "office", tau: (t) => t },
  { id: 3, a: 289, b: 417, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 4, a: 417, b: 536, light: "day", crowd: "dialog", tau: (t) => t },
  { id: 5, a: 536, b: 679, light: "day", crowd: "macro", tau: (t) => t },
  { id: 6, a: 679, b: 822, light: "day", crowd: "count", tau: (t) => t },
  { id: 7, a: 822, b: 938, light: "day", crowd: "singleton", tau: (t) => t },
  { id: 8, a: 938, b: 1053, light: "day", crowd: "proof", tau: (t) => t },
  { id: 9, a: 1053, b: 1216, light: "day", crowd: "sort", tau: (t) => t },
  { id: 10, a: 1216, b: 1337, light: "day", crowd: "envelope", tau: (t) => t },
  { id: 11, a: 1337, b: 1495, light: "day", crowd: "explain", tau: (t) => t },
  { id: 12, a: 1495, b: 1585, light: "day", crowd: "trace", tau: (t) => t },
  { id: 13, a: 1585, b: 1777, light: "day", crowd: "analogy", tau: (t) => t },
  { id: 14, a: 1777, b: 1912, light: "day", crowd: "recall", tau: (t) => t },
  { id: 15, a: 1912, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t },
];
/** HARD CUT semua (gaya referensi Ricks Clips): tanpa dissolve. */
export const XFADE: Record<number, number> = {};

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** light is per-FRAME (changes only on cuts): "day" S1-S14; "golden" S15
 *  (golden hour through the store window). */
export const lightAt = (f: number): Light => (f < 1912 ? "day" : "golden");
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------------- angle plan (camera3d — GAYA KAMERA BARU full aktif) ----------------
export const BEATS: Beat[] = [
  { id: 1, kind: "hook" },
  { id: 2, kind: "establishing" },
  { id: 3, kind: "emosi" },
  { id: 4, kind: "emosi" },
  { id: 5, kind: "aksi" },
  { id: 6, kind: "emosi" },
  { id: 7, kind: "aksi" },
  { id: 8, kind: "emosi" },
  { id: 9, kind: "klimaks" },
  { id: 10, kind: "emosi" },
  { id: 11, kind: "emosi" },
  { id: 12, kind: "aksi" },
  { id: 13, kind: "emosi" },
  { id: 14, kind: "klimaks" },
  { id: 15, kind: "penutup" },
];
export const ANGLE_PLAN_AUTO: AngleChoice[] = anglePlan(BEATS);
export const ANGLE_PLAN: { id: number; angle: string; move: string; note: string }[] = [
  { id: 1, angle: "low", move: "lowAngle", note: "hook — RAKA BIG (in FRONT of the counter, 0.5/-0.2) holding the unscratched ticket up, 3 singletons glowing gold, TOMMY sceptical peeking over his shoulder" },
  { id: 2, angle: "medium 3/4", move: "pushIn3d (az -20)", note: "office — Raka at the desk, CRT downloading, papers + map + drill cores; scratches a ticket with a coin, startled (won $3)" },
  { id: 3, angle: "profile two-shot (east)", move: "pushIn3d (az 90)", note: "dialog RAKA (lip-sync) — PROFILE debate face-to-face: Raka (0.5/-2.7) faces south/screen-left, Tommy (0.5/-1.9) faces north/screen-right; both behind the counter" },
  { id: 4, angle: "profile two-shot reverse (west)", move: "pushIn3d (az -90)", note: "dialog TOMMY (lip-sync) — reverse profile: mirrors swap (Raka screen-left, Tommy screen-right); Tommy challenges back, stern; Raka listens" },
  { id: 5, angle: "macro", move: "pushIn3d (elev 55)", note: "macro ticket — 8 boards, 72 numbers on the counter; slow push-in; numbers readable" },
  { id: 6, angle: "medium 3/4", move: "pushIn3d (az -30, elev 26)", note: "count — Raka counts on the ticket, pointing one by one; repeats dim, singletons light up gold; Tommy leans in; HIGH angle (v2) so Raka's upper body + the ticket on the counter show" },
  { id: 7, angle: "macro", move: "pushIn3d (elev 60)", note: "singleton macro — singletons light up gold one by one over the silver latex; coin beside the ticket" },
  { id: 8, angle: "medium two-shot", move: "pushIn3d (az 5, elev 25)", note: "dialog TOMMY (lip-sync) — FRONT two-shot, both behind the counter: Tommy demands proof (hand on chest), Raka grins; HIGH angle (v2) so upper bodies + the ticket on the counter show" },
  { id: 9, angle: "medium table push-in", move: "pushIn3d (elev 50)", note: "sort — STEEP over-the-counter shot so the tickets on the counter read + Raka/Tommy upper bodies show: Raka sorts into win/lose piles; the winner glows gold; Tommy shocked beside Raka behind the counter" },
  { id: 10, angle: "medium two-shot", move: "pushIn3d (az -12, elev 22)", note: "luckily/unluckily — Raka puts the envelope into the mailbox (moved to x 1.0 so it is in frame); Tommy nods; scratch f1246; HIGH angle (v2) so upper bodies + the envelope travel show" },
  { id: 11, angle: "medium office", move: "pushIn3d (az -15)", note: "explain — office: stacks of printed tickets + PRIZE LIST board; mini printer prints a ticket out" },
  { id: 12, angle: "macro", move: "pushIn3d (az -35)", note: "trace — CRT screen + ticket side by side; light trace from the computer to the ticket numbers" },
  { id: 13, angle: "medium", move: "pushIn3d (az 18)", note: "analogy — Raka holds a drill-core sample with a gold glint; mining map + paper stacks" },
  { id: 14, angle: "wide high", move: "highAngle (north, az 180)", note: "recall — Toronto street wide high from NORTH-HIGH looking south (the old south camera was blocked by the south houses): storefront roofs foreground, street + pedestrians + cars midground, brick houses background; clerk pulls the game from the nook rack (slot empty)" },
  { id: 15, angle: "slow push-in CU", move: "pushIn3d (az 8, elev 20, fov 50)", note: "finale — Raka + Tommy together at the counter, holding the ticket up together; golden hour through the window; CTA voice, no UI; HIGH angle (v2) so upper bodies show beside the ticket; pulled back (v3) so both heads fit whole in frame" },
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

// S1 hook — LOW ANGLE CU on RAKA IN FRONT OF THE COUNTER (0.5,-0.2)
// holding the ticket up at chest height (the ticket hangs from his hand at
// shoulder height — the card sits BELOW his chin so his whole face stays
// clear). dist 2.9 m, fov 50 — RAKA ~60% of the frame, ticket + face +
// TOMMY all inside; dispenser racks + shelves behind him, TOMMY sceptical
// peeking over his shoulder (-0.15,-1.2). v1 (dist 2.3, ticket at face
// height) cut the ticket off at the right edge, covered half of Raka's
// face, and cut Tommy off at the left edge — the still gate failed it.
const S1 = toCamFn(lowAngle([0.5, 0, -0.2], 2.9, 0.75, { azDeg: 10, lookY: 1.3, fov: 50, creep: 0.08 }), 0, 94);
// S2 — MEDIUM 3/4 office (az -20): RAKA behind the desk (30,-2.6), CRT
// downloading on the desk, papers + map + drill cores; camera south-west.
const S2 = toCamFn(pushIn3d([30, 0, -2.6], 5.2, 4.6, 6.5, { azDeg: -20, elevDeg: 6, lookY: 1.15, fov: 48 }), 94, 195);
// S3 — PROFILE TWO-SHOT from the EAST (az 90, camera x +4.4, clear of the
// fridge at x 5.3): RAKA (0.5,-2.7) faces south/screen-left, TOMMY
// (0.5,-1.9) faces north/screen-right — face-to-face debate, 0.8 m apart,
// both behind the counter. (v1: south camera + Tommy in front of the
// counter hid Raka completely behind Tommy's back.)
const S3 = toCamFn(pushIn3d([0.5, 0, -2.3], 4.4, 4.1, 3.9, { azDeg: 90, elevDeg: 4, lookY: 1.2, fov: 48 }), 289, 128);
// S4 — PROFILE TWO-SHOT REVERSE from the WEST (az -90, camera x -3.9,
// clear of the west shelves): same pair, mirrors swap — RAKA faces
// south/screen-right, TOMMY faces north/screen-left. Tommy dialog.
const S4 = toCamFn(pushIn3d([0.5, 0, -2.3], 4.4, 4.1, 3.9, { azDeg: -90, elevDeg: 4, lookY: 1.2, fov: 48 }), 417, 119);
// S5 — MACRO on the ticket lying on the counter (target y=1.0, the ticket
// plane; elev 55, looking down at the 8 boards + 72 numbers).
const S5 = toCamFn(pushIn3d([0, 1.0, -1.05], 1.9, 1.6, 4.8, { azDeg: 10, elevDeg: 55, lookY: 0, fov: 44 }), 536, 143);
// S6 — MEDIUM 3/4 (az -30, elev 26): RAKA counting on the ticket at the
// counter; TOMMY leans in from the east side (1.7,-0.5). v2 raised the
// elevation (was 8): at eye level the counter hid RAKA's body — only his
// head showed above the wood (same defect as S9 v1). The high angle shows
// his shoulders + the ticket flat on the counter.
const S6 = toCamFn(pushIn3d([0.3, 0, -1.6], 4.0, 3.7, 4.8, { azDeg: -30, elevDeg: 26, lookY: 1.1, fov: 48 }), 679, 143);
// S7 — MACRO singleton (tighter than S5, elev 60, az -8): the three
// singletons light up gold one by one; the coin lies beside the ticket.
const S7 = toCamFn(pushIn3d([0, 1.0, -1.05], 1.4, 1.2, 3.9, { azDeg: -8, elevDeg: 60, lookY: 0, fov: 44 }), 822, 116);
// S8 — FRONT TWO-SHOT (az 5, elev 25): both behind the counter, TOMMY
// (-0.6,-2.3) demands proof (prop "chest"), RAKA (0.5,-2.3) grins. v2
// raised the elevation (was 5): at eye level the counter hid both bodies
// — only the two heads peeked over the wood, same defect as S9 v1. The
// high angle shows shoulders + chest + the hero ticket on the counter.
const S8 = toCamFn(pushIn3d([0, 0, -2.3], 4.0, 3.7, 4.4, { azDeg: 5, elevDeg: 25, lookY: 1.1, fov: 50 }), 938, 115);
// S9 — STEEP OVER-THE-COUNTER TABLE SHOT (elev 50, dist 3.6 -> 3.2, fov 56):
// the camera looks DOWN at the counter top so the sorting tickets lie flat
// and readable and RAKA + TOMMY's upper bodies show above the counter's far
// edge. v1 (elev 26, dist 5.0) was a shallow graze: the counter filled 75%
// of the frame, the tickets were a tiny unreadable band, and only the two
// heads peeked over the wood — the still gate failed it badly. The steep
// angle is the same geometry as the S5/S7 macros (which read perfectly).
const S9 = toCamFn(pushIn3d([0, 1.0, -1.05], 3.6, 3.2, 5.0, { azDeg: 0, elevDeg: 50, lookY: 0, fov: 56 }), 1053, 163);
// S10 — MEDIUM TWO-SHOT (az -12, elev 22): RAKA puts the envelope into
// the mailbox on the counter; TOMMY nods in agreement. v2 raised the
// elevation (was 5): same counter-hiding-bodies defect as S8 v1 — only
// heads showed. The high angle shows upper bodies + the envelope's travel
// to the mailbox slot above the counter top.
const S10 = toCamFn(pushIn3d([0, 0, -1.2], 3.9, 3.7, 4.0, { azDeg: -12, elevDeg: 22, lookY: 1.1, fov: 46 }), 1216, 121);
// S11 — MEDIUM OFFICE (az -15): RAKA at the desk, stacks of printed
// tickets + PRIZE LIST board on the west wall; mini printer behind the desk.
const S11 = toCamFn(pushIn3d([30, 0, -2.0], 5.4, 4.8, 5.3, { azDeg: -15, elevDeg: 6, lookY: 1.15, fov: 48 }), 1337, 158);
// S12 — MACRO CRT + ticket (az -35): the beige CRT screen (download bar)
// and a ticket side by side on the desk; the light trace runs between them.
const S12 = toCamFn(pushIn3d([29.8, 1.1, -1.45], 1.8, 1.5, 3.0, { azDeg: -35, elevDeg: 10, lookY: 0, fov: 44 }), 1495, 90);
// S13 — MEDIUM office (az 18): RAKA holds the drill-core sample up, gold
// glint; mining map + paper stacks on the desk behind him.
const S13 = toCamFn(pushIn3d([30, 0, -2.2], 4.6, 4.0, 6.4, { azDeg: 18, elevDeg: 5, lookY: 1.2, fov: 46 }), 1585, 192);
// S14 — WIDE HIGH over the Toronto street from NORTH-HIGH (az 180:
// camera (60,14,-16), 9.5 m north of the storefronts, looking south-down
// at the street). v1 put the camera SOUTH (60,13,19.5) and the south houses
// blocked the whole street — only a brick wall + roof filled the frame.
const S14 = toCamFn(highAngle([60, 0, 0], 16, 14, { azDeg: 180, lookY: 1.0, fov: 55, creep: 0.03 }), 1777, 135);
// S15 — FINALE slow push-in CU to RAKA + TOMMY together behind the counter
// (0.0/-2.3 and 1.0/-2.3), holding the ticket up together; golden hour
// through the store window; fade out f2026-2038. v2 raised the elevation
// (was 3): at eye level the counter hid both bodies — only heads showed
// (same defect as S8 v1). The high angle shows upper bodies beside the
// held-up ticket. v3 pulled the camera back (dist 3.5 -> 3.2, fov 50):
// at dist 2.6/fov 46 the two heads + the ticket (115% of the frame width)
// were CUT at both side edges — Raka ~28% left, Tommy ~37% right.
const S15 = toCamFn(pushIn3d([0.5, 0, -2.3], 3.5, 3.2, 4.2, { azDeg: 8, elevDeg: 20, lookY: 1.25, fov: 50 }), 1912, 126);

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1 }],
  2: [{ f: 94, s: S2 }],
  3: [{ f: 289, s: S3 }],
  4: [{ f: 417, s: S4 }],
  5: [{ f: 536, s: S5 }],
  6: [{ f: 679, s: S6 }],
  7: [{ f: 822, s: S7 }],
  8: [{ f: 938, s: S8 }],
  9: [{ f: 1053, s: S9 }],
  10: [{ f: 1216, s: S10 }],
  11: [{ f: 1337, s: S11 }],
  12: [{ f: 1495, s: S12 }],
  13: [{ f: 1585, s: S13 }],
  14: [{ f: 1777, s: S14 }],
  15: [{ f: 1912, s: S15 }],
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
