/**
 * A new version installs in the background while the old one is already on screen. If nothing has been
 * touched yet, this switches to it right away. Otherwise it waits for the next time the app is opened,
 * so nobody loses a conversation or a quiz.
 */
export function switchToNewVersion(): void {
  // With no version installed before, the first one taking over isn't an update.
  if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) return;
  let touched = false;
  const onTouch = () => {
    touched = true;
  };
  window.addEventListener("pointerdown", onTouch, { once: true, capture: true });
  window.addEventListener("keydown", onTouch, { once: true, capture: true });
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (!touched) window.location.reload();
    },
    { once: true },
  );
}
