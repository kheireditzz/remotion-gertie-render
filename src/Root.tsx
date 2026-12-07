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
import { PetrovEasy } from "./videos/petrov-easy/PetrovEasy";
import { FPS as PVFPS, TOTAL as PVTOTAL } from "./videos/petrov-easy/story";
import { LakeNyosEasy } from "./videos/lake-nyos-easy/LakeNyosEasy";
import { VesnaVulovicEasy } from "./videos/vesna-vulovic-easy/VesnaVulovicEasy";
import { PhilippePetitEasy } from "./videos/philippe-petit-easy/PhilippePetitEasy";
import { HarrisonOkeneEasy } from "./videos/harrison-okene-easy/HarrisonOkeneEasy";
import { CherAmiEasy } from "./videos/cher-ami-easy/CherAmiEasy";
import { CliffYoungEasy } from "./videos/cliff-young-easy/CliffYoungEasy";
import { WojtekBearEasy } from "./videos/wojtek-bear-easy/WojtekBearEasy";
import { FPS as ROSFPS, TOTAL as ROSTOTAL } from "./videos/roswell-easy/story";
import { FPS as NYOSFPS, TOTAL as NYOSTOTAL } from "./videos/lake-nyos-easy/story";
import { FPS as VESFPS, TOTAL as VESTOTAL } from "./videos/vesna-vulovic-easy/story";
import { FPS as PETITFPS, TOTAL as PETITTOTAL } from "./videos/philippe-petit-easy/story";
import { FPS as HARRISONFPS, TOTAL as HARRISONTOTAL } from "./videos/harrison-okene-easy/story";
import { FPS as CHERAMIFPS, TOTAL as CHERAMITOTAL } from "./videos/cher-ami-easy/story";
import { FPS as CLIFFFPS, TOTAL as CLIFFTOTAL } from "./videos/cliff-young-easy/story";
import { FPS as WOJTEKFPS, TOTAL as WOJTEKTOTAL } from "./videos/wojtek-bear-easy/story";
import { DancingPlagueEasy } from "./videos/dancing-plague-easy/DancingPlagueEasy";
import { FPS as DPFPS, TOTAL as DPTOTAL } from "./videos/dancing-plague-easy/story";
import { HalifaxEasy } from "./videos/halifax-easy/HalifaxEasy";
import { FPS as HALFPS, TOTAL as HALTOTAL } from "./videos/halifax-easy/story";
import { RoySullivanEasy } from "./videos/roy-sullivan-easy/RoySullivanEasy";
import { FPS as RSFPS, TOTAL as RSTOTAL } from "./videos/roy-sullivan-easy/story";
import { WesleyAutreyEasy } from "./videos/wesley-autrey-easy/WesleyAutreyEasy";
import { FPS as WAFPS, TOTAL as WATOTAL } from "./videos/wesley-autrey-easy/story";
import { BeckWeathersEasy } from "./videos/beck-weathers-easy/BeckWeathersEasy";
import { FPS as BWFPS, TOTAL as BWTOTAL } from "./videos/beck-weathers-easy/story";
import { FraneSelakEasy } from "./videos/frane-selak-easy/FraneSelakEasy";
import { FPS as FSFPS, TOTAL as FSTOTAL } from "./videos/frane-selak-easy/story";
import { AlexHonnoldEasy } from "./videos/alex-honnold-easy/AlexHonnoldEasy";
import { SimoHayhaEasy } from "./videos/simo-hayha-easy/SimoHayhaEasy";
import { FPS as SHFPS, TOTAL as SHTOTAL } from "./videos/simo-hayha-easy/story";
import { HussHussHussEasy } from "./videos/huss-huss-huss-easy/HussHussHussEasy";
import { FPS as HHHFPS, TOTAL as HHHTOTAL } from "./videos/huss-huss-huss-easy/story";
import { ParradoEasy } from "./videos/parrado-easy/ParradoEasy";
import { FPS as PRFPS, TOTAL as PRTOTAL } from "./videos/parrado-easy/story";
import { DianaNyadEasy } from "./videos/diana-nyad-easy/DianaNyadEasy";
import { RailroadSunKinkEasy } from "./videos/railroad-sun-kink-easy/RailroadSunKinkEasy";
import { MountPeleeSylbarisEasy } from "./videos/mount-pelee-sylbaris-easy/MountPeleeSylbarisEasy";
import { LindberghAtlanticEasy } from "./videos/lindbergh-atlantic-easy/LindberghAtlanticEasy";
import { TeukuUmarEasy } from "./videos/teuku-umar-easy/TeukuUmarEasy";
import { ManjhiEasy } from "./videos/manjhi-easy/ManjhiEasy";
import { SlowEddieEasy } from "./videos/slow-eddie-easy/SlowEddieEasy";
import { SelfHealingConcreteEasy } from "./videos/self-healing-concrete-easy/SelfHealingConcreteEasy";
import { WouldYouTakeThisChallengeEasy } from "./videos/would-you-take-this-challenge-easy/WouldYouTakeThisChallengeEasy";
import { BurglarFurnitureEasy } from "./videos/burglar-furniture-easy/BurglarFurnitureEasy";
import { AnatolyEasy } from "./videos/anatoly-easy/AnatolyEasy";
import { ChainsawPantsEasy } from "./videos/chainsaw-pants-easy/ChainsawPantsEasy";
import { BurtMunroEasy } from "./videos/burt-munro-easy/BurtMunroEasy";
import { FPS as BMFPS, TOTAL as BMTOTAL } from "./videos/burt-munro-easy/story";
import { NgurahRaiEasy } from "./videos/ngurah-rai-easy/NgurahRaiEasy";
import { MichelLotitoEasy } from "./videos/michel-lotito-easy/MichelLotitoEasy";
import { JessicaWatsonEasy } from "./videos/jessica-watson-easy/JessicaWatsonEasy";
import { DesmondDossEasy } from "./videos/desmond-doss-easy/DesmondDossEasy";
import { MartinStrelEasy } from "./videos/martin-strel-easy/MartinStrelEasy";
import { JoanGintherEasy } from "./videos/joan-ginther-easy/JoanGintherEasy";
import { Everest1953Easy } from "./videos/everest-1953-easy/Everest1953Easy";
import { FPS as EVFPS, TOTAL as EVTOTAL } from "./videos/everest-1953-easy/story";
import { TitanicEasy } from "./videos/titanic-easy/TitanicEasy";
import { FPS as TIFPS, TOTAL as TITOTAL } from "./videos/titanic-easy/story";
import { HughGlassEasy } from "./videos/hugh-glass-easy/HughGlassEasy";
import { FPS as HGFPS, TOTAL as HGTOTAL } from "./videos/hugh-glass-easy/story";
import { FPS as AHFPS, TOTAL as AHTOTAL } from "./videos/alex-honnold-easy/story";
import { FPS as DNFPS, TOTAL as DNTOTAL } from "./videos/diana-nyad-easy/story";
import { FPS as RSKFPS, TOTAL as RSKTOTAL } from "./videos/railroad-sun-kink-easy/story";
import { FPS as MPFPS, TOTAL as MPTOTAL } from "./videos/mount-pelee-sylbaris-easy/story";
import { FPS as LBFPS, TOTAL as LBTOTAL } from "./videos/lindbergh-atlantic-easy/story";
import { FPS as TUFPS, TOTAL as TUTOTAL } from "./videos/teuku-umar-easy/story";
import { FPS as MJFPS, TOTAL as MJTOTAL } from "./videos/manjhi-easy/story";
import { FPS as EDFPS, TOTAL as EDTOTAL } from "./videos/slow-eddie-easy/story";
import { FPS as SHCFPS, TOTAL as SHCTOTAL } from "./videos/self-healing-concrete-easy/story";
import { FPS as WYTFPS, TOTAL as WYTTOTAL } from "./videos/would-you-take-this-challenge-easy/story";
import { FPS as BGFPS, TOTAL as BGTOTAL } from "./videos/burglar-furniture-easy/story";
import { FPS as ANFPS, TOTAL as ANTOTAL } from "./videos/anatoly-easy/story";
import { FPS as CPFPS, TOTAL as CPTOTAL } from "./videos/chainsaw-pants-easy/story";
import { PrisonerBankEasy } from "./videos/prisoner-bank-easy/PrisonerBankEasy";
import { FPS as PBFPS, TOTAL as PBTOTAL } from "./videos/prisoner-bank-easy/story";
import { FPS as NRFPS, TOTAL as NRTOTAL } from "./videos/ngurah-rai-easy/story";
import { FPS as MLFPS, TOTAL as MLTOTAL } from "./videos/michel-lotito-easy/story";
import { FPS as JWFPS, TOTAL as JWTOTAL } from "./videos/jessica-watson-easy/story";
import { FPS as DDFPS, TOTAL as DDTOTAL } from "./videos/desmond-doss-easy/story";
import { FPS as MSFPS, TOTAL as MSTOTAL } from "./videos/martin-strel-easy/story";
import { FPS as JGFPS, TOTAL as JGTOTAL } from "./videos/joan-ginther-easy/story";
import { ShackletonEasy } from "./videos/shackleton-easy/ShackletonEasy";
import { FPS as SKFPS, TOTAL as SKTOTAL } from "./videos/shackleton-easy/story";
import { TerryFoxEasy } from "./videos/terry-fox-easy/TerryFoxEasy";
import { FPS as TFFPS, TOTAL as TFTOTAL } from "./videos/terry-fox-easy/story";
import { PisaEasy } from "./videos/pisa-easy/PisaEasy";
import { FPS as PISAFPS, TOTAL as PISATOTAL } from "./videos/pisa-easy/story";
import { TamboraEasy } from "./videos/tambora-easy/TamboraEasy";
import { FPS as TBFPS, TOTAL as TBTOTAL } from "./videos/tambora-easy/story";
import { YamaguchiEasy } from "./videos/yamaguchi-easy/YamaguchiEasy";
import { FPS as YAMFPS, TOTAL as YAMTOTAL } from "./videos/yamaguchi-easy/story";
import { BaumgartnerEasy } from "./videos/baumgartner-easy/BaumgartnerEasy";
import { FPS as BAUMFPS, TOTAL as BAUMTOTAL } from "./videos/baumgartner-easy/story";
import { LustigLong } from "./videos/lustig-long/LustigLong";
import { FPS as LUSTIGFPS, TOTAL as LUSTIGTOTAL } from "./videos/lustig-long/story";
import { GreatStinkLong } from "./videos/great-stink-long/GreatStinkLong";
import { FPS as GREATSTINKFPS, TOTAL as GREATSTINKTOTAL } from "./videos/great-stink-long/story";
import { JulianeKoepckeLong } from "./videos/juliane-koepcke-long/JulianeKoepckeLong";
import { FPS as JULIANEFPS, TOTAL as JULIANETOTAL } from "./videos/juliane-koepcke-long/story";
import { NasseriAirportLong } from "./videos/nasseri-airport-long/NasseriAirportLong";
import { FPS as NASSERIFPS, TOTAL as NASSERITOTAL } from "./videos/nasseri-airport-long/story";
import { MonaLisaTheftLong } from "./videos/mona-lisa-theft-long/MonaLisaTheftLong";
import { FPS as MONALISAFPS, TOTAL as MONALISATOTAL } from "./videos/mona-lisa-theft-long/story";
import { VirginiaHallLong } from "./videos/virginia-hall-long/VirginiaHallLong";
import { FPS as VIRGINIAFPS, TOTAL as VIRGINIATOTAL } from "./videos/virginia-hall-long/story";
import { ZamperiniLong } from "./videos/zamperini-long/ZamperiniLong";
import { FPS as ZAMPERINIFPS, TOTAL as ZAMPERINITOTAL } from "./videos/zamperini-long/story";
import { AlcatrazEscapeLong } from "./videos/alcatraz-escape-long/AlcatrazEscapeLong";
import { FPS as ALCATRAZFPS, TOTAL as ALCATRAZTOTAL } from "./videos/alcatraz-escape-long/story";
import { KrakatoaEasy } from "./videos/krakatoa-easy/KrakatoaEasy";
import { VioletJessopEasy } from "./videos/violet-jessop-easy/VioletJessopEasy";
import { FPS as VIOLETTEFPS, TOTAL as VIOLETTE_TOTAL } from "./videos/violet-jessop-easy/story";
import { FPS as KRAKATOAFPS, TOTAL as KRAKATOATOTAL } from "./videos/krakatoa-easy/story";
import { AronRalstonEasy } from "./videos/aron-ralston-easy/AronRalstonEasy";
import { FPS as ARFPS, TOTAL as ARTOTAL } from "./videos/aron-ralston-easy/story";
import { JoeSimpsonEasy } from "./videos/joe-simpson-easy/JoeSimpsonEasy";
import { FPS as JSFPS, TOTAL as JSTOTAL } from "./videos/joe-simpson-easy/story";
import { KnightLoopholeEasy } from "./videos/knight-loophole-easy/KnightLoopholeEasy";
import { FPS as KLFPS, TOTAL as KLTOTAL } from "./videos/knight-loophole-easy/story";
import { AncientJarEasy } from "./videos/ancient-jar-easy/AncientJarEasy";
import { FPS as AJFPS, TOTAL as AJTOTAL } from "./videos/ancient-jar-easy/story";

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
      {/* PetrovEasy: "One Man Refused to Push the Button — and Saved the World." (Video 46, True Toon Tales; 720x1280, 30 fps, 2308 frames = 76.92 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Stanislav Petrov 1983 — the Serpukhov-15 bunker, the LAUNCH screen, five missile blips one by one, the red phone, the toast cutaway, the Oko satellite over Earth, the empty ground-radar scope, dawn over the bunker, golden callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="PetrovEasy"
        component={PetrovEasy}
        durationInFrames={PVTOTAL}
        fps={PVFPS}
        width={720}
        height={1280}
      />
      {/* RoySullivanEasy: "Lightning Struck Him Seven Times. He Walked Away Every Time." (Video 32, True Toon Tales; 720x1280, 30 fps, 2730 frames = 90.98 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Roy Sullivan 1942-1977 — the Shenandoah ranger struck by lightning 7 times, the lookout tower, the truck, the hair on fire, the Guinness record, the diorama of the tallest thing. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="RoySullivanEasy"
        component={RoySullivanEasy}
        durationInFrames={RSTOTAL}
        fps={RSFPS}
        width={720}
        height={1280}
      />
      {/* WesleyAutreyEasy: "A Construction Worker Jumped in Front of a Subway Train to Save a Stranger." (Video 46, True Toon Tales; 720x1280, 30 fps, 2237 frames = 74.544 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Wesley Autrey 2007 — the New York construction worker who jumped onto the tracks at 137th Street, pushed Cameron Hollopeter into the drainage trough and lay on top of him as the train passed over them both; the bridge-on-stilts cutaway, the Bronze Medallion, the State of the Union. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="WesleyAutreyEasy"
        component={WesleyAutreyEasy}
        durationInFrames={WATOTAL}
        fps={WAFPS}
        width={720}
        height={1280}
      />
      {/* BeckWeathersEasy: "They Left Him for Dead on Everest. Then He Walked Back." (Video 47, True Toon Tales; 720x1280, 30 fps, 2311 frames = 77.02 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Beck Weathers 1996 — the Texas doctor who went blind at the Balcony, was left for dead in the storm, woke up in the snow and walked into Camp IV; the frozen-body / phone-battery cutaway, the 8 memorial stones, the book "Left for Dead". Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="BeckWeathersEasy"
        component={BeckWeathersEasy}
        durationInFrames={BWTOTAL}
        fps={BWFPS}
        width={720}
        height={1280}
      />
      {/* FraneSelakEasy: "He Fell Out of a Plane and Walked Away Smiling." (Video 42, True Toon Tales; 720x1280, 30 fps, 2501 frames = 83.35 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Frane Selak 1962-2003 — the Croatian music teacher who survived seven claimed disasters (the train into the icy river, the plane door and the haystack, the 1966 bus, two car fires, the 1995 bus knock, the 1996 cliff jump), the coin-flip explanation, the 2003 lottery win, the golden garden callback. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="FraneSelakEasy"
        component={FraneSelakEasy}
        durationInFrames={FSTOTAL}
        fps={FSFPS}
        width={720}
        height={1280}
      />
      {/* AlexHonnoldEasy: "He Climbed a Wall Taller Than the Empire State Building — With No Rope at All." (Video 43, True Toon Tales; 720x1280, 30 fps, 2385 frames = 79.5 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Alex Honnold 2017 — the free solo of El Capitan (Freerider, 3 h 56 min), the Boulder Problem karate kick, the coin-wide crack, the pianist-from-memory cutaway, the Oscar for Free Solo, golden summit callback. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="AlexHonnoldEasy"
        component={AlexHonnoldEasy}
        durationInFrames={AHTOTAL}
        fps={AHFPS}
        width={720}
        height={1280}
      />
      {/* SimoHayhaEasy: "The Farmer Who Became the Deadliest Sniper in History." (Video 63, Global, True Toon Tales; 720x1280, 30 fps, 1924 frames = 64.1 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Simo Häyhä 1939-40 — Finnish farmer, 505 confirmed kills in under 100 days, iron sights (no scope), snow in his mouth, shot in the face 6 Mar 1940, woke the day peace was declared, lived to 96. Voice Twenty 155. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="SimoHayhaEasy"
        component={SimoHayhaEasy}
        durationInFrames={SHTOTAL}
        fps={SHFPS}
        width={720}
        height={1280}
      />
      {/* HussHussHussEasy: "Huss Huss Huss" — The Kid Who Stayed Home and Practised. (Video 69, Global, True Toon Tales; 720x1280, 30 fps, 2041 frames = 68.0 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. TikTok trend Nov 2026 — @larpniverse "While they are out partying" (13 Nov 2026), kid in a blue beanie practising basketball alone, "huss, huss, huss"; 36M views in 6 days, 70M+, most-used sound on TikTok that week; sequel: the whole town says HUSS (postman, teacher, grandma). Voice Miles 120. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="HussHussHussEasy"
        component={HussHussHussEasy}
        durationInFrames={HHHTOTAL}
        fps={HHHFPS}
        width={720}
        height={1280}
      />
      {/* ZamperiniLong: "He Survived 47 Days at Sea, Then Two Years in a Prison Camp." (Long 7, True Toon Tales; 1920x1080, 30 fps, 8221 frames = 274.03 s, voice 274.032 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Louis Zamperini 1936-1945 — Berlin Olympics 5000 m (8th, 56 s final lap), B-24 Super Man over Nauru, the Green Hornet crash 27 May 1943, 47 days on the raft (Mac died day 33), Kwajalein, Ofuna, Omori, Naoetsu, the Bird, the 37-minute beam, homecoming, the torch. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI (B-24, rakit, laut, kamp). */}
      <Composition
        id="ZamperiniLong"
        component={ZamperiniLong}
        durationInFrames={ZAMPERINITOTAL}
        fps={ZAMPERINIFPS}
        width={1920}
        height={1080}
      />
      {/* AlcatrazEscapeLong: "The Three Men Who Escaped Alcatraz" (Long 8, True Toon Tales; 1920x1080, 30 fps, 7653 frames = 255.10 s, voice 255.085 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Frank Morris + John & Clarence Anglin, 11 June 1962 — spoons, raincoats, fake heads, a raft blown up with a concertina. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI (sel Alcatraz, kepala palsu, rakit jas hujan olive drab, Teluk San Francisco + Golden Gate). */}
      <Composition
        id="AlcatrazEscapeLong"
        component={AlcatrazEscapeLong}
        durationInFrames={ALCATRAZTOTAL}
        fps={ALCATRAZFPS}
        width={1920}
        height={1080}
      />
      {/* ParradoEasy: "They Crashed in the Andes. He Walked Out to Save Them." (Video 45, True Toon Tales; 720x1280, 30 fps, 2498 frames = 83.3 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Nando Parrado 1972 — Uruguayan Air Force Flight 571 in the Andes, 45 aboard, 16 survivors, 72 days in the snow, the 10-day walk out with Roberto Canessa, Sergio Catalán, the orange rescue helicopter, golden lift-off callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="ParradoEasy"
        component={ParradoEasy}
        durationInFrames={PRTOTAL}
        fps={PRFPS}
        width={720}
        height={1280}
      />
      {/* DianaNyadEasy: "At 64, She Swam From Cuba to Florida. No Shark Cage." (Video 48, True Toon Tales; 720x1280, 30 fps, 2385 frames = 79.5 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Diana Nyad 2013 — 110 miles Cuba to Florida in ~53 hours, no shark cage, fifth attempt at 64, box jellyfish, the yellow-brick-road hallucination, "never, ever give up", golden beach callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="DianaNyadEasy"
        component={DianaNyadEasy}
        durationInFrames={DNTOTAL}
        fps={DNFPS}
        width={720}
        height={1280}
      />
      {/* RailroadSunKinkEasy: "He Built a Railroad With No Gaps. Then Summer Came." (Video 59, True Toon Tales; 720x1280, 30 fps, 2076 frames = 69.2 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Red Canyon 1880 (dramatisasi) — gapless rail, summer heat, track buckles like a snake, train derails + explodes, rebuilt with gaps. Standar Visual Video Referensi Rel Kereta: tekstur per benda, gradien panas, rivet, koran terbaca. PRIORITAS render sebelum batch 54-58. */}
      {/* LindberghAtlanticEasy: "Dia Terbang Sendirian Melintasi Samudra — Tak Ada yang Yakin Dia Akan Sampai." (Video 61, versi Indo, True Toon Tales; 720x1280, 30 fps, 2369 frames = 78.96 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Lindbergh 1927 — solo nonstop New York-Paris, Spirit of St. Louis, fog + storm + periscope + ghost, dawn, Le Bourget crowd. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="LindberghAtlanticEasy"
        component={LindberghAtlanticEasy}
        durationInFrames={LBTOTAL}
        fps={LBFPS}
        width={720}
        height={1280}
      />
      {/* TeukuUmarEasy: "Dia Berpura-pura Berkhianat — Lalu Membalikkan 800 Senjata Belanda." (Video 65, versi Indo, True Toon Tales; 720x1280, 30 fps, 2661 frames = 88.69 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Teuku Umar 1893-1899 — the fake surrender, 800 guns, 25.000 bullets, the turn on the Dutch, Meulaboh. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="TeukuUmarEasy"
        component={TeukuUmarEasy}
        durationInFrames={TUTOTAL}
        fps={TUFPS}
        width={720}
        height={1280}
      />
      {/* ManjhiEasy: "He attacked a mountain with a hammer and a chisel — and he did not stop for twenty-two years." (Video 62, Global, True Toon Tales; 720x1280, 30 fps, 2182 frames = 72.73 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Dashrath Manjhi 1960-1982 — Gehlaur village, Bihar, India; wife Falguni died crossing the mountain; 22 years alone with hammer + chisel; road 360 ft long, 55 km -> 15 km, 60+ villages. Voice Twenty 140. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="ManjhiEasy"
        component={ManjhiEasy}
        durationInFrames={MJTOTAL}
        fps={MJFPS}
        width={720}
        height={1280}
      />
      {/* SlowEddieEasy: "The fastest gun in the West had one rule: never draw first." (Video 68, Global, True Toon Tales; 720x1280, 30 fps, 1673 frames = 55.75 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Our version of Ricks Clips "Why the Second Draw Always Wins" — same beats/shots/framing, our stickman characters, our 3D Western town, our voice (Briggs 120). Slow Eddie: the slowest gun in the West never lost a duel — he never decided anything, he waited and let his body react. Voice Briggs 120. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="SlowEddieEasy"
        component={SlowEddieEasy}
        durationInFrames={EDTOTAL}
        fps={EDFPS}
        width={720}
        height={1280}
      />
      {/* SelfHealingConcreteEasy: "A builder in Holland mixed living germs into wet concrete — and the concrete healed itself." (Video 74, Global, True Toon Tales; 720x1280, 30 fps, 1733 frames = 57.76 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Our version of the water-tower reference video (self-healing concrete) — same beats/shots/framing, our stickman characters, our 3D town plaza, our voice (History 140). Henk Jonkers, TU Delft 2006: bacteria + calcium lactate in concrete; crack + water wakes the bacteria, they make limestone that seals the crack. First video with the video-detail-referensi skill (PBR textures, costume = profession, correct grips, mechanism cutaways). Voice History 140. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="SelfHealingConcreteEasy"
        component={SelfHealingConcreteEasy}
        durationInFrames={SHCTOTAL}
        fps={SHCFPS}
        width={720}
        height={1280}
      />
      {/* WouldYouTakeThisChallengeEasy: "He accepted five million dollars to spend fifty days locked in a white room with a beautiful stranger." (Video 77, Global, True Toon Tales; 720x1280, 30 fps, 2060 frames = 68.66 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Our version of Ricks Clips "Would You Take This Challenge?" — same beats/shots/framing, our stickman characters, our white-room set, our voice (Miles 135). $5M, 50 days, one locked white room; a bug named Jimmy, a crayon, a mystery woman — and nobody won the money. Voice Miles 135. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="WouldYouTakeThisChallengeEasy"
        component={WouldYouTakeThisChallengeEasy}
        durationInFrames={WYTTOTAL}
        fps={WYTFPS}
        width={720}
        height={1280}
      />
      {/* BurglarFurnitureEasy: "A man snuck into a family's house every night — and moved every single thing one inch to the left." (Video 72, Global, True Toon Tales; 720x1280, 30 fps, 1939 frames = 64.63 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Our version of Ricks Clips "The Burglar Who Only Moved Furniture" — same beats/shots/framing, our stickman characters, our 3D suburban house, our voice (NoSugar 135). The burglar who never stole anything — he slid the furniture one inch a night to buy the house back at half price. Voice NoSugar 135. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="BurglarFurnitureEasy"
        component={BurglarFurnitureEasy}
        durationInFrames={BGTOTAL}
        fps={BGFPS}
        width={720}
        height={1280}
      />
      {/* PrisonerBankEasy: "He dug a tunnel under his prison cell — and came up inside the bank across the street." (Video 73, Global, True Toon Tales; 720x1280, 30 fps, 1947 frames = 64.9 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 2048, ACES tone mapping. Our version of Ricks Clips No 149 "The Prisoner Who Tunneled Into a Bank" (7dGWuCeZ8Ic) — same beats/shots/framing, our stickman characters, our 3D prison + bank + tunnel diorama, our voice (Miles 125). Fictional Ricks Clips-style legend with real tunnel-heist anchors (Morris Johnson 1974, Banco Central Fortaleza 2005, Willie Sutton 1945). Voice Miles 125. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="PrisonerBankEasy"
        component={PrisonerBankEasy}
        durationInFrames={PBTOTAL}
        fps={PBFPS}
        width={720}
        height={1280}
      />
      {/* AnatolyEasy: "Anatoly, the Cleaner Who Lifted the Heaviest Barbell" (Video 70, Global, True Toon Tales; 720x1280, 30 fps, 1971 frames = 65.69 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Vladimir Shmondenko — the cleaner who deadlifts 290 kg (verified PR), built his first gym from tractor parts + car wheels + bricks, prank cleaner with a 32 kg mop + bucket. Voice Miles 120. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="AnatolyEasy"
        component={AnatolyEasy}
        durationInFrames={ANTOTAL}
        fps={ANFPS}
        width={720}
        height={1280}
      />
      {/* ChainsawPantsEasy: "The Pants That Can Stop a Chainsaw" (Video 71, Global, True Toon Tales; 720x1280, 30 fps, 1890 frames = 63.0 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Format "what happens when..." ala Zack D. Films — chainsaw-protective pants: 6-9 fibre layers (Kevlar/Dyneema, 15x stronger than steel), fibres jam the sprocket, chain stops in 60 ms; Class 1 = 20 m/s, Class 3 = 28 m/s (EN ISO 11393-2 / ASTM F1897-20). Voice History 140. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="ChainsawPantsEasy"
        component={ChainsawPantsEasy}
        durationInFrames={CPTOTAL}
        fps={CPFPS}
        width={720}
        height={1280}
      />
      {/* BurtMunroEasy: "He Lay Flat on a 47-Year-Old Motorcycle and Went 184 Miles an Hour." (Video 64, Global, True Toon Tales; 720x1280, 30 fps, 2107 frames = 70.2 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Burt Munro 1967 — 68-year-old from Invercargill NZ, 1920 Indian Scout rebuilt in his garden shed for 40 years (pistons from gas pipes, rods from a truck axle), Bonneville Salt Flats, 184.087 mph record that still stands. Voice Twenty 155->140. Subtitle Inggris kata-per-kata. */}
      <Composition
        id="BurtMunroEasy"
        component={BurtMunroEasy}
        durationInFrames={BMTOTAL}
        fps={BMFPS}
        width={720}
        height={1280}
      />
      {/* NgurahRaiEasy: "96 Orang Melawan 2.000 Tentara — Mereka Memilih Mati Daripada Menyerah." (Video 66, versi Indo, True Toon Tales; 720x1280, 30 fps, 2419 frames = 80.63 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Puputan Margarana 1946 — I Gusti Ngurah Rai + 95 men vs 2.000 Dutch + B-25 bomber, cornfield battle, dusk flag, candle, monument, airliner. Narasi Indonesia (Conor), subtitle Inggris kata-per-kata. */}
      <Composition
        id="NgurahRaiEasy"
        component={NgurahRaiEasy}
        durationInFrames={NRTOTAL}
        fps={NRFPS}
        width={720}
        height={1280}
      />
      {/* MountPeleeSylbarisEasy: "Dia Selamat dari Gunung Berapi yang Menewaskan 30.000 Orang — Karena Dipenjara." (Video 60, versi Indo, True Toon Tales; 720x1280, 30 fps, 2326 frames = 77.5 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Mount Pelée 1902 — Ludger Sylbaris survives in his stone prison cell, one of only THREE survivors in Saint-Pierre; the pyroclastic cloud, the town becomes ruins, the cell survives, Barnum & Bailey circus. Narasi Indonesia (Conor), subtitle Inggris kata-per-kata. */}
      <Composition
        id="MountPeleeSylbarisEasy"
        component={MountPeleeSylbarisEasy}
        durationInFrames={MPTOTAL}
        fps={MPFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="RailroadSunKinkEasy"
        component={RailroadSunKinkEasy}
        durationInFrames={RSKTOTAL}
        fps={RSKFPS}
        width={720}
        height={1280}
      />
      {/* MichelLotitoEasy: "He Ate an Entire Airplane — One Kilogram at a Time." (Video 56, True Toon Tales; 720x1280, 30 fps, 2440 frames = 81.3 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Michel Lotito 1978-1980 — "Monsieur Mangetout" of Grenoble, ate a Cessna 150 (the story goes) plus 18 bicycles, 15 trolleys, 7 TVs; Guinness strangest diet (he ate the plaque too); banana + boiled egg made him sick. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="MichelLotitoEasy"
        component={MichelLotitoEasy}
        durationInFrames={MLTOTAL}
        fps={MLFPS}
        width={720}
        height={1280}
      />
      {/* JessicaWatsonEasy: "At 16, She Sailed Around the World — Alone." (Video 57, True Toon Tales; 720x1280, 30 fps, 2396 frames = 79.85 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Jessica Watson 2009-2010 — 16 years old, solo non-stop around the world in Ella's Pink Lady (34 ft), 210 days, ~23,000 nautical miles, via Cape Horn and the Cape of Good Hope, capsized 4 times in an Atlantic storm (10 m waves, 70 kt winds), mast snapped by a cargo ship before departure, welcomed home in Sydney Harbour, Young Australian of the Year 2011. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="JessicaWatsonEasy"
        component={JessicaWatsonEasy}
        durationInFrames={JWTOTAL}
        fps={JWFPS}
        width={720}
        height={1280}
      />
      {/* DesmondDossEasy: "He Saved 75 Men Without Firing a Single Shot." (Video 54, True Toon Tales; 720x1280, 30 fps, 2265 frames = 75.5 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Desmond Doss 1945 — Hacksaw Ridge, Okinawa: 75 men lowered down the cliff on a rope in ~12 hours, unarmed medic, "Lord, please help me get one more", grenade + sniper wounds, Medal of Honor from Truman, golden cliff-top callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="DesmondDossEasy"
        component={DesmondDossEasy}
        durationInFrames={DDTOTAL}
        fps={DDFPS}
        width={720}
        height={1280}
      />
      {/* MartinStrelEasy: "He Swam the Entire Amazon River — 3,273 Miles in 66 Days." (Video 55, True Toon Tales; 720x1280, 30 fps, 2397 frames = 79.9 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Martin Strel 2007 — 5,268 km down the Amazon in 66 days at 52, piranhas, caiman, anaconda, the blood buckets, the stingray that stung his son, the New York-to-London analogy, the critical-condition finish at Belém, golden dock callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="MartinStrelEasy"
        component={MartinStrelEasy}
        durationInFrames={MSTOTAL}
        fps={MSFPS}
        width={720}
        height={1280}
      />
      {/* JoanGintherEasy: "She Won the Lottery Four Times — $20 Million." (Video 58, True Toon Tales; 720x1280, 30 fps, 2180 frames = 72.65 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Joan Ginther, Bishop, Texas 1993-2010 — 4 lottery wins totalling $20.4M, two winning tickets from the same little store (Times Market), lightning-four-times analogy, the 80,000-ticket explanation, golden street callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="JoanGintherEasy"
        component={JoanGintherEasy}
        durationInFrames={JGTOTAL}
        fps={JGFPS}
        width={720}
        height={1280}
      />
      {/* ShackletonEasy: "His Ship Was Crushed by Ice. He Brought Every Man Home Alive." (Video 48, True Toon Tales; 720x1280, 30 fps, 2471 frames = 82.4 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Shackleton 1914-1917 — Endurance trapped in Weddell pack ice Jan 1915, crushed 27 Oct 1915, sank 21 Nov 1915, 28 men camped on the ice, three lifeboats to Elephant Island Apr 1916, James Caird 800 miles to South Georgia, mountain crossing, ALL 28 rescued Aug 1916. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="ShackletonEasy"
        component={ShackletonEasy}
        durationInFrames={SKTOTAL}
        fps={SKFPS}
        width={720}
        height={1280}
      />
      {/* Everest1953Easy: "Two Men Stood on Top of the World for the First Time." (Video 47, True Toon Tales; 720x1280, 30 fps, 2528 frames = 84.27 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Everest 1953 — Hillary + Tenzing, first summit 29 May 1953, John Hunt's expedition, the frozen boots, the Hillary Step, 15 minutes on top, four flags, golden summit callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="Everest1953Easy"
        component={Everest1953Easy}
        durationInFrames={EVTOTAL}
        fps={EVFPS}
        width={720}
        height={1280}
      />
      {/* TitanicEasy: "The Biggest Ship Ever Built Split in Half and Sank in Two Hours." (Video 44, True Toon Tales; 720x1280, 30 fps, 2303 frames = 76.8 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. RMS Titanic 1912 — night sea + moon + neon waterline, four buff funnels, the 16-compartment cross-section flooding one by one, the ice-cube-tray cutaway, the band + lifeboats, the break in two, the wreck at -3,800 m. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="TitanicEasy"
        component={TitanicEasy}
        durationInFrames={TITOTAL}
        fps={TIFPS}
        width={720}
        height={1280}
      />
      {/* JoeSimpsonEasy: "He Crawled Five Miles on a Broken Leg — His Partner Cut the Rope." (Video 45, True Toon Tales; 720x1280, 30 fps, 2402 frames = 80.04 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Joe Simpson + Simon Yates 1985 — first ascent of Siula Grande west face (6,344 m, Peru), Yates falls through a cornice, Simpson breaks his right leg, Yates lowers him 3,000 ft, the rope is cut over a hidden cliff, Simpson falls into a crevasse, crawls out and crawls five miles to base camp in three days, golden reunion callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="JoeSimpsonEasy"
        component={JoeSimpsonEasy}
        durationInFrames={JSTOTAL}
        fps={JSFPS}
        width={720}
        height={1280}
      />
      {/* HughGlassEasy: "A Grizzly Bear Mauled Him — Then He Crawled 200 Miles to Safety." (Video 49, True Toon Tales; 720x1280, 30 fps, 2308 frames = 76.94 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Hugh Glass 1823 — the grizzly rearing over him, the charge and mauling, the bear dead, the shallow grave, Fitzgerald + Bridger walk away, the crawl in the bear hide, the driftwood raft down the Cheyenne, Fort Kiowa, he forgives Bridger, golden callback. Kualitas Referensi: Video Es Puter. HARUS BENER-BENER MIRIP ASLI. */}
      <Composition
        id="HughGlassEasy"
        component={HughGlassEasy}
        durationInFrames={HGTOTAL}
        fps={HGFPS}
        width={720}
        height={1280}
      />
      {/* TerryFoxEasy: "He Ran a Marathon a Day on One Leg. Then Canada Ran With Him." (Video 41, True Toon Tales; 720x1280, 30 fps, 2618 frames = 87.26 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Terry Fox 1980 — the Atlantic dip, a marathon a day on one leg, the van, the cheering towns, the stop at Thunder Bay, the big prosthetic leg + staircase cutaway, $24 million, the September run, golden callback. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="TerryFoxEasy"
        component={TerryFoxEasy}
        durationInFrames={TFTOTAL}
        fps={TFFPS}
        width={720}
        height={1280}
      />
      {/* LakeNyosEasy: "The Lake That Killed 1,746 People in Their Sleep." (Video 30, True Toon Tales; 720x1280, 30 fps, 2472 frames = 82.37 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Lake Nyos 1986 — the bubbling lake, the fountain eruption, the CO2 mist rolling downhill, the fallen villagers, the scientists, the giant soda-bottle cutaway, the degassing raft. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="LakeNyosEasy"
        component={LakeNyosEasy}
        durationInFrames={NYOSTOTAL}
        fps={NYOSFPS}
        width={720}
        height={1280}
      />
      {/* VesnaVulovicEasy: "She Fell Six Miles Out of the Sky — With No Parachute — and Lived." (Video 31, True Toon Tales; 720x1280, 30 fps, 2396 frames = 79.85 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Vesna Vulović 1972 — the DC-9 breaking into three pieces, the tail falling and crashing into the snow, Bruno Honke, the giant snow-mattress cutaway + rag doll, the medal ceremony. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="VesnaVulovicEasy"
        component={VesnaVulovicEasy}
        durationInFrames={VESTOTAL}
        fps={VESFPS}
        width={720}
        height={1280}
      />
      {/* PhilippePetitEasy: "He Danced on a Wire Between the Twin Towers." (Video 33, True Toon Tales; 720x1280, 30 fps, 2435 frames = 81.14 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Philippe Petit 1974 — the wire between the Twin Towers at 411 m, the night rigging (line + cable), the crossings (kneeling, lying down), the arrest, the wire-sag cutaway, Central Park, golden callback. Kualitas Referensi: Video Es Puter. */}
      {/* WojtekBearEasy: "A Bear Joined the Army — and Carried Artillery Shells." (Video 35, True Toon Tales; 720x1280, 30 fps, 2546 frames = 84.87 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Wojtek the Bear 1942-1963 — the shell-carrying hook, the Iran pass, the enlistment, Monte Cassino, the promotion, the crate cutaway, Edinburgh Zoo, the bronze statue. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="WojtekBearEasy"
        component={WojtekBearEasy}
        durationInFrames={WOJTEKTOTAL}
        fps={WOJTEKFPS}
        width={720}
        height={1280}
      />
      <Composition
        id="PhilippePetitEasy"
        component={PhilippePetitEasy}
        durationInFrames={PETITTOTAL}
        fps={PETITFPS}
        width={720}
        height={1280}
      />
      {/* HarrisonOkeneEasy: "He Survived 60 Hours at the Bottom of the Ocean." (Video 39, True Toon Tales; 720x1280, 30 fps, 2476 frames = 82.51 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Harrison Okene 2013 — the tugboat Jascon-4 flipped by a wave off Nigeria, the 30 m sinking, the officer's cabin air-pocket cutaway (raft, Coke bottle, rope), the diver's torch in the dark, the ghost recoil, the sponge + pressure explanation, the helmet + diving bell + decompression chamber, the diploma in golden light. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="HarrisonOkeneEasy"
        component={HarrisonOkeneEasy}
        durationInFrames={HARRISONTOTAL}
        fps={HARRISONFPS}
        width={720}
        height={1280}
      />
      {/* CherAmiEasy: "A Pigeon Flew Through Bullets to Save 194 Soldiers." (Video 38, True Toon Tales; 720x1280, 30 fps, 2641 frames = 88.02 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Cher Ami 1918 — the bullet-storm hook, the Lost Battalion in the ravine, own artillery firing, pigeons shot down, the note on his leg, the hit, the capsule cutaway, the loft landing, 194 men marching out, golden callback. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="CherAmiEasy"
        component={CherAmiEasy}
        durationInFrames={CHERAMITOTAL}
        fps={CHERAMIFPS}
        width={720}
        height={1280}
      />
      {/* CliffYoungEasy: "A 61-Year-Old Farmer in Overalls Won a 544-Mile Race." (Video 37, True Toon Tales; 720x1280, 30 fps, 2526 frames = 84.17 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Cliff Young 1983 — the outback road, the start line, the night camp, the 2 a.m. overtake, the feet cutaway + sliding box, the finish line, the farm callback with sheep. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="CliffYoungEasy"
        component={CliffYoungEasy}
        durationInFrames={CLIFFTOTAL}
        fps={CLIFFFPS}
        width={720}
        height={1280}
      />
      {/* DancingPlagueEasy: "She Started Dancing. Then the Whole City Couldn't Stop." (Video 29, True Toon Tales; 720x1280, 30 fps, 2304 frames = 76.8 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Dancing Plague 1518 — Frau Troffea, the spreading dance, the fallen dancers, the council's musicians, the stage cutaway, the chapel on the hill. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="DancingPlagueEasy"
        component={DancingPlagueEasy}
        durationInFrames={DPTOTAL}
        fps={DPFPS}
        width={720}
        height={1280}
      />
      {/* HalifaxEasy: "Two Ships Bumped — and One of Them Was a Floating Bomb" (Video 26, True Toon Tales; 720x1280, 30 fps, 2201 frames = 73.37 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Halifax Explosion 1917 — the two freighters, the hold cutaway, the blast, the fireworks warehouse, the relief train in the blizzard, the Boston Christmas tree. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="HalifaxEasy"
        component={HalifaxEasy}
        durationInFrames={HALTOTAL}
        fps={HALFPS}
        width={720}
        height={1280}
      />
      {/* PisaEasy: "The Tower That Started Falling Before They Finished Building It" (Video 28, True Toon Tales; 720x1280, 30 fps, 2448 frames = 81.60 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Leaning Tower of Pisa 1173-2001 — the tower leans before the third floor, floors grow 3->8 and curve like a banana, 5.5 deg in 1990, the foundation cutaway (soil sucked, tower settles back), Galileo's two balls drop together, tourists today at 3.97 deg. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="PisaEasy"
        component={PisaEasy}
        durationInFrames={PISATOTAL}
        fps={PISAFPS}
        width={720}
        height={1280}
      />
      {/* TamboraEasy: "A Volcano in Indonesia Stole Summer From the Whole World" (Video 27, True Toon Tales; 720x1280, 30 fps, 2442 frames = 81.38 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Tambora 1815 — the VEI-7 eruption, the ash column, the peak blown off, the shockwave, the ash curtain across the sun (cutaway), snow in June in New England, Mary Shelley writes Frankenstein in Geneva. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="TamboraEasy"
        component={TamboraEasy}
        durationInFrames={TBTOTAL}
        fps={TBFPS}
        width={720}
        height={1280}
      />
      {/* YamaguchiEasy: "He Survived the First Atomic Bomb — Then Walked Into the Second" (Video 25, True Toon Tales; 720x1280, 30 fps, 2302 frames = 76.73 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Tsutomu Yamaguchi 1945 — the Hiroshima street, the flash, the shelter, the train home, the boss who did not believe, the stone-in-pond cutaway, the second flash, the mushroom cloud far away, the golden garden. Respectful tone, tasteful light + smoke, never gore. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="YamaguchiEasy"
        component={YamaguchiEasy}
        durationInFrames={YAMTOTAL}
        fps={YAMFPS}
        width={720}
        height={1280}
      />
      {/* BaumgartnerEasy: "He Jumped From the Edge of Space — Faster Than Sound." (Video 36, True Toon Tales; 720x1280, 30 fps, 2637 frames = 87.91 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Felix Baumgartner 2012 — the balloon + capsule, the step above the Earth curve, the freefall at 843 mph / Mach 1.25, the flat spin, the fogged visor, the two-jars cutaway, the parachute landing, golden callback. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="BaumgartnerEasy"
        component={BaumgartnerEasy}
        durationInFrames={BAUMTOTAL}
        fps={BAUMFPS}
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
      {/* GreatStinkLong: "The Smell That Stopped Parliament." (Long 2, True Toon Tales; 1920x1080, 30 fps, 7565 frames = 252.17 s, voice 252.168 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. London 1858 — the Thames full of sewage, Parliament nearly fled, John Snow's Broad Street pump, Bazalgette's brick intercepting sewers. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="GreatStinkLong"
        component={GreatStinkLong}
        durationInFrames={GREATSTINKTOTAL}
        fps={GREATSTINKFPS}
        width={1920}
        height={1080}
      />
      {/* JulianeKoepckeLong: "She Fell Two Miles Out of the Sky — and Walked Out of the Jungle." (Long 3, True Toon Tales; 1920x1080, 30 fps, 7048 frames = 234.94 s, voice 234.936 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Peru 1971 — LANSA Flight 508, the lightning strike, the fall strapped to her seat, 11 days through the jungle, the loggers' hut, the canoe journey, Panguana. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="JulianeKoepckeLong"
        component={JulianeKoepckeLong}
        durationInFrames={JULIANETOTAL}
        fps={JULIANEFPS}
        width={1920}
        height={1080}
      />
      {/* NasseriAirportLong: "He Lived in an Airport for 18 Years. He Never Left." (Long 4, True Toon Tales; 1920x1080, 30 fps, 7052 frames = 235.08 s, voice 235.08 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Charles de Gaulle Airport 1988-2006 — Mehran Karimi Nasseri, the red bench, the stolen briefcase, the refused papers, the $250,000 cheque, the return in 2022. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="NasseriAirportLong"
        component={NasseriAirportLong}
        durationInFrames={NASSERITOTAL}
        fps={NASSERIFPS}
        width={1920}
        height={1080}
      />
      {/* MonaLisaTheftLong: "A Handyman Walked Out of the Louvre With the Mona Lisa." (Long 5, True Toon Tales; 1920x1080, 30 fps, 8076 frames = 269.18 s, voice 269.184 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Vincenzo Peruggia, Paris 1911-1913 — the storeroom, the four hooks, the service stairwell, the trunk with a false bottom, Florence, the trial, the modern queue. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="MonaLisaTheftLong"
        component={MonaLisaTheftLong}
        durationInFrames={MONALISATOTAL}
        fps={MONALISAFPS}
        width={1920}
        height={1080}
      />
      {/* VirginiaHallLong: "The Spy With the Wooden Leg the Nazis Could Never Catch." (Long 6, True Toon Tales; 1920x1080, 30 fps, 6781 frames = 226.04 s, voice 226.035 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Virginia Hall, France 1941-1944 — the Heckler network in Lyon, Barbie's wanted posters, the Mauzac escape, the snowy Pyrenees climb on her wooden leg Cuthbert, the old-peasant-woman disguise, the derailed train + blown bridges, the Distinguished Service Cross, the CIA centre. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="VirginiaHallLong"
        component={VirginiaHallLong}
        durationInFrames={VIRGINIATOTAL}
        fps={VIRGINIAFPS}
        width={1920}
        height={1080}
      />
      {/* KrakatoaEasy: "The Loudest Sound in History Came From a Volcano." (Video 24, True Toon Tales; 720x1280, 30 fps, 2583 frames = 86.09 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Krakatoa 1883 — the eruption, the steamship captain, the tsunami, the pressure-cooker cutaway, the globe + pressure wave, the blood-red sunset. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="KrakatoaEasy"
        component={KrakatoaEasy}
        durationInFrames={KRAKATOATOTAL}
        fps={KRAKATOAFPS}
        width={720}
        height={1280}
      />
      {/* VioletJessopEasy: "She Survived Three Shipwrecks — Including the Titanic." (Video 34, True Toon Tales; 720x1280, 30 fps, 2564 frames = 85.47 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Violet Jessop 1911-1916 — Olympic + Hawke, Titanic + lifeboat 16 + the baby, Britannic + the mine + the keel. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="VioletJessopEasy"
        component={VioletJessopEasy}
        durationInFrames={VIOLETTE_TOTAL}
        fps={VIOLETTEFPS}
        width={720}
        height={1280}
      />
      {/* AronRalstonEasy: "He Cut Off His Own Arm to Live. Then He Walked Out." (Video 40, True Toon Tales; 720x1280, 30 fps, 2501 frames = 83.35 s).
          EASY-RENDER version: no DOF/bloom, MSAA 0, shadow map 1024. Aron Ralston 2003 — the 800-pound boulder in Bluejohn Canyon, 127 hours, the dawn snap, the rappel, the desert hike, the slot-canyon cutaway, the helicopter, the climb. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="AronRalstonEasy"
        component={AronRalstonEasy}
        durationInFrames={ARTOTAL}
        fps={ARFPS}
        width={720}
        height={1280}
      />
      {/* KnightLoopholeEasy: "This Knight Found the Ultimate Loophole." (Video 96, True Toon Tales; 720x1280, 30 fps, 2096 frames = 69.88 s).
          EASY-RENDER version: ACES + MSAA 4 + GTAO + shadow map 4096. Sir Aldred at Westminster 1511 — the 1466 rules, the sawn lance, the shatter, the prize taken. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="KnightLoopholeEasy"
        component={KnightLoopholeEasy}
        durationInFrames={KLTOTAL}
        fps={KLFPS}
        width={720}
        height={1280}
      />
      {/* AncientJarEasy: "The Ancient Jar That Warned an Empire." (Video 98, True Toon Tales; 720x1280, 30 fps, 2121 frames = 70.68 s).
          EASY-RENDER version: ACES + MSAA 4 + GTAO + shadow map 4096. Zhang Heng's seismoscope, Luoyang 132 M — 8 dragons, the falling ball, the messenger from Longxi, the pendulum inside. Kualitas Referensi: Video Es Puter. */}
      <Composition
        id="AncientJarEasy"
        component={AncientJarEasy}
        durationInFrames={AJTOTAL}
        fps={AJFPS}
        width={720}
        height={1280}
      />
      {/* NOTE: 1920x1080 native (no --scale): Remotion 4.0.547 passes the unrounded product
          (1080*1.3333 = 1439.964) to stitchFramesToVideo, which rejects non-integers — so a 2K
          target would need a native 2560x1440 composition instead. Same 16:9 framing; the post
          chain scales pixel params with output size, so the look matches. */}
    </>
  );
};
