import { FullDemo, StoryDemo, BehindTheLetter } from "./Composition";
import { Trailer } from "./Trailer";
import { Still, Composition } from "remotion";
import { Poster, CasePoster, Brand } from "./Print";
import { CreatorDemo } from "./CreatorDemo";
import { ResidentVisits } from "./ResidentVisits";
import { Encore, EncoreLong } from "./Encore";
export const RemotionRoot = () => (
  <>
    <Composition
      id="Encore"
      component={Encore}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={5370}
    />
    <Composition
      id="EncoreLong"
      component={EncoreLong}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={8400}
    />
    <Composition
      id="CreatorDemo"
      component={CreatorDemo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={4500}
    />
    {["Camera", "Flower", "Ferry"].map((key, pair) => (
      <Composition
        key={key}
        id={"Visit" + key}
        component={ResidentVisits}
        defaultProps={{ pair }}
        width={1920}
        height={1080}
        fps={15}
        durationInFrames={240}
      />
    ))}
    <Composition
      id="FullDemo"
      component={FullDemo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={5370}
    />
    <Composition
      id="StoryDemo"
      component={StoryDemo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={4320}
    />
    <Composition
      id="Trailer"
      component={Trailer}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1080}
    />
    <Composition
      id="BehindTheLetter"
      component={BehindTheLetter}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1050}
    />
    <Still id="Cover" component={Poster} width={1920} height={1080} />
    <Still id="TeaserCover" component={Brand} width={1920} height={1080} />
    <Still id="BranchCover" component={CasePoster} width={1920} height={1080} />
  </>
);
