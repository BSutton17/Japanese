import type { TalkMode } from "./api";

export interface Settings {
  readAloud: boolean;
  /** Yuki offers something to talk about after a long silence. */
  offerTopics: boolean;
  /** The "Car or speakers" setting: holds the microphone while Yuki speaks, so she can't hear herself or a TV. */
  noisyRoom: boolean;
  /** Which tab is chosen in Talk. */
  talkMode: TalkMode;
  /** How fast Yuki talks, where 1 is her normal speed. */
  speed: number;
}

export const MIN_SPEED = 0.75;
export const MAX_SPEED = 1.25;

const STORAGE_KEY = "tutor.settings";
const DEFAULTS: Settings = { readAloud: true, offerTopics: true, noisyRoom: false, talkMode: "conversation", speed: 1 };

// A conversation checks these many times a second, so they're only read from storage once.
let current: Settings | undefined;

/** Anything stored by an older version, or edited by hand, falls back to a sensible value. */
function checked(stored: Partial<Settings>): Settings {
  const settings = { ...DEFAULTS, ...stored };
  if (settings.talkMode !== "conversation" && settings.talkMode !== "tutor") settings.talkMode = DEFAULTS.talkMode;
  settings.speed = typeof settings.speed === "number" && Number.isFinite(settings.speed)
    ? Math.min(MAX_SPEED, Math.max(MIN_SPEED, settings.speed))
    : DEFAULTS.speed;
  return settings;
}

export function getSettings(): Settings {
  if (current) return current;
  try {
    current = checked(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<Settings>);
  } catch {
    current = DEFAULTS;
  }
  return current;
}

export function saveSettings(settings: Settings): void {
  current = checked(settings);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage blocked: the setting still applies until the app closes.
  }
}
