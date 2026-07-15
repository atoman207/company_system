import { NextResponse } from "next/server";
import { AuthError } from "./auth";

// Wrap a route handler so thrown AuthErrors become proper HTTP responses.
export async function handle(
  fn: () => Promise<NextResponse> | NextResponse,
): Promise<NextResponse> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "内部エラー";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export function ok(data: unknown) {
  return NextResponse.json(data);
}
