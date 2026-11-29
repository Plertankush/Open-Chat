/**
 * Profile picture: one default picture (`public/avatar.svg`) is used for everyone.
 * A person can still upload their own photo in Settings > Profile.
 * The id stays a number so the user shape does not change.
 */

export const AVATAR_COUNT = 1;

export function isAvatarId(value: unknown): value is number {
  return value === 1;
}

export function getAvatarSrc(_id?: number): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/avatar.svg`;
}

export function pickRandomAvatar(): number {
  return 1;
}
