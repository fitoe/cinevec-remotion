import React from "react";
import { Composition } from "remotion";
import { AssetBibleV2, ASSET_BIBLE_V2_FRAMES } from "./v2/AssetBibleV2";
import { PrologueFilm, PROLOGUE_DURATION_FRAMES } from "./PrologueFilm";
import { FullEpisodeFilm, FULL_EP01_DURATION_FRAMES, ch01Timeline, CH01_DURATION_FRAMES } from "./FullEpisodeFilm";
import { AssetBible, ASSET_BIBLE_FRAMES } from "./AssetBible";
import { ChapterPlayer } from "./engine/ChapterPlayer";
import { RebirthV2Ep01Film, REBIRTH_V2_EP01_FRAMES } from "./rebirth_v2/RebirthV2Ep01Film";
import { Rebirth3DEp01Film, REBIRTH_3D_EP01_FRAMES } from "./rebirth_3d/Rebirth3DEp01Film";
import { HuobaoAiEp01Film, HUOBAO_AI_EP01_FRAMES } from "./huobao_ep01/HuobaoAiEp01Film";
import { CinemaLabOpticsDemo, CINEMA_LAB_FRAMES } from "./cinema-lab/CinemaLabOpticsDemo";
import { CinemaLabHD2DStage, CINEMA_LAB_HD2D_FRAMES } from "./cinema-lab/CinemaLabHD2DStage";
import { FullBodyRigDemo, FULLBODY_RIG_DEMO_FRAMES } from "./cinema-lab/FullBodyRigDemo";
import { CinemaStorytellingDemo, STORYTELLING_DEMO_FRAMES } from "./cinema-lab/CinemaStorytellingDemo";
import { SnowWhiteV3Film, SNOW_WHITE_V3_FRAMES } from "./snow-white-v3/SnowWhiteV3Film";
import { TurnaroundSheetDemo, TURNAROUND_FRAMES } from "./cinema-lab/TurnaroundSheetDemo";
import { SnowWhiteV3Act2Film, SNOW_WHITE_V3_ACT2_FRAMES } from "./snow-white-v3/SnowWhiteV3Act2Film";
import { SnowWhiteV4Film, SNOW_WHITE_V4_FRAMES } from "./snow-white-v4/SnowWhiteV4Film";
import { AnimatedDrawingsVectorDemo, AD_VECTOR_DEMO_FRAMES } from "./mocap-ad/AnimatedDrawingsVectorDemo";
import { SpineActorDemo, SPINE_ACTOR_DEMO_FRAMES } from "./cinema-lab/SpineActorDemo";
import { FlatVectorStorybookDemo, FLAT_VECTOR_DEMO_FRAMES } from "./cinema-lab/FlatVectorStorybookDemo";
import { UniversalFlatActorDemo, UNIVERSAL_FLAT_DEMO_FRAMES } from "./cinema-lab/UniversalFlatActorDemo";
import { EvilQueenAssetSheet, EVIL_QUEEN_SHEET_FRAMES } from "./cinema-lab/EvilQueenAssetSheet";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EvilQueenAssetSheet"
        component={EvilQueenAssetSheet}
        durationInFrames={EVIL_QUEEN_SHEET_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="UniversalFlatDemo"
        component={UniversalFlatActorDemo}
        durationInFrames={UNIVERSAL_FLAT_DEMO_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="FlatVectorDemo"
        component={FlatVectorStorybookDemo}
        durationInFrames={FLAT_VECTOR_DEMO_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="SpineActorDemo"
        component={SpineActorDemo}
        durationInFrames={SPINE_ACTOR_DEMO_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="ADVectorDemo"
        component={AnimatedDrawingsVectorDemo}
        durationInFrames={AD_VECTOR_DEMO_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="SnowWhiteV4"
        component={SnowWhiteV4Film}
        durationInFrames={SNOW_WHITE_V4_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="SnowWhiteV3Act2"
        component={SnowWhiteV3Act2Film}
        durationInFrames={SNOW_WHITE_V3_ACT2_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="TurnaroundSheet"
        component={TurnaroundSheetDemo}
        durationInFrames={TURNAROUND_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="SnowWhiteV3"
        component={SnowWhiteV3Film}
        durationInFrames={SNOW_WHITE_V3_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="CinemaStorytellingDemo"
        component={CinemaStorytellingDemo}
        durationInFrames={STORYTELLING_DEMO_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="FullBodyRigDemo"
        component={FullBodyRigDemo}
        durationInFrames={FULLBODY_RIG_DEMO_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="CinemaLabOptics"
        component={CinemaLabOpticsDemo}
        durationInFrames={CINEMA_LAB_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="CinemaLabHD2D"
        component={CinemaLabHD2DStage}
        durationInFrames={CINEMA_LAB_HD2D_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="HuobaoAiEp01"
        component={HuobaoAiEp01Film}
        durationInFrames={HUOBAO_AI_EP01_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="Rebirth3DEp01"
        component={Rebirth3DEp01Film}
        durationInFrames={REBIRTH_3D_EP01_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="RebirthV2Ep01"
        component={RebirthV2Ep01Film}
        durationInFrames={REBIRTH_V2_EP01_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="GrimmFullEp01"
        component={FullEpisodeFilm}
        durationInFrames={FULL_EP01_DURATION_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="AssetBibleV2"
        component={AssetBibleV2}
        durationInFrames={ASSET_BIBLE_V2_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="GrimmPrologue"
        component={PrologueFilm}
        durationInFrames={PROLOGUE_DURATION_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
      <Composition
        id="GrimmChapter1"
        component={() => <ChapterPlayer timeline={ch01Timeline} />}
        durationInFrames={CH01_DURATION_FRAMES}
        fps={ch01Timeline.fps}
        width={1280}
        height={720}
      />
      <Composition
        id="AssetBible"
        component={AssetBible}
        durationInFrames={ASSET_BIBLE_FRAMES}
        fps={24}
        width={1280}
        height={720}
      />
    </>
  );
};
