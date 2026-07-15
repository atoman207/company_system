import { NextResponse } from "next/server";
import { requireRole, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { PersonDocument } from "@/lib/types";

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    requireUser();
    const row = db.findDocument(params.id);
    if (!row)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });
    return ok(row);
  });
}

export async function PUT(req: Request, { params }: Ctx) {
  return handle(async () => {
    requireUser();
    const rows = db.listDocuments();
    const idx = rows.findIndex((d) => d.id === params.id);
    if (idx === -1)
      return NextResponse.json({ error: "対象が見つかりません" }, { status: 404 });
    const patch = (await req.json()) as Partial<PersonDocument>;
    rows[idx] = { ...rows[idx], ...patch, id: rows[idx].id };
    db.saveDocuments(rows);
    return ok(rows[idx]);
  });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  return handle(async () => {
    requireRole("admin");
    db.saveDocuments(db.listDocuments().filter((d) => d.id !== params.id));
    return ok({ deleted: true });
  });
}
