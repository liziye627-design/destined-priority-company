import { AbsoluteFill, Interactive, Track } from "remotion";
import { StoryDemo as Story } from "./Story";
import { BehindTheLetter as Behind } from "./Mechanic";
import { black } from "./Film";

// Exact same two sources as scripts/master.mjs, connected for timeline editing.
export const StoryDemo = Interactive.create({ Component: Story, layout: "absolute-fill", schema: {} });
export const BehindTheLetter = Interactive.create({ Component: Behind, layout: "absolute-fill", schema: {} });
export const FullDemo = () => (
  <AbsoluteFill style={black}>
    <Track name="实机主线与片后拆解">
      <StoryDemo name="有空再拍 · 八班实机" from={0} durationInFrames={4320} />
      <BehindTheLetter name="居民 Agent · 一张小纸条" from={4320} durationInFrames={1050} />
    </Track>
  </AbsoluteFill>
);
