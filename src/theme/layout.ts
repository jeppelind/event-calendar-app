// Spec 3. Heights are minimums: they grow with the phone's text size.
export const layout = {
  sideMargin: 20,
  /** What remains of the 104 high header below the status bar on the canvas. */
  headerContent: 58,
  menuButton: 56,
  menuTop: 8,
  menuBottom: 24,
  iconButton: 48,
  /** Between coloured rows. */
  rowGap: 3,
} as const;
