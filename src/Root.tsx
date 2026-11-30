import React from "react";
import { Composition } from "remotion";

import { BridgeShort } from "./videos/bridge/Bridge";
import { FPS as B_FPS, TOTAL as B_TOTAL } from "./videos/bridge/story";

import { GertieShort } from "./videos/gertie/Gertie";
import { FPS as G_FPS, TOTAL as G_TOTAL } from "./videos/gertie/story";

import { StHelensShort } from "./videos/st-helens/StHelens";
import { FPS as S_FPS, TOTAL as S_TOTAL } from "./videos/st-helens/story";

import { WrightShort } from "./videos/wright-brothers/Wright";
import { FPS as W_FPS, TOTAL as W_TOTAL } from "./videos/wright-brothers/story";

import { MolassesShort } from "./videos/molasses/Molasses";
import { FPS as M_FPS, TOTAL as M_TOTAL } from "./videos/molasses/story";

import { MolassesVertical } from "./videos/molasses-vertical/Molasses";
import { FPS as MV_FPS, TOTAL as MV_TOTAL } from "./videos/molasses-vertical/story";

import { AlaskaShort } from "./videos/alaska-quake/Alaska";
import { FPS as A_FPS, TOTAL as A_TOTAL } from "./videos/alaska-quake/story";

import { Apollo11Short } from "./videos/apollo-11/Apollo11";
import { FPS as A11_FPS, TOTAL as A11_TOTAL } from "./videos/apollo-11/story";

import { Apollo13Short } from "./videos/apollo-13/Apollo13";
import { FPS as A13_FPS, TOTAL as A13_TOTAL } from "./videos/apollo-13/story";

import { ChicagoShort } from "./videos/chicago-fire/Chicago";
import { FPS as C_FPS, TOTAL as C_TOTAL } from "./videos/chicago-fire/story";

import { HindenburgShort } from "./videos/hindenburg/Hindenburg";
import { FPS as H_FPS, TOTAL as H_TOTAL } from "./videos/hindenburg/story";

import { HudsonShort } from "./videos/hudson/Hudson";
import { FPS as HUD_FPS, TOTAL as HUD_TOTAL } from "./videos/hudson/story";

import { NiagaraShort } from "./videos/niagara-barrel/Niagara";
import { FPS as N_FPS, TOTAL as N_TOTAL } from "./videos/niagara-barrel/story";

import { NiagaraEasy } from "./videos/niagara-easy/NiagaraEasy";
import { FPS as NE_FPS, TOTAL as NE_TOTAL } from "./videos/niagara-easy/story";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="GertieShort" component={GertieShort} durationInFrames={G_TOTAL} fps={G_FPS} width={1080} height={1920} />
      <Composition id="BridgeShort" component={BridgeShort} durationInFrames={B_TOTAL} fps={B_FPS} width={1080} height={1920} />
      <Composition id="StHelensShort" component={StHelensShort} durationInFrames={S_TOTAL} fps={S_FPS} width={1080} height={1920} />
      <Composition id="WrightShort" component={WrightShort} durationInFrames={W_TOTAL} fps={W_FPS} width={1080} height={1920} />
      <Composition id="AlaskaShort" component={AlaskaShort} durationInFrames={A_TOTAL} fps={A_FPS} width={1080} height={1920} />
      <Composition id="Apollo11Short" component={Apollo11Short} durationInFrames={A11_TOTAL} fps={A11_FPS} width={1080} height={1920} />
      <Composition id="Apollo13Short" component={Apollo13Short} durationInFrames={A13_TOTAL} fps={A13_FPS} width={1080} height={1920} />
      <Composition id="ChicagoShort" component={ChicagoShort} durationInFrames={C_TOTAL} fps={C_FPS} width={1080} height={1920} />
      <Composition id="HindenburgShort" component={HindenburgShort} durationInFrames={H_TOTAL} fps={H_FPS} width={1080} height={1920} />
      <Composition id="HudsonShort" component={HudsonShort} durationInFrames={HUD_TOTAL} fps={HUD_FPS} width={1080} height={1920} />
      <Composition id="NiagaraShort" component={NiagaraShort} durationInFrames={N_TOTAL} fps={N_FPS} width={1080} height={1920} />
      <Composition id="NiagaraEasy" component={NiagaraEasy} durationInFrames={NE_TOTAL} fps={NE_FPS} width={720} height={1280} />
      <Composition id="MolassesShort" component={MolassesShort} durationInFrames={M_TOTAL} fps={M_FPS} width={1920} height={1080} />
      <Composition id="MolassesVertical" component={MolassesVertical} durationInFrames={MV_TOTAL} fps={MV_FPS} width={1080} height={1920} />
    </>
  );
};
