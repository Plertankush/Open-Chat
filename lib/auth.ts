/**
 * Local stand-in for authentication while Planwise is frontend-only.
 * Every request belongs to one local user. Replace `auth()` when real accounts are added.
 */

export type UserType = "guest" | "regular";

export type LocalUser = {
  id: string;
  name: string;
  email: string;
  /** Profile picture number, 1 to 12. See `lib/avatars.ts`. */
  avatar: number;
  /** A picture the person uploaded, as a small image data URL. When set, it replaces the default avatar. */
  photo?: string;
  /** When the account was created, as an ISO date. */
  createdAt?: string;
  type: UserType;
};

export type Session = {
  user: LocalUser;
};

export const LOCAL_USER: LocalUser = {
  avatar: 1,
  email: "demo@example.com",
  id: "00000000-0000-4000-8000-000000000001",
  name: "Demo User",
  type: "regular",
};

export async function auth(): Promise<Session> {
  return { user: LOCAL_USER };
}
