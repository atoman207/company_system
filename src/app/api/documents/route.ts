import { requireUser } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import { handle, ok } from "@/lib/api";
import type { PersonDocument } from "@/lib/types";

export async function GET() {
  return handle(async () => {
    requireUser();
    const rows = db.listDocuments().slice();
    return ok(rows);
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    requireUser();
    const body = (await req.json()) as Partial<PersonDocument>;
    const doc: PersonDocument = {
      id: newId("doc"),
      employeeId: body.employeeId ?? "",
      type: body.type ?? "other",
      number: body.number ?? "",
      issueDate: body.issueDate ?? null,
      expiryDate: body.expiryDate ?? null,
      fileUrl: body.fileUrl || "/images/documents/placeholder.svg",
      notes: body.notes ?? "",
      createdAt: new Date().toISOString(),
    };
    const rows = db.listDocuments();
    rows.push(doc);
    db.saveDocuments(rows);
    return ok(doc);
  });
}
