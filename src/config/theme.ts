/**
 * Visual theme — colors and typography.
 *
 * Change colors here; they are applied to the whole site as CSS variables
 * (see src/app/layout.tsx) and are available in Tailwind as, for example,
 * `bg-walnut`, `text-cream`, `border-timber`.
 *
 * Fonts are loaded in src/config/fonts.ts (Next.js requires font loaders to be
 * called there). To change a font, edit that file.
 */

export const palette = {
  /** Dark walnut — primary text, dark surfaces. */
  walnut: "#3B2B21",
  /** Aged timber — secondary text, rules and borders. */
  timber: "#806044",
  /** Natural stone — quiet surfaces and placeholders. */
  stone: "#B5AC98",
  /** Warm amber — accents, focus rings, highlights. */
  amber: "#D5B17B",
  /** Forest green — links and small accents. */
  forest: "#343D32",
  /** Warm cream — page background. */
  cream: "#F2EBDD",
} as const;

/**
 * How the palette is used. Components use these role names, so you can
 * re-map roles without touching components.
 */
export const colorRoles = {
  background: palette.cream,
  surface: "#EAE1D0",
  foreground: palette.walnut,
  muted: "#6E5640",
  rule: "#CDBFA7",
  accent: palette.amber,
  link: palette.forest,
  inverseBackground: palette.walnut,
  inverseForeground: palette.cream,
  placeholder: palette.stone,
} as const;

/**
 * Labels on the listening room's objects. The background is see-through so
 * the room shows behind it; the text stays solid. Keep the resting alpha at
 * 0.6 or above so the small text stays readable over the darkest objects.
 */
export const roomLabelColors = {
  background: "rgb(220 220 220 / 0.65)",
  backgroundActive: "rgb(236 236 236 / 0.88)",
  text: palette.walnut,
} as const;

export type PaletteName = keyof typeof palette;
export type ColorRole = keyof typeof colorRoles;

/** Returns the CSS variables that globals.css maps into Tailwind. */
export function themeCssVariables(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [name, value] of Object.entries(palette)) vars[`--palette-${name}`] = value;
  for (const [role, value] of Object.entries(colorRoles)) vars[`--role-${kebab(role)}`] = value;
  return vars;
}

function kebab(value: string) {
  return value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

export const typography = {
  /** Editorial serif for headings (see fonts.ts). */
  headingFamily: "Newsreader",
  /** Readable sans-serif for body text (see fonts.ts). */
  bodyFamily: "Instrument Sans",
  /** Comfortable reading width for long text. */
  measure: "68ch",
} as const;
