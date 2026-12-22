import React from "react";
import { AutoBoar } from "./AutoBoar";
import { AutoCastle } from "./AutoCastle";
import { AutoCottage } from "./AutoCottage";
import { AutoCrown } from "./AutoCrown";
import { AutoDagger } from "./AutoDagger";
import { AutoForest } from "./AutoForest";
import { AutoLantern } from "./AutoLantern";
import { AutoMirror } from "./AutoMirror";
import { AutoPrince } from "./AutoPrince";
import { AutoPrincess } from "./AutoPrincess";
import { AutoRedApple } from "./AutoRedApple";
import { AutoRibbon } from "./AutoRibbon";

export const IMPORTED_SVG_ASSETS: { id: string; label: string; Component: React.FC<{ opacity?: number }> }[] = [
  { id: "auto_boar", label: "auto boar", Component: AutoBoar },
  { id: "auto_castle", label: "auto castle", Component: AutoCastle },
  { id: "auto_cottage", label: "auto cottage", Component: AutoCottage },
  { id: "auto_crown", label: "auto crown", Component: AutoCrown },
  { id: "auto_dagger", label: "auto dagger", Component: AutoDagger },
  { id: "auto_forest", label: "auto forest", Component: AutoForest },
  { id: "auto_lantern", label: "auto lantern", Component: AutoLantern },
  { id: "auto_mirror", label: "auto mirror", Component: AutoMirror },
  { id: "auto_prince", label: "auto prince", Component: AutoPrince },
  { id: "auto_princess", label: "auto princess", Component: AutoPrincess },
  { id: "auto_red_apple", label: "auto red apple", Component: AutoRedApple },
  { id: "auto_ribbon", label: "auto ribbon", Component: AutoRibbon },
];
