import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { groceryItems } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const hid = req.nextUrl.searchParams.get("householdId");
  if (!hid) return NextResponse.json([]);
  const rows = await db.select().from(groceryItems).where(eq(groceryItems.householdId, Number(hid)));
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [row] = await db.insert(groceryItems).values(body).returning();
  return NextResponse.json(row);
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;
  const [row] = await db.update(groceryItems).set(updates).where(eq(groceryItems.id, id)).returning();
  return NextResponse.json(row);
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(groceryItems).where(eq(groceryItems.id, Number(id)));
  return NextResponse.json({ ok: true });
}
