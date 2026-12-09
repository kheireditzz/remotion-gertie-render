import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Video UGC Konten.com — Preset B Kinetic Typography, diadaptasi:
// latar TERANG (brief melarang background hitam), tanpa voice AI,
// teks kinetic + musik original, mockup app dibuat sendiri dari
// konten nyata halaman konten.com (bukan screenshot campaign/brief).
// Safe area TikTok: atas 220px, bawah 380px, samping 60px —
// semua teks penting berada di y 230..1540, x 60..1020.

const FONT = "Montserrat, 'DejaVu Sans', sans-serif";
const INK = "#16130E";
const CREAM = "#FFF6E9";
const YELLOW = "#FFC700";
const MAGENTA = "#D61C7A";
const BLUE = "#2B3FE0";
const GREEN = "#009E60";
const ORANGE = "#F2620F";

type Line = {
  text: string;
  color: string;
  size: number;
  delay: number; // frames after scene start
  bg?: string; // highlight bar behind text
};

const pop = (frame: number, start: number, fps: number) =>
  spring({frame: frame - start, fps, config: {damping: 13, stiffness: 220}});

const fade = (f: number, dur: number) =>
  Math.min(
    interpolate(f, [0, 6], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
    interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})
  );

const Stack: React.FC<{lines: Line[]; frame: number; fps: number; top: number}> = ({
  lines,
  frame,
  fps,
  top,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      right: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      lineHeight: 1.02,
    }}
  >
    {lines.map((l, i) => {
      const p = pop(frame, l.delay, fps);
      const show = frame >= l.delay;
      return (
        <div
          key={i}
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: l.size,
            color: l.color,
            letterSpacing: -2,
            background: l.bg ?? "transparent",
            padding: l.bg ? "6px 26px" : 0,
            borderRadius: l.bg ? 16 : 0,
            opacity: show ? interpolate(p, [0, 1], [0, 1]) : 0,
            transform: `scale(${interpolate(p, [0, 1], [0.55, 1])}) translateY(${interpolate(
              p,
              [0, 1],
              [36, 0]
            )}px) rotate(${interpolate(p, [0, 1], [-3, 0])}deg)`,
            textShadow: "0 6px 0 rgba(22,19,14,0.12)",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          {l.text}
        </div>
      );
    })}
  </div>
);

const Caption: React.FC<{text: string; frame: number; fps: number; delay: number; top: number; color?: string}> = ({
  text,
  frame,
  fps,
  delay,
  top,
  color = INK,
}) => {
  const p = pop(frame, delay, fps);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 60,
        right: 60,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 46,
        color,
        opacity: frame >= delay ? interpolate(p, [0, 1], [0, 1]) : 0,
        transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
      }}
    >
      {text}
    </div>
  );
};

const Phone: React.FC<{children: React.ReactNode; frame: number; fps: number; delay: number}> = ({
  children,
  frame,
  fps,
  delay,
}) => {
  const p = pop(frame, delay, fps);
  return (
    <div
      style={{
        position: "absolute",
        top: 370,
        left: 240,
        width: 600,
        height: 980,
        background: "#FFFFFF",
        borderRadius: 54,
        boxShadow: "0 30px 80px rgba(22,19,14,0.28)",
        border: "10px solid #16130E",
        overflow: "hidden",
        opacity: frame >= delay ? interpolate(p, [0, 1], [0, 1]) : 0,
        transform: `scale(${interpolate(p, [0, 1], [0.92, 1])}) translateY(${interpolate(
          p,
          [0, 1],
          [40, 0]
        )}px)`,
      }}
    >
      <div
        style={{
          height: 96,
          background: "#16130E",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 30px",
        }}
      >
        <Img src={staticFile("logo-black.png")} style={{height: 44, filter: "invert(1)"}} />
      </div>
      <div style={{padding: "26px 28px"}}>{children}</div>
    </div>
  );
};

const Chip: React.FC<{text: string; bg: string; color?: string}> = ({text, bg, color = "#fff"}) => (
  <span
    style={{
      display: "inline-block",
      background: bg,
      color,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 34,
      padding: "10px 22px",
      borderRadius: 999,
      margin: "4px 6px",
    }}
  >
    {text}
  </span>
);

const Stars: React.FC<{frame: number; fps: number; start: number}> = ({frame, fps, start}) => (
  <div
    style={{
      position: "absolute",
      top: 560,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      gap: 12,
    }}
  >
    {[0, 1, 2, 3, 4].map((i) => {
      const p = pop(frame, start + i * 9, fps);
      const filled = frame >= start + i * 9;
      return (
        <span
          key={i}
          style={{
            fontFamily: "'DejaVu Sans', sans-serif",
            fontSize: 150,
            color: filled ? "#FFB800" : "#E8E0D2",
            opacity: filled ? interpolate(p, [0, 1], [0, 1]) : 0.9,
            transform: `scale(${interpolate(p, [0, 1], [0.4, 1])}) rotate(${interpolate(
              p,
              [0, 1],
              [-24, 0]
            )}deg)`,
            textShadow: filled ? "0 8px 0 rgba(22,19,14,0.15)" : "none",
            display: "inline-block",
          }}
        >
          ★
        </span>
      );
    })}
  </div>
);

const Scene: React.FC<{
  frame: number;
  dur: number;
  bg: string;
  children: React.ReactNode;
}> = ({frame, dur, bg, children}) => (
  <AbsoluteFill style={{background: bg, opacity: fade(frame, dur), fontFamily: FONT}}>
    {children}
  </AbsoluteFill>
);

export const KontenVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Scene 1 — HOOK 0-3 dtk
  if (frame < 90) {
    const f = frame;
    return (
      <AbsoluteFill style={{background: YELLOW, fontFamily: FONT}}>
        <Stack
          frame={f}
          fps={fps}
          top={480}
          lines={[
            {text: "BERHENTI", color: INK, size: 168, delay: 2},
            {text: "SCROLL!", color: MAGENTA, size: 205, delay: 10},
          ]}
        />
        <Caption text="Cuan dari rumah? Ini caranya." frame={f} fps={fps} delay={22} top={1080} />
        <div
          style={{
            position: "absolute",
            bottom: 420,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 40,
            color: INK,
            opacity: interpolate(f, [40, 55], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
          }}
        >
          ▼ tonton sampai habis
        </div>
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </AbsoluteFill>
    );
  }

  // Scene 2 — Narasi wajib 1 (3-9 dtk)
  if (frame < 270) {
    const f = frame - 90;
    return (
      <Scene frame={f} dur={180} bg={CREAM}>
        <Stack
          frame={f}
          fps={fps}
          top={430}
          lines={[
            {text: "CLIPPING", color: INK, size: 165, delay: 2},
            {text: "BISA", color: GREEN, size: 210, delay: 14},
            {text: "INCOME", color: MAGENTA, size: 185, delay: 28},
            {text: "DUA DIGIT", color: BLUE, size: 160, delay: 42},
            {text: "DARI RUMAH", color: INK, size: 130, delay: 56, bg: YELLOW},
          ]}
        />
        <Caption text="Bukan janji manis — ini review jujur." frame={f} fps={fps} delay={80} top={1330} />
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 3 — Tampilan app (9-16 dtk)
  if (frame < 480) {
    const f = frame - 270;
    return (
      <Scene frame={f} dur={210} bg="#EAF6F1">
        <Stack
          frame={f}
          fps={fps}
          top={250}
          lines={[{text: "APLIKASI KONTEN.COM", color: GREEN, size: 72, delay: 2}]}
        />
        <Phone frame={f} fps={fps} delay={22}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: INK}}>
            Campaign untuk kamu
          </div>
          <div
            style={{
              marginTop: 22,
              background: "#FFF6E9",
              borderRadius: 28,
              padding: "26px 24px",
              border: "3px solid #16130E",
            }}
          >
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 42, color: INK, lineHeight: 1.1}}>
              UGC Aplikasi
              <br />
              Konten.com
            </div>
            <div style={{marginTop: 14}}>
              <Chip text="Quantity" bg={BLUE} />
              <Chip text="TikTok + IG" bg={ORANGE} />
            </div>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: GREEN, marginTop: 18}}>
              Rp10.000 / video
            </div>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#555", marginTop: 8}}>
              Maks 1 video / clipper
            </div>
            <div style={{marginTop: 18}}>
              <Chip text="✓ Joined" bg={GREEN} />
            </div>
          </div>
          <div
            style={{
              marginTop: 22,
              background: "#EAF6F1",
              borderRadius: 28,
              padding: "22px 24px",
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 36,
              color: INK,
            }}
          >
            Budget tersisa 48% — masih banyak slot
          </div>
        </Phone>
        <Caption text="Pilih campaign, buat video, submit." frame={f} fps={fps} delay={70} top={1440} />
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 4 — Narasi wajib 2: view ditrack, payout auto-claim (16-23 dtk)
  if (frame < 690) {
    const f = frame - 480;
    const bars = [0.5, 0.8, 0.62, 0.95, 0.75, 1.0, 0.85];
    return (
      <Scene frame={f} dur={210} bg={CREAM}>
        <Stack
          frame={f}
          fps={fps}
          top={280}
          lines={[
            {text: "VIEW DITRACK", color: INK, size: 120, delay: 2},
            {text: "OTOMATIS", color: BLUE, size: 150, delay: 14},
            {text: "PAYOUT", color: INK, size: 120, delay: 30},
            {text: "AUTO-CLAIM", color: GREEN, size: 135, delay: 44},
          ]}
        />
        <div
          style={{
            position: "absolute",
            top: 960,
            left: 140,
            right: 140,
            height: 300,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: 22,
          }}
        >
          {bars.map((h, i) => {
            const p = pop(f, 60 + i * 7, fps);
            return (
              <div
                key={i}
                style={{
                  width: 84,
                  height: 280 * h * interpolate(p, [0, 1], [0.15, 1]),
                  background: i % 2 ? BLUE : MAGENTA,
                  borderRadius: 18,
                  opacity: f >= 60 + i * 7 ? 1 : 0,
                }}
              />
            );
          })}
        </div>
        <Caption text="Nggak perlu hitung manual lagi." frame={f} fps={fps} delay={110} top={1330} />
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 5 — 3 langkah (23-30 dtk)
  if (frame < 900) {
    const f = frame - 690;
    const steps = [
      {n: "1", t: "DAFTAR JADI CLIPPER", c: BLUE},
      {n: "2", t: "BUAT VIDEO 60 DETIK", c: MAGENTA},
      {n: "3", t: "PAYOUT CAIR KE DANA", c: GREEN},
    ];
    return (
      <Scene frame={f} dur={210} bg="#FFF1D6">
        <Stack
          frame={f}
          fps={fps}
          top={270}
          lines={[{text: "CARANYA GAMPANG", color: INK, size: 110, delay: 2}]}
        />
        <div
          style={{
            position: "absolute",
            top: 520,
            left: 90,
            right: 90,
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          {steps.map((s, i) => {
            const p = pop(f, 18 + i * 22, fps);
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  background: "#fff",
                  borderRadius: 30,
                  border: "4px solid #16130E",
                  padding: "30px 32px",
                  boxShadow: "0 14px 0 rgba(22,19,14,0.12)",
                  opacity: f >= 18 + i * 22 ? interpolate(p, [0, 1], [0, 1]) : 0,
                  transform: `translateX(${interpolate(p, [0, 1], [60, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 999,
                    background: s.c,
                    color: "#fff",
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 56,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {s.n}
                </div>
                <div
                  style={{
                    marginLeft: 28,
                    fontFamily: FONT,
                    fontWeight: 900,
                    fontSize: 52,
                    color: INK,
                    lineHeight: 1.05,
                  }}
                >
                  {s.t}
                </div>
              </div>
            );
          })}
        </div>
        <Caption text="Semua dari HP, semua dari rumah." frame={f} fps={fps} delay={110} top={1330} />
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 6 — Rating bintang 5 (30-37 dtk)
  if (frame < 1110) {
    const f = frame - 900;
    return (
      <Scene frame={f} dur={210} bg={CREAM}>
        <Stack
          frame={f}
          fps={fps}
          top={300}
          lines={[
            {text: "RATING", color: INK, size: 140, delay: 2},
            {text: "BINTANG 5", color: ORANGE, size: 165, delay: 14},
          ]}
        />
        <Stars frame={f} fps={fps} start={30} />
        <Caption text="Review jujur aplikasinya, bintang lima." frame={f} fps={fps} delay={60} top={900} />
        <div
          style={{
            position: "absolute",
            top: 1080,
            left: 90,
            right: 90,
            background: "#fff",
            borderRadius: 30,
            border: "4px solid #16130E",
            padding: "28px 32px",
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 42,
            color: INK,
            opacity: interpolate(f, [70, 85], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
          }}
        >
          ⭐⭐⭐⭐⭐ — gampang dipakai, dashboard jelas
        </div>
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 7 — Review jujur: yang disuka (37-44 dtk)
  if (frame < 1320) {
    const f = frame - 1110;
    return (
      <Scene frame={f} dur={210} bg="#EAF6F1">
        <Stack
          frame={f}
          fps={fps}
          top={280}
          lines={[
            {text: "BUKAN JANJI", color: INK, size: 125, delay: 2},
            {text: "MANIS", color: MAGENTA, size: 165, delay: 14},
            {text: "INI PENGALAMAN", color: INK, size: 100, delay: 30},
            {text: "PRIBADI", color: BLUE, size: 150, delay: 44},
          ]}
        />
        <div
          style={{
            position: "absolute",
            top: 1060,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            padding: "0 70px",
          }}
        >
          {["Dashboard gampang", "Banyak campaign", "Payout auto-claim"].map((c, i) => {
            const p = pop(f, 70 + i * 14, fps);
            return (
              <span
                key={i}
                style={{
                  background: "#fff",
                  border: "3px solid #16130E",
                  borderRadius: 999,
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 40,
                  color: INK,
                  padding: "16px 30px",
                  margin: 10,
                  opacity: f >= 70 + i * 14 ? interpolate(p, [0, 1], [0, 1]) : 0,
                  transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
                }}
              >
                ✓ {c}
              </span>
            );
          })}
        </div>
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 8 — Recap (44-52 dtk)
  if (frame < 1560) {
    const f = frame - 1320;
    return (
      <Scene frame={f} dur={240} bg={CREAM}>
        <Stack
          frame={f}
          fps={fps}
          top={420}
          lines={[
            {text: "DARI RUMAH", color: INK, size: 150, delay: 2},
            {text: "DARI HP", color: GREEN, size: 170, delay: 20},
            {text: "KAPAN SAJA", color: MAGENTA, size: 150, delay: 38},
          ]}
        />
        <div
          style={{
            position: "absolute",
            top: 1150,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: interpolate(f, [70, 85], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
          }}
        >
          <Img src={staticFile("logo-colored.png")} style={{width: 520}} />
        </div>
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
      </Scene>
    );
  }

  // Scene 9 — CTA (52-60 dtk)
  const f = frame - 1560;
  return (
    <Scene frame={f} dur={240} bg={YELLOW}>
      <Stack
        frame={f}
        fps={fps}
        top={330}
        lines={[
          {text: "DAFTAR JADI", color: INK, size: 130, delay: 2},
          {text: "CLIPPER", color: MAGENTA, size: 210, delay: 14},
          {text: "DI KONTEN.COM", color: INK, size: 115, delay: 28},
        ]}
      />
      <div
        style={{
          position: "absolute",
          top: 1060,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
          opacity: interpolate(f, [50, 65], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
        }}
      >
        <div
          style={{
            background: INK,
            color: "#fff",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 64,
            padding: "20px 52px",
            borderRadius: 999,
          }}
        >
          LINK DI BIO
        </div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: BLUE}}>
          konten.com/download
        </div>
        <Img src={staticFile("logo-black.png")} style={{width: 480, marginTop: 10}} />
      </div>
      <Audio src={staticFile("audio/bgm.mp3")} volume={0.12} />
    </Scene>
  );
};
