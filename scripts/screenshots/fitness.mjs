// Renders the fitness cards with a mock home and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/fitness.mjs
// Renders fitness-watch, fitness-drained, fitness-older, fitness-band, fitness-phone, fitness-sport, fitness-energy, fitness-activities,
// fitness-readiness, fitness-sleep-week, fitness-month, fitness-weight, fitness-weight-months, fitness-narrow, fitness-mini-watch, fitness-mini-drained, fitness-mini-phone and fitness-mini-zoom, each with its
// -dark twin.
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

const SCALE = { show_activities: false, show_energy: false, show_week: false };
// Stills: animations: false stills the runner, so a capture only changes when the card does (the GIFs: animations.mjs).
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
await shoot({
  prefix: "fitness",
  tag: "fitness-card",
  shots: [
    ...["watch", "drained", "older", "band", "phone", "sport"].flatMap((scene) => still(scene, { scene })),
    ...still("energy", { scene: "watch", open: "[data-fold=energy]", config: { show_measures: false, show_week: false } }),
    ...still("readiness", { scene: "watch", open: "[data-fold=why]", config: { show_activities: false, show_week: false } }),
    ...still("activities", { scene: "watch", open: "[data-fold=acts]", config: { show_measures: false, show_energy: false, show_route: true } }),
    ...still("sleep-week", { scene: "watch", open: "[data-ring=sleep]", config: { show_measures: false, show_activities: false, show_energy: false } }),
    ...still("month", { scene: "watch", open: "[data-trend=rhr]", config: { show_activities: false, show_energy: false, show_week: false } }),
    ...still("weight", { scene: "scale", open: "[data-trend=weight]", config: { ...SCALE } }),
    ...still("weight-months", { scene: "scale", open: "[data-days='183']", config: { ...SCALE, show_weight: true, weight_goal: 71.5 } }),
    ...still("narrow", { scene: "watch", width: 300 }),
  ],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "fitness-mini",
  tag: "fitness-mini-card",
  shots: [...["watch", "drained", "phone"].flatMap((scene) => still(scene, { scene })), ...still("zoom", { scene: "watch", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
