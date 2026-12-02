import React from "react";
import { Composition } from "remotion";
import { BridgeShort } from "./videos/bridge/Bridge";
import { FPS, TOTAL } from "./videos/bridge/story";
import { MolassesShort } from "./videos/molasses/Molasses";
import { FPS as MFPS, TOTAL as MTOTAL } from "./videos/molasses/story";
import { MolassesVertical } from "./videos/molasses-vertical/Molasses";
import { FPS as VFPS, TOTAL as VTOTAL } from "./videos/molasses-vertical/story";
import { MolassesVerticalEasy } from "./videos/molasses-easy/MolassesEasy";
import { FPS as VEFPS, TOTAL as VETOTAL } from "./videos/molasses-easy/story";
import { GertieShort } from "./videos/gertie/Gertie";
import { FPS as GFPS, TOTAL as GTOTAL } from "./videos/gertie/story";
import { StHelensShort } from "./videos/st-helens/StHelens";
import { FPS as SFPS, TOTAL as STOTAL } from "./videos/st-helens/story";
import { WrightShort } from "./videos/wright-brothers/Wright";
import { FPS as WFPS, TOTAL as WTOTAL } from "./videos/wright-brothers/story";
import { Apollo13Short } from "./videos/apollo-13/Apollo13";
import { FPS as A13FPS, TOTAL as A13TOTAL } from "./videos/apollo-13/story";
import { NiagaraShort } from "./videos/niagara-barrel/Niagara";
import { FPS as NFPS, TOTAL as NTOTAL } from "./videos/niagara-barrel/story";
import { NiagaraEasy } from "./videos/niagara-easy/NiagaraEasy";
import { FPS as NEFPS, TOTAL as NETOTAL } from "./videos/niagara-easy/story";
import { NiagaraEasy480 } from "./videos/niagara-easy480/NiagaraEasy480";
import { FPS as NE480FPS, TOTAL as NE480TOTAL } from "./videos/niagara-easy480/story";
import { HudsonShort } from "./videos/hudson/Hudson";
import { FPS as HFPS, TOTAL as HTOTAL } from "./videos/hudson/story";
import { ChicagoShort } from "./videos/chicago-fire/Chicago";
import { FPS as CFPS, TOTAL as CTOTAL } from "./videos/chicago-fire/story";
import { Apollo11Short } from "./videos/apollo-11/Apollo11";
import { FPS as A11FPS, TOTAL as A11TOTAL } from "./videos/apollo-11/story";
import { HindenburgShort } from "./videos/hindenburg/Hindenburg";
import { FPS as HBFPS, TOTAL as HBTOTAL } from "./videos/hindenburg/story";
import { AlaskaShort } from "./videos/alaska-quake/Alaska";
import { FPS as AKFPS, TOTAL as AKTOTAL } from "./videos/alaska-quake/story";
import { GertieEasy } from "./videos/gertie-easy/GertieEasy";
import { FPS as GEFPS, TOTAL as GETOTAL } from "./videos/gertie-easy/story";
import { StHelensEasy } from "./videos/st-helens-easy/StHelensEasy";
import { FPS as SEFPS, TOTAL as SETOTAL } from "./videos/st-helens-easy/story";
import { Apollo13Easy } from "./videos/apollo-13-easy/Apollo13Easy";
import { FPS as A13EFPS, TOTAL as A13ETOTAL } from "./videos/apollo-13-easy/story";
import { Apollo11Easy } from "./videos/apollo-11-easy/Apollo11Easy";
import { FPS as A11EFPS, TOTAL as A11ETOTAL } from "./videos/apollo-11-easy/story";
import { WrightEasy } from "./videos/wright-brothers-easy/WrightEasy";
import { FPS as WEFPS, TOTAL as WETOTAL } from "./videos/wright-brothers-easy/story";
import { HudsonEasy } from "./videos/hudson-easy/HudsonEasy";
import { FPS as HEFPS, TOTAL as HETOTAL } from "./videos/hudson-easy/story";
import { HindenburgEasy } from "./videos/hindenburg-easy/HindenburgEasy";
import { FPS as HBEFPS, TOTAL as HBETOTAL } from "./videos/hindenburg-easy/story";
import { AlaskaEasy } from "./videos/alaska-quake-easy/AlaskaEasy";
import { FPS as AKEFPS, TOTAL as AKETOTAL } from "./videos/alaska-quake-easy/story";
import { ChicagoEasy } from "./videos/chicago-fire-easy/ChicagoEasy";
import { FPS as CEFPS, TOTAL as CETOTAL } from "./videos/chicago-fire-easy/story";
import { TreeRoadEasy } from "./videos/tree-road-easy/TreeRoadEasy";
import { FPS as TREFFPS, TOTAL as TRETOTAL } from "./videos/tree-road-easy/story";
import { MeatShowerEasy } from "./videos/meat-shower-easy/MeatShowerEasy";
import { FPS as MSEFPS, TOTAL as MSETOTAL } from "./videos/meat-shower-easy/story";
import { WinchesterEasy } from "./videos/winchester-easy/WinchesterEasy";
import { FPS as WNEFPS, TOTAL as WNETOTAL } from "./videos/winchester-easy/story";
import { DBCooperEasy } from "./videos/db-cooper-easy/DBCooperEasy";
import { FPS as DBEFPS, TOTAL as DBETOTAL } from "./videos/db-cooper-easy/story";
import { IceCreamEasy } from "./videos/ice-cream-easy/IceCreamEasy";
import { FPS as ICEFPS, TOTAL as ICETOTAL } from "./videos/ice-cream-easy/story";
import { VasaEasy } from "./videos/vasa-easy/VasaEasy";
import { FPS as VASAFPS, TOTAL as VASATOTAL } from "./videos/vasa-easy/story";
import { TunguskaEasy } from "./videos/tunguska-easy/TunguskaEasy";
import { FPS as TUNGUSKAFPS, TOTAL as TUNGUSKATOTAL } from "./videos/tunguska-easy/story";
import { BeerFloodEasy } from "./videos/beer-flood-easy/BeerFloodEasy";
import { FPS as BFFPS, TOTAL as BFTOTAL } from "./videos/beer-flood-easy/story";
import { EmuWarEasy } from "./videos/emu-war-easy/EmuWarEasy";
import { FPS as EMUFPS, TOTAL as EMUTOTAL } from "./videos/emu-war-easy/story";
import { RoswellEasy } from "./videos/roswell-easy/RoswellEasy";
import { FPS as ROSFPS, TOTAL as ROSTOTAL } from "./videos/roswell-easy/story";
import { LustigLong } from "./videos/lustig-long/LustigLong";
import { FPS as LUSTIGFPS, TOTAL as LUSTIGTOTAL } from "./videos/lustig-long/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BridgeShort"
        component={BridgeShort}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="MolassesShort"
        component={MolassesShort}
        durationInFrames={MTOTAL}
        fps={MFPS}
        width={1920}
        height={1080}
      />
      {/* MolassesVertical: 9:16 version for YouTube Shorts (1080x1920, 30 fps, same 8734 frames, same voice
          and mix). Cameras reframed for vertical in src/videos/molasses-vertical/story.ts — NOT a crop.
          Delivered as 3 episodes: Ep1 f 0-2985, Ep2 f 2986-5865, Ep3 f 5866-8733. */}
      <Composition
        id="GertieShort"
        component={GertieShort}
        durationInFrames={GTOTAL}
        fps={GFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StHelensShort"
        component={StHelensShort}
        durationInFrames={STOTAL}
        fps={SFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="WrightShort"
        component={WrightShort}
        durationInFrames={WTOTAL}
        fps={WFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Apollo13Short"
        component={Apollo13Short}
        durationInFrames={A13TOTAL}
        fps={A13FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="NiagaraShort"
        component={NiagaraShort}
        durationInFrames={NTOTAL}
        fps={NFPS}
        width={1080}
        height={1920}
      />
      {/* NiagaraEasy: EASY-RENDER version (720x1280, 30 fps, 1748 frames = 58.27 s, words-easy60.json).
          7 shots, no DOF, no bloom, MSAA 0, shadow map 1024, no Kenney kit, Annie only. */}
      <Composition
        id="NiagaraEasy"
        component={NiagaraEasy}
        durationInFrames={NETOTAL}
        fps={NEFPS}
        width={720}
        height={1280}
      />
      {/* NiagaraEasy480: 480p 24 fps version (854x480, 1398 frames = 58.27 s). Shadow map OFF, local render. */}
      <Composition
        id="NiagaraEasy480"
        component={NiagaraEasy480}
        durationInFrames={NE480TOTAL}
        fps={NE480FPS}
        width={854}
        height={480}
      />
      <Composition
        id="HudsonShort"
        component={HudsonShort}
        durationInFrames={HTOTAL}
        fps={HFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ChicagoShort"
        component={ChicagoShort}
        durationInFrames={CTOTAL}
        fps={CFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Apollo11Short"
        component={Apollo11Short}
        durationInFrames={A11TOTAL}
        fps={A11FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="HindenburgShort"
        component={HindenburgShort}
        durationInFrames={HBTOTAL}
        fps={HBFPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="AlaskaShort"
        component={AlaskaShort}
        durationInFrames={AKTOTAL}
        fps={AKFPS}
        width={1080}
        height={1920}
      />
      {/* EASY-RENDER versions of the 9 series stories (720x1280, 30 fps, no DOF/bloom,
          MSAA 0, shadow map 1024, full-but-light worlds, <60 meshes). Same voices/mixes
          as the full versions. Rendered via GitHub Actions (series-easy-parallel.yml). */}
      <Composition
        id="GertieEasy"
        component={GertieEasy}
        durationInFrames={GETOTAL}
        fps={GEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="StHelensEasy"
        component={StHelensEasy}
        durationInFrames={SETOTAL}
        fps={SEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="Apollo13Easy"
        component={Apollo13Easy}
        durationInFrames={A13ETOTAL}
        fps={A13EFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="Apollo11Easy"
        component={Apollo11Easy}
        durationInFrames={A11ETOTAL}
        fps={A11EFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="WrightEasy"
        component={WrightEasy}
        durationInFrames={WETOTAL}
        fps={WEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="HudsonEasy"
        component={HudsonEasy}
        durationInFrames={HETOTAL}
        fps={HEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="HindenburgEasy"
        component={HindenburgEasy}
        durationInFrames={HBETOTAL}
        fps={HBEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="AlaskaEasy"
        component={AlaskaEasy}
        durationInFrames={AKETOTAL}
        fps={AKEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="ChicagoEasy"
        component={ChicagoEasy}
        durationInFrames={CETOTAL}
        fps={CEFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="MolassesVertical"
        component={MolassesVertical}
        durationInFrames={VTOTAL}
        fps={VFPS}
        width={1080}
        height={1920}
      />
      {/* MolassesVerticalEasy: EASY-RENDER version (720x1280, 30 fps, same 8734 frames).
          No DOF/bloom/grain, MSAA 0, shadow map 1024, Kenney kit kept (lanterns/stalls/cart/trees).
          Rendered via GitHub Actions as 3 episodes: Ep1 f 0-2985, Ep2 f 2986-5865, Ep3 f 5866-8733,
          each with its word-by-word subtitle .ass burned in at assembly. */}
      <Composition
        id="MolassesVerticalEasy"
        component={MolassesVerticalEasy}
        durationInFrames={VETOTAL}
        fps={VEFPS}
        width={720}
        height={1280}
      />
      {/* TreeRoadEasy: "Why Do Cars Hit the Only Tree on the Road" (720x1280, 30 fps, 1954 frames = 65.13 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. One long road, one big tree. */}
      <Composition
        id="TreeRoadEasy"
        component={TreeRoadEasy}
        durationInFrames={TRETOTAL}
        fps={TREFFPS}
        width={720}
        height={1280}
      />
      {/* MeatShowerEasy: "It Rained Meat in Kentucky" (Video 15, True Toon Tales; 720x1280, 30 fps, 2707 frames = 90.216 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. A Kentucky farm in 1876, meat falls from the sky. */}
      <Composition
        id="MeatShowerEasy"
        component={MeatShowerEasy}
        durationInFrames={MSETOTAL}
        fps={MSEFPS}
        width={720}
        height={1280}
      />
      {/* WinchesterEasy: "The House With Stairs to Nowhere" (Video 16, True Toon Tales; 720x1280, 30 fps, 2853 frames = 95.088 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. The Winchester Mystery House — stairs to nowhere, a door onto a drop, 13 everywhere, the 1906 quake. */}
      <Composition
        id="WinchesterEasy"
        component={WinchesterEasy}
        durationInFrames={WNETOTAL}
        fps={WNEFPS}
        width={720}
        height={1280}
      />
      {/* DBCooperEasy: "The Man Who Jumped Out of a Plane With $200,000" (Video 17, True Toon Tales; 720x1280, 30 fps, 2600 frames = 86.64 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. D.B. Cooper — the 1971 hijacking, the jump into the night rain, the dummy parachute, the $5,800 on the Columbia River. */}
      <Composition
        id="DBCooperEasy"
        component={DBCooperEasy}
        durationInFrames={DBETOTAL}
        fps={DBEFPS}
        width={720}
        height={1280}
      />
      {/* IceCreamEasy: "She Invented Ice Cream With a Bucket, a Crank, and a Handful of Salt" (Video 18, True Toon Tales; 720x1280, 30 fps, 2490 frames = 82.99 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Nancy Johnson 1843 — the bucket, the crank, the salt, the cutaway bucket, Fussell's factory. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="IceCreamEasy"
        component={IceCreamEasy}
        durationInFrames={ICETOTAL}
        fps={ICEFPS}
        width={720}
        height={1280}
      />
      {/* VasaEasy: "Sweden Built the Mightiest Warship on Earth. It Sank in Twenty Minutes." (Video 22, True Toon Tales; 720x1280, 30 fps, 2347 frames = 78.216 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. The Vasa 1628 — Stockholm harbour, 30 sailors run the stability test, two gusts, she rolls over and sinks, the masts above water, the hull cutaway + the tipping block tower, raised 1961, the Vasa Museum. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="VasaEasy"
        component={VasaEasy}
        durationInFrames={VASATOTAL}
        fps={VASAFPS}
        width={720}
        height={1280}
      />
      {/* TunguskaEasy: "A Rock From Space Slammed Into the Sky — and Eighty Million Trees Fell Down" (Video 21, True Toon Tales; 720x1280, 30 fps, 2441 frames = 81.38 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Tunguska 1908 — the fireball, the airburst, 80M trees flattened radially, Kulik 1927, Europe's bright nights. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="TunguskaEasy"
        component={TunguskaEasy}
        durationInFrames={TUNGUSKATOTAL}
        fps={TUNGUSKAFPS}
        width={720}
        height={1280}
      />
      {/* BeerFloodEasy: "The Brewery Clerk Watched a Giant Vat Split Open and Flood His Street With Beer" (Video 20, True Toon Tales; 720x1280, 30 fps, 2547 frames = 84.89 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. London Beer Flood 1814 — the giant vat, the slipped hoop, the burst wave, the cellar cutaway, the soda bottle + balloon physics, the coroner, the buckets in the gutters. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="BeerFloodEasy"
        component={BeerFloodEasy}
        durationInFrames={BFTOTAL}
        fps={BFFPS}
        width={720}
        height={1280}
      />
      {/* EmuWarEasy: "Australia Declared War on 20,000 Birds — and Lost." (Video 23, True Toon Tales; 720x1280, 30 fps, 2496 frames = 83.18 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Great Emu War 1932 — the charging flock, the jammed Lewis gun, the sprint-past, the stadium diagram, the rebuilt fence. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="EmuWarEasy"
        component={EmuWarEasy}
        durationInFrames={EMUTOTAL}
        fps={EMUFPS}
        width={720}
        height={1280}
      />
      {/* RoswellEasy: "The Army Caught a Flying Saucer. Then It Took It Back." (Video 19, True Toon Tales; 720x1280, 30 fps, 2285 frames = 76.15 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Roswell 1947 — the foil wreckage, Mac Brazel, the sheriff handover, the soldiers, the headline, the Mogul spy-balloon train cutaway, the UFO town. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="RoswellEasy"
        component={RoswellEasy}
        durationInFrames={ROSTOTAL}
        fps={ROSFPS}
        width={720}
        height={1280}
      />
      {/* LustigLong: "The Man Who Sold the Eiffel Tower. Twice." (Long 1, True Toon Tales; 1920x1080, 30 fps, 6774 frames = 225.8 s, voice 225.79 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Victor Lustig, Paris 1925 — the Crillon meeting, the limousine + tower inspection, the bribe, the train to Vienna, the Rumanian Box, Al Capone, the prison escape. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="LustigLong"
        component={LustigLong}
        durationInFrames={LUSTIGTOTAL}
        fps={LUSTIGFPS}
        width={1920}
        height={1080}
      />
      {/* NOTE: 1920x1080 native (no --scale): Remotion 4.0.547 passes the unrounded product
          (1080*1.3333 = 1439.964) to stitchFramesToVideo, which rejects non-integers — so a 2K
          target would need a native 2560x1440 composition instead. Same 16:9 framing; the post
          chain scales pixel params with output size, so the look matches. */}
    </>
  );
};
