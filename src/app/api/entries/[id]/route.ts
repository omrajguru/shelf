import { NextResponse } from "next/server";
import { getAdapter } from "@/adapters";
import type { Entry, EntryPatch } from "@/adapters/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GetResponse = { entry: Entry };
type UpdateResponse = { entry: Entry };
type ErrorResponse = { error: string };

type RouteContext = { params: { id: string } };

export const GET = async (
  _req: Request,
  { params }: RouteContext,
): Promise<NextResponse<GetResponse | ErrorResponse>> => {
  try {
    const entry = await getAdapter().get(params.id);
    if (!entry) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ entry });
  } catch (error) {
    console.error(`[GET /api/entries/${params.id}] failed:`, error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};

export const PATCH = async (
  req: Request,
  { params }: RouteContext,
): Promise<NextResponse<UpdateResponse | ErrorResponse>> => {
  try {
    const body = (await req.json()) as EntryPatch;
    const adapter = getAdapter();
    const entry = await adapter.update(params.id, body);
    return NextResponse.json({ entry });
  } catch (error) {
    console.error(`[PATCH /api/entries/${params.id}] failed:`, error);
    const message = error instanceof Error ? error.message : "Unknown error";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
};

export const DELETE = async (
  _req: Request,
  { params }: RouteContext,
): Promise<NextResponse<{ ok: true } | ErrorResponse>> => {
  try {
    await getAdapter().delete(params.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(`[DELETE /api/entries/${params.id}] failed:`, error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
