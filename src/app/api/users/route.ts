import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { User } from "@/lib/types";

export async function GET() {
  return handle(async () => {
    requireRole("admin");
    // Never leak passwords.
    const rows = db.listUsers().map(({ password: _pw, ...rest }) => rest);
    return ok(rows);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    requireRole("admin");
    const body = (await req.json()) as Partial<User>;
    if (!body.username || !body.password) {
      return NextResponse.json(
        { error: "ユーザー名とパスワードは必須です" },
        { status: 400 },
      );
    }
    if (db.findUserByUsername(body.username)) {
      return NextResponse.json(
        { error: "そのユーザー名は既に使用されています" },
        { status: 400 },
      );
    }
    const user: User = {
      id: newId("user"),
      username: body.username,
      password: body.password,
      name: body.name ?? body.username,
      role: body.role === "admin" ? "admin" : "user",
      active: body.active ?? true,
      createdAt: new Date().toISOString(),
    };
    const rows = db.listUsers();
    rows.push(user);
    db.saveUsers(rows);
    const { password: _pw, ...safe } = user;
    return ok(safe);
  });
}
