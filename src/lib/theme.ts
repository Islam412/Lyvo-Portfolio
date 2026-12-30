export type ThemeValues = {
  fontFamily: string;
  fontSizeBase: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  borderColor: string;
  layoutMode: string;
  containerWidth: string;
  borderRadius: string;
};

export const DEFAULT_THEME: ThemeValues = {
  fontFamily: 'system-ui, -apple-system, sans-serif',
  fontSizeBase: '1rem',
  primaryColor: '#6366f1',
  secondaryColor: '#cbd5e1',
  backgroundColor: '#ffffff',
  surfaceColor: '#f8fafc',
  textColor: '#0f172a',
  borderColor: '#e2e8f0',
  layoutMode: 'default',
  containerWidth: '1200px',
  borderRadius: '1rem',
};

export const THEME_FIELDS = Object.keys(DEFAULT_THEME) as (keyof ThemeValues)[];

function safeValue(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[;{}<>]/g, '').trim();
  return cleaned.length > 0 ? cleaned.slice(0, 200) : fallback;
}

export function normalizeTheme(input: Partial<Record<keyof ThemeValues, unknown>>): ThemeValues {
  const result = { ...DEFAULT_THEME };
  for (const field of THEME_FIELDS) {
    if (input[field] !== undefined) {
      result[field] = safeValue(input[field], DEFAULT_THEME[field]);
    }
  }
  return result;
}

export function buildThemeCss(input: Partial<ThemeValues>): string {
  const t = normalizeTheme(input);
  const mutedText = `color-mix(in srgb, ${t.textColor} 68%, transparent)`;
  const onPrimary = '#ffffff';
  // Light palette is scoped to html:not(.dark) so the dark palette in
  // globals.css is never overridden when dark mode is active.
  return `html:root{
  --font-sans: ${t.fontFamily};
  --container-width: ${t.containerWidth};
  --radius: ${t.borderRadius};
  font-size: ${t.fontSizeBase};
}
html:not(.dark){
  --primary: ${t.primaryColor};
  --primary-foreground: ${onPrimary};
  --ring: ${t.primaryColor};
  --background: ${t.backgroundColor};
  --foreground: ${t.textColor};
  --card: ${t.surfaceColor};
  --card-foreground: ${t.textColor};
  --popover: ${t.surfaceColor};
  --popover-foreground: ${t.textColor};
  --secondary: ${t.secondaryColor};
  --secondary-foreground: ${t.textColor};
  --muted: ${t.secondaryColor};
  --muted-foreground: ${mutedText};
  --accent: ${t.secondaryColor};
  --accent-foreground: ${t.textColor};
  --border: ${t.borderColor};
  --input: ${t.borderColor};
}
html.dark{
  --primary: ${t.primaryColor};
  --primary-foreground: ${onPrimary};
  --ring: ${t.primaryColor};
}`;
}
