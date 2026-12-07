// Komposisi UJI KEPALA — Fase 1 Christmas Truce 1914 (perbaikan kepala).
// BUKAN komposisi video final; dipakai hanya untuk render still kepala
// TOMMY + FRITZ (depan + samping, background gelap + terang) dan pasangan
// SEBELUM (toon.ts KapalShort, tanpa perbaikan) vs SESUDAH (toon.ts
// Christmas, sudah diperbaiki) — verifikasi forensik D1/D2/D3/D5/D6/D8.
// Karakter digambar LANGSUNG di canvas 2D (tanpa Three.js, tanpa apply298 —
// yang diperiksa di sini murni toon.ts, bukan overlay 2.98D), skala 3,2,
// pusat kepala di (540, 720). Satu frame statis (frame 0).
// Dipakai oleh scripts/christmas-headtest-stills.mjs.
import { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import * as ToonAfter from "./toon";
import * as ToonBefore from "../kapalshort-merged-easy/toon";

export type HeadTestProps = {
  version: "before" | "after";
  char: "tommy" | "fritz";
  view: "front" | "side";
  bg: "dark" | "light";
  expr: "nervous" | "neutral";
};

// CharDef SCRIPT.md: TOMMY = khaki + peaked cap; FRITZ = field-grey +
// Pickelhaube hitam + kumis. "before" hanya TOMMY (toon KapalShort tidak
// punya peaked/pickelhaube — topi terdekatnya "cap", jalur kode yang sama
// dengan cacat D1/D2/D5/D6/D8).
const TOMMY_AFTER: ToonAfter.Outfit = {
  jacket: "#7C7050", pants: "#6B6046", boots: "#3B2F2F",
  hat: "peaked", cap: "#6B6046", buttons: "#B08D3E", skin: "#FFE0BD",
};
const FRITZ_AFTER: ToonAfter.Outfit = {
  jacket: "#6B7168", pants: "#5A5E55", boots: "#2A2320",
  hat: "pickelhaube", cap: "#1A1A1A", buttons: "#B08D3E", skin: "#FFE0BD",
  moustache: "#4E342E",
};
const TOMMY_BEFORE: ToonBefore.Outfit = {
  jacket: "#7C7050", pants: "#6B6046", boots: "#3B2F2F",
  hat: "cap", cap: "#6B6046", buttons: "#B08D3E", skin: "#FFE0BD",
};

const BG = { dark: "#232030", light: "#f2e8d5" } as const;

const draw = (g: CanvasRenderingContext2D, props: HeadTestProps) => {
  g.fillStyle = BG[props.bg];
  g.fillRect(0, 0, 1080, 1920);
  const k = 3.2;
  g.save();
  // pusat kepala design (300, ~453) -> kanvas (540, 720)
  g.translate(540 - 300 * k, 720 - 453 * k);
  g.scale(k, k);
  if (props.version === "before") {
    const p = new ToonBefore.Pen(g);
    if (props.view === "front") ToonBefore.bodyFront(p, TOMMY_BEFORE, { expr: props.expr, mode: "stand", phase: 0, seed: 7 });
    else ToonBefore.bodySide(p, TOMMY_BEFORE, { expr: props.expr, mode: "stand", phase: 0, seed: 7 });
  } else {
    const p = new ToonAfter.Pen(g);
    const o = props.char === "tommy" ? TOMMY_AFTER : FRITZ_AFTER;
    if (props.view === "front") ToonAfter.bodyFront(p, o, { expr: props.expr, mode: "stand", phase: 0, seed: 7 });
    else ToonAfter.bodySide(p, o, { expr: props.expr, mode: "stand", phase: 0, seed: 7 });
  }
  g.restore();
};

export const ChristmasHeadTest: React.FC<HeadTestProps> = (props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("head-test-draw"));
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    draw(g, props);
    continueRender(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
  return (
    <AbsoluteFill style={{ backgroundColor: BG[props.bg] }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%", display: "block" }} />
    </AbsoluteFill>
  );
};
