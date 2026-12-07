// Winning Tickets (Video 102) — the world builder lives in build.ts
// (buildWinningTickets: store + office + Toronto street). This file is a
// thin re-export so world.ts (and any older import) keeps compiling.
export { buildWinningTickets, buildScientist, buildRandomNumbers } from "./build";
export type { WinningTicketsSet, ScientistSet, RandomSet } from "./build";
