import type { SyntheticEvent } from "react";

// Neutral drawing with no brand on it, shown when a product has no working photo.
const PLACEHOLDER = "/images/tyre.svg";

/** Old records point at files that only exist in development, or at a car photo the old form filled in by itself. */
export const tyreImage = (src?: string) => (!src || /\/src\/assets\/|photo-1542282088-fe8426682b8f/.test(src) ? PLACEHOLDER : src);

export function onTyreImageError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
}
