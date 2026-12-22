import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { PrologueFilm, PROLOGUE_DURATION_FRAMES } from "./PrologueFilm";
import { ChapterPlayer, ChapterTimeline, computeTimelineFrames } from "./engine/ChapterPlayer";
import ch01Raw from "./timelines/ch01-mirror-and-boar.json";

export const ch01Timeline = ch01Raw as ChapterTimeline;
export const CH01_DURATION_FRAMES = computeTimelineFrames(ch01Timeline);
const EP_FADE = 14;
export const FULL_EP01_DURATION_FRAMES = PROLOGUE_DURATION_FRAMES + CH01_DURATION_FRAMES - EP_FADE;

export const FullEpisodeFilm: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#040408" }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={PROLOGUE_DURATION_FRAMES} name="Prologue">
        <PrologueFilm />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: EP_FADE })}
      />
      <TransitionSeries.Sequence durationInFrames={CH01_DURATION_FRAMES} name="Chapter1">
        <ChapterPlayer timeline={ch01Timeline} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
