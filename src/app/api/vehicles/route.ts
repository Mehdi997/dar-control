import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { vehicles, vehicleLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const hid = req.nextUrl.searchParams.get("householdId");
  if (!hid) return NextResponse.json([]);
  const rows = await db.select().from(vehicles).where(eq(vehicles.householdId, Number(hid)));
  const result = [];
  for (const v of rows) {
    const logs = await db.select().from(vehicleLogs).where(eq(vehicleLogs.vehicleId, v.id));
    result.push({ ...v, logs });
  }
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [row] = await db.insert(vehicles).values(body).returning();
  return NextResponse.json(row);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  const [row] = await db.update(vehicles).set(updates).where(eq(vehicles.id, id)).returning();
  return NextResponse.json(row);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(vehicles).where(eq(vehicles.id, Number(id)));
  return NextResponse.json({ ok: true });
}
