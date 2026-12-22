import type { SyntheticEvent } from "react";

// Neutral drawing with no brand on it, shown when a product has no working photo.
const PLACEHOLDER = "/images/tyre.svg";

/** Old records point at /src/assets/..., which only exists in development. */
export const tyreImage = (src?: string) => (!src || src.includes("/src/assets/") ? PLACEHOLDER : src);

export function onTyreImageError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (!img.src.endsWith(PLACEHOLDER)) img.src = PLACEHOLDER;
}
