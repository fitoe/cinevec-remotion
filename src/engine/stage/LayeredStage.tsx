import React from "react";

/**
 * Pillar 2 · Layered Stage Protocol (`src/engine/stage/LayeredStage.tsx`)
 *
 * Enforces strict Sandwich Z-Order so characters NEVER clip in front of desks or foreground props:
 *   1. bg          (Sky, walls, windows, far architecture)
 *   2. mid         (Midground furniture, chair backrests, distant traffic)
 *   3. actors      (All articulated VectorRig characters)
 *   4. fgOccluder  (Office desks, counters, foreground parallax bicycles/pillars)
 *   5. vfx         (Monochrome era light cones, dust motes, vignettes)
 */
export interface StageSlots {
  bg: React.ReactNode;
  mid?: React.ReactNode;
  fgOccluder?: React.ReactNode;
  vfx?: React.ReactNode;
}

export const CinemaStageSvg: React.FC<{
  slots: StageSlots;
  actors?: React.ReactNode;
  cameraTransform?: string;
}> = ({ slots, actors, cameraTransform }) => {
  return (
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <g transform={cameraTransform}>
        {slots.bg}
        {slots.mid}
        {actors}
        {slots.fgOccluder}
        {slots.vfx}
      </g>
    </svg>
  );
};
