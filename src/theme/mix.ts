const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** How `color` looks on `background` at the given opacity, as a colour that isn't see-through. */
export const mix = (color: string, background: string, opacity: number) => {
  const under = channels(background);
  const mixed = channels(color).map((value, i) =>
    Math.round(value * opacity + under[i] * (1 - opacity)),
  );
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};
