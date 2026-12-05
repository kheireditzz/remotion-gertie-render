// Entry KHUSUS Pattimura — HANYA komposisi PattimuraEasy (720x1280, 30fps, 1957 frame).
// Dipakai oleh: (1) stills verification lokal (bundle kecil ~1 komposisi, hemat RAM),
// (2) workflow GitHub pattimura-only.yml (render) — BUKAN src/index.ts/Root.tsx,
// karena Root.tsx sedang dipakai agen lain (Video 75) dan meng-import folder yang
// belum tentu ada di repo GitHub (bundle dari Root.tsx bisa GAGAL; keputusan induk).
// JANGAN hapus file ini selama workflow pattimura-only masih dipakai.
import { registerRoot } from "remotion";
import { Composition } from "remotion";
import { PattimuraEasy } from "./videos/pattimura-easy/PattimuraEasy";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PattimuraEasy"
        component={PattimuraEasy}
        durationInFrames={1957}
        fps={30}
        width={720}
        height={1280}
      />
    </>
  );
};

registerRoot(RemotionRoot);
