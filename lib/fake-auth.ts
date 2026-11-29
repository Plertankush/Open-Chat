import type { LocalUser } from "@/lib/auth";
import { isAvatarId, pickRandomAvatar } from "@/lib/avatars";

/**
 * Pretend sign-in for the frontend-only preview: remembers a name and email in this browser.
 * Nothing is checked or sent anywhere. Replace with real authentication when the backend exists.
 */

const STORAGE_KEY = "planwise:auth:v1";
const AVATARS_KEY = "planwise:avatars:v1";
const CREATED_KEY = "planwise:created:v1";

export type StoredUser = Pick<LocalUser, "name" | "email" | "avatar" | "photo" | "createdAt">;

/** `unknown` is what the server (and the first client render) sees, before storage can be read. */
export type AuthStatus = "unknown" | "signedIn" | "signedOut";

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: StoredUser | null | undefined;

function read(): StoredUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as StoredUser;
    }
  } catch {
    // Blocked or invalid storage counts as signed out.
  }
  return null;
}

function readAvatars(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(AVATARS_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<string, number>;
    }
  } catch {
    // Blocked or invalid storage: every sign-in then gets a fresh random picture.
  }
  return {};
}

/** A new email gets a random profile picture. The same email gets the same one on every later sign-in. */
function avatarFor(email: string): number {
  const key = email.trim().toLowerCase();
  const avatars = readAvatars();
  if (isAvatarId(avatars[key])) {
    return avatars[key];
  }
  const avatar = pickRandomAvatar();
  try {
    window.localStorage.setItem(
      AVATARS_KEY,
      JSON.stringify({ ...avatars, [key]: avatar })
    );
  } catch {
    // The picture is not remembered after the page closes.
  }
  return avatar;
}

/** The first time an e-mail signed in is its creation date. Later sign-ins keep it. */
function createdAtFor(email: string): string {
  const key = email.trim().toLowerCase();
  let created: Record<string, string> = {};
  try {
    created = JSON.parse(window.localStorage.getItem(CREATED_KEY) ?? "{}") as Record<string, string>;
  } catch {
    // Invalid storage: the date starts again from now.
  }
  if (created[key]) {
    return created[key];
  }
  const createdAt = new Date().toISOString();
  try {
    window.localStorage.setItem(CREATED_KEY, JSON.stringify({ ...created, [key]: createdAt }));
  } catch {
    // The date is not remembered after the page closes.
  }
  return createdAt;
}

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (cache === undefined) {
    cache = read();
  }
  return cache;
}

export function getAuthStatus(): AuthStatus {
  return getStoredUser() ? "signedIn" : "signedOut";
}

export function getServerAuthStatus(): AuthStatus {
  return "unknown";
}

export function signIn(details: Pick<StoredUser, "name" | "email">): void {
  const user: StoredUser = {
    ...details,
    avatar: avatarFor(details.email),
    createdAt: createdAtFor(details.email),
  };
  cache = user;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Not remembered after the page closes. Still signed in until then.
  }
  emit();
}

/** Changes the name, the avatar or the uploaded photo of the signed-in person. Pass `photo: undefined` to remove the photo. */
export function updateProfile(
  changes: Partial<Pick<StoredUser, "name" | "avatar" | "photo">>
): void {
  const current = getStoredUser();
  if (!current) {
    return;
  }

  const user: StoredUser = { ...current, ...changes };
  cache = user;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    window.localStorage.setItem(
      AVATARS_KEY,
      JSON.stringify({
        ...readAvatars(),
        [user.email.trim().toLowerCase()]: user.avatar,
      })
    );
  } catch {
    // The change lasts until the page closes.
  }
  emit();
}

export function signOut(): void {
  cache = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to remove.
  }
  emit();
}

export function subscribeAuth(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
