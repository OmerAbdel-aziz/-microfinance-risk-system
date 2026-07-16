import type { Application } from "@/lib/types/application";

const COOKIE_NAME = "mutaman-apps";

export function parseStoredApps(raw: string): Application[] {
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    return [];
  }
}

export function readAppsFromCookie(cookieHeader: string): Application[] {
  const match = cookieHeader.match(
    new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`)
  );
  return match ? parseStoredApps(match[1]) : [];
}
