import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { User } from "@/lib/types";

type Ctx = { params: { id: string } };

export async function PUT(req: Request, { params }: Ctx) {
  return handle(async () => {
    const me = requireRole("admin");
    const rows = db.listUsers();
    const idx = rows.findIndex((u) => u.id === params.id);
    if (idx === -1)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });

    const patch = (await req.json()) as Partial<User>;

    // Guard: an admin must not lock themselves out (deactivate/demote self).
    if (me.id === params.id) {
      if (patch.active === false || (patch.role && patch.role !== "admin")) {
        return NextResponse.json(
          { error: "自分自身の管理者権限・有効状態は変更できません" },
          { status: 400 },
        );
      }
    }

    const updated: User = {
      ...rows[idx],
      ...patch,
      id: rows[idx].id,
      // Only overwrite the password when a non-empty value is supplied.
      password: patch.password ? patch.password : rows[idx].password,
    };
    rows[idx] = updated;
    db.saveUsers(rows);
    const { password: _pw, ...safe } = updated;
    return ok(safe);
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const me = requireRole("admin");
    if (me.id === params.id) {
      return NextResponse.json(
        { error: "自分自身は削除できません" },
        { status: 400 },
      );
    }
    db.saveUsers(db.listUsers().filter((u) => u.id !== params.id));
    return ok({ deleted: true });
  });
}
