import { TourHover } from "./product-tour.component";

type Shot = "hero" | "heroBack" | "errors" | "performance" | "uptime";

// Boxes from scripts/product-shots hover.json; re-copy after a re-shoot.
export const SHOT_HOVER: Record<Shot, TourHover> = {
  hero: { top: 19.4, left: 7.54, width: 91.02, height: 5.3 },
  heroBack: { top: 0.77, left: 7.46, width: 7.74, height: 2.58 },
  errors: { top: 56.5, left: 7.54, width: 91.02, height: 7.1 },
  performance: { top: 51.2, left: 7.54, width: 91.02, height: 5.3 },
  uptime: { top: 22.5, left: 7.54, width: 91.02, height: 6.3 },
};
