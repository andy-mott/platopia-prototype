// Look of the live PeopleGather.ing app (dark mode), so prototypes here read like the real thing.
// Brand source: shortwave repo, webapp/app/base/theme/brand.ts (sage, apricot, lavender; Lora + DM Sans).
// Surface colors were sampled from a staging screenshot of Plan a Gathering.

export const PG = {
  page: "#1b1916",
  card: "#23211e",
  cardBorder: "#36322f",
  input: "#1f1d1a",
  inputBorder: "#82807c",
  tile: "#2f2d2a",
  tileIcon: "#23211e",
  muted: "#2a2825",
  text: "#ece8e2",
  textMuted: "#9d978e",
  primary: "#80b0a5",
  primaryText: "#16221f",
  primarySoft: "#2c3a36",
  secondary: "#d6aa8d",
  tertiary: "#a099b8",
  dotOff: "#47423e",
};

export const PG_FONTS = {
  heading: "'Lora', Georgia, serif",
  body: "'DM Sans', system-ui, sans-serif",
};

export const PG_RADIUS = { card: 28, button: 999, input: 18, tile: 22 };

const FONT_LINK_ID = "pg-fonts";

// Loads the app's two Google Fonts once per page.
export function loadPgFonts() {
  if (typeof document === "undefined" || document.getElementById(FONT_LINK_ID)) return;
  const link = document.createElement("link");
  link.id = FONT_LINK_ID;
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Lora:wght@500;600&display=swap";
  document.head.appendChild(link);
}
