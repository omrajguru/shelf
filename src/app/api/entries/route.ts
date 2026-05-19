import { NextResponse } from "next/server";
import { getAdapter } from "@/adapters";
import type { Entry, RawEntry } from "@/adapters/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ListResponse = { entries: Entry[] };
type SaveResponse = { entry: Entry };
type ErrorResponse = { error: string };

export const GET = async (req: Request): Promise<NextResponse<ListResponse | ErrorResponse>> => {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get("limit") ?? "100");
    const offset = Number(searchParams.get("offset") ?? "0");
    const entries = await getAdapter().list(limit, offset);
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("[GET /api/entries] failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};

export const POST = async (req: Request): Promise<NextResponse<SaveResponse | ErrorResponse>> => {
  try {
    const body = (await req.json()) as Partial<RawEntry>;
    if (!body.content || typeof body.content !== "string" || body.content.trim().length === 0) {
      return NextResponse.json({ error: "content is required" }, { status: 400 });
    }
    const entry = await getAdapter().save({
      content: body.content,
      source: body.source ?? null,
      pinned: Boolean(body.pinned),
      rule: Boolean(body.rule),
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/entries] failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
