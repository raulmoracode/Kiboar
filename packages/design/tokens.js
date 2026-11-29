/**
 * The Kiboar palette as JavaScript values for surfaces that cannot read CSS,
 * such as the React Native POS. `tokens.css` mirrors these values for the web
 * apps; both live in this package so every product reads the same palette.
 */
export const kiboarColors = {
  background: "#0a0b0d",
  surface: "#0c0e11",
  elevated: "#111318",
  card: "rgba(255, 255, 255, 0.015)",
  cardPressed: "rgba(255, 255, 255, 0.04)",
  border: "rgba(255, 255, 255, 0.06)",
  borderStrong: "rgba(255, 255, 255, 0.16)",
  text: "#e4e4e7",
  textStrong: "#f4f4f5",
  muted: "#a1a1aa",
  faint: "#71717a",
  accent: "#bef264",
  accentSoft: "rgba(190, 242, 100, 0.12)",
  accentText: "#0a0b0d",
  warning: "#fdba74",
  warningSoft: "rgba(253, 186, 116, 0.12)",
  caution: "#fde047",
  cautionSoft: "rgba(253, 224, 71, 0.12)",
  danger: "#f87171",
  dangerSoft: "rgba(248, 113, 113, 0.12)",
};
