import confetti from "canvas-confetti";

const BRAND_COLOURS = ["#ff5200", "#ffb347", "#1ba672", "#ffffff", "#7b2ff7"];

/** Short celebration burst from both sides. Skipped when the user prefers reduced motion. */
export const celebrate = () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const shared = { particleCount: 70, spread: 70, startVelocity: 45, colors: BRAND_COLOURS };
  void confetti({ ...shared, angle: 60, origin: { x: 0, y: 0.7 } });
  void confetti({ ...shared, angle: 120, origin: { x: 1, y: 0.7 } });
};
