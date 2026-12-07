import { CalculateMetadataFunction, Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ElectronicaBasicaTikTok } from "./ElectronicaBasicaTikTok";
import { VIDEO as ELECTRONICA_VIDEO } from "./configElectronica";
import { TallerNodoDaily } from "./daily/TallerNodoDaily";
import { DEFAULT_DAILY_PROPS, type DailyProps } from "./daily/types";

/** La duración sale de props.json: cada día el audio manda. */
const dailyMetadata: CalculateMetadataFunction<DailyProps> = ({ props }) => {
  return {
    durationInFrames: Math.max(props.durationInFrames ?? 300, 30),
    fps: props.fps ?? 30,
    width: props.width ?? 1080,
    height: props.height ?? 1920,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />

      {/* Electrónica básica para empezar con el ESP32 (8 escenas). */}
      <Composition
        id="ElectronicaBasicaTikTok"
        component={ElectronicaBasicaTikTok}
        durationInFrames={ELECTRONICA_VIDEO.durationInFrames}
        fps={ELECTRONICA_VIDEO.fps}
        width={ELECTRONICA_VIDEO.width}
        height={ELECTRONICA_VIDEO.height}
      />

      {/* Video diario generado por el pipeline (props JSON). */}
      <Composition
        id="TallerNodoDaily"
        component={TallerNodoDaily}
        defaultProps={DEFAULT_DAILY_PROPS}
        calculateMetadata={dailyMetadata}
        durationInFrames={DEFAULT_DAILY_PROPS.durationInFrames}
        fps={DEFAULT_DAILY_PROPS.fps}
        width={DEFAULT_DAILY_PROPS.width}
        height={DEFAULT_DAILY_PROPS.height}
      />
    </>
  );
};
