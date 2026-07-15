import { cookies } from "next/headers";
import { db } from "./db";
import type { PublicUser, Role, User } from "./types";

// ---------------------------------------------------------------------------
// Demo-grade session handling.
//
// The session cookie simply holds the user id. For production you would sign or
// encrypt this value (e.g. with iron-session / JWT) and hash passwords. The API
// surface below is kept small so that upgrade is localized.
// ---------------------------------------------------------------------------

export const SESSION_COOKIE = "sa_session";

export function toPublicUser(u: User): PublicUser {
  const { password: _pw, ...rest } = u;
  return rest;
}

/** Returns the logged-in user (server-side) or null. */
export function getCurrentUser(): PublicUser | null {
  const id = cookies().get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const user = db.findUser(id);
  if (!user || !user.active) return null;
  return toPublicUser(user);
}

/** Throws a Response-friendly error object when the user is missing/underprivileged. */
export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export function requireUser(): PublicUser {
  const user = getCurrentUser();
  if (!user) throw new AuthError("認証が必要です", 401);
  return user;
}

export function requireRole(role: Role): PublicUser {
  const user = requireUser();
  if (role === "admin" && user.role !== "admin") {
    throw new AuthError("この操作には管理者権限が必要です", 403);
  }
  return user;
}

export function verifyCredentials(
  username: string,
  password: string,
): User | null {
  const user = db.findUserByUsername(username);
  if (!user || !user.active) return null;
  if (user.password !== password) return null;
  return user;
}
