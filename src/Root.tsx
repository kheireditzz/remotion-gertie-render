import React from "react";
import {Composition} from "remotion";
import {KontenVideo} from "./KontenVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KontenComUGC"
        component={KontenVideo}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
