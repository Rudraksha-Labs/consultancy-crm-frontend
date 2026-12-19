"use client";

function assign(path: string): void {
  window.location.assign(path);
}

/**
 * Navigate with a full page load. Used when the session starts or ends: Next keeps visited routes
 * alive in hidden `<Activity>` boundaries, so a client-side navigation would leave the previous
 * session's screens (or the typed password) in the DOM. The function is the same on every render.
 */
export function useFullPageNavigation(): (path: string) => void {
  return assign;
}
