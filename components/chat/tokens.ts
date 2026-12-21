import type { TextStyle } from 'react-native';

/**
 * Shared style tokens for the chat UI (bubbles and cards).
 * Colours here are only the values already used by the chat screen and cards;
 * add a new colour only if it already exists elsewhere in the app.
 */

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
} as const;

export const type = {
  caption: { fontSize: 11, lineHeight: 14, fontWeight: '400' },
  body: { fontSize: 14, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 16, fontWeight: '600' },
  title: { fontSize: 16, lineHeight: 20, fontWeight: '600' },
  heading: { fontSize: 20, lineHeight: 24, fontWeight: '600' },
} as const satisfies Record<string, TextStyle>;

export const colors = {
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.78)',
  textMuted: 'rgba(255, 255, 255, 0.7)',
  accentText: '#4D007A',
  success: '#6DFF99',
  pending: '#f1d900',
  /** Default card surface (summary, confirmation, prompt cards, user bubble). */
  surface: 'rgba(194, 192, 192, 0.24)',
  /** Assistant bubble surface. */
  surfaceMuted: 'rgba(71, 71, 71, 0.36)',
  /** Darker surface behind the seat map. */
  surfaceDark: 'rgba(0, 0, 0, 0.24)',
  /** Inner panels inside a card (ticket panel, selected-seat summary). */
  panel: 'rgba(32, 0, 48, 0.22)',
  divider: 'rgba(255, 255, 255, 0.25)',
  buttonPrimary: '#FFFFFF',
  optionSurface: 'rgba(255, 255, 255, 0.08)',
  optionBorder: 'rgba(255, 255, 255, 0.3)',
} as const;

/** Shared container styles: every top-level chat card and every inner panel. */
export const card = {
  borderRadius: radius.lg,
  padding: spacing.lg,
} as const;

export const panel = {
  borderRadius: radius.md,
  padding: spacing.md,
} as const;

/** Chat bubbles use the card radius so bubbles and cards line up. */
export const bubble = {
  borderRadius: radius.lg,
  paddingHorizontal: spacing.lg,
  paddingVertical: spacing.md,
} as const;

/** Pressed feedback shared by every tappable item (never applied when disabled). */
export const pressedFeedback = {
  opacity: 0.72,
  transform: [{ scale: 0.97 }],
} as const;

/** Disabled look shared by every tappable item. */
export const disabledLook = {
  opacity: 0.55,
} as const;
