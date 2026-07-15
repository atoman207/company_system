// Formatting helpers shared across client and server components.

export function formatYen(n: number): string {
  return `¥${n.toLocaleString("ja-JP")}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "―";
  // Accept both YYYY-MM-DD and full ISO strings.
  const d = iso.length <= 10 ? iso : iso.slice(0, 10);
  return d.replace(/-/g, "/");
}

export function ageFromBirthDate(birthDate: string, today: Date): number | null {
  if (!birthDate) return null;
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return null;
  let age = today.getFullYear() - b.getFullYear();
  const m = today.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < b.getDate())) age--;
  return age;
}

/** Days until expiry (negative = already expired). */
export function daysUntil(dateIso: string | null, today: Date): number | null {
  if (!dateIso) return null;
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return null;
  const ms = d.getTime() - new Date(today.toDateString()).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export type ExpiryLevel = "expired" | "soon" | "ok" | "none";

/** Classify an expiry date into a warning level (soon = within 60 days). */
export function expiryLevel(
  dateIso: string | null,
  today: Date,
  soonDays = 60,
): ExpiryLevel {
  const days = daysUntil(dateIso, today);
  if (days === null) return "none";
  if (days < 0) return "expired";
  if (days <= soonDays) return "soon";
  return "ok";
}
