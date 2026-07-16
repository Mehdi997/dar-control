import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { vehicleLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [row] = await db.insert(vehicleLogs).values(body).returning();
  return NextResponse.json(row);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(vehicleLogs).where(eq(vehicleLogs.id, Number(id)));
  return NextResponse.json({ ok: true });
}
