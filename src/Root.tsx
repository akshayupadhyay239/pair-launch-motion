import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import { PairLaunch } from "./PairLaunch";
import "./fonts"; // @remotion/fonts holds every render (delayRender) until the faces are loaded
import { defaultPairLaunchProps, pairLaunchSchema, type PairLaunchProps } from "./schema";

const FPS = 30;

// Duration comes from the props, so a JSON entry can ask for a longer hold.
const calculateMetadata: CalculateMetadataFunction<PairLaunchProps> = ({ props }) => ({
  durationInFrames: Math.round(props.durationInSeconds * FPS),
});

// Same component, three canvases: the layout scales from min(width, height).
const FORMATS = [
  { id: "PairLaunch", width: 1920, height: 1080 },
  { id: "PairLaunchVertical", width: 1080, height: 1920 },
  { id: "PairLaunchSquare", width: 1080, height: 1080 },
] as const;

export const RemotionRoot: React.FC = () => (
  <>
    {FORMATS.map((f) => (
      <Composition
        key={f.id}
        id={f.id}
        component={PairLaunch}
        schema={pairLaunchSchema}
        defaultProps={defaultPairLaunchProps}
        calculateMetadata={calculateMetadata}
        durationInFrames={240}
        fps={FPS}
        width={f.width}
        height={f.height}
      />
    ))}
  </>
);
