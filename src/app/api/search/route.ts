import { NextResponse } from "next/server";
import { getAdapter } from "@/adapters";
import type { Entry } from "@/adapters/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SearchResponse = { entries: Entry[]; query: string };
type ErrorResponse = { error: string };

export const GET = async (
  req: Request,
): Promise<NextResponse<SearchResponse | ErrorResponse>> => {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") ?? "").trim();
    const limit = Number(searchParams.get("limit") ?? "10");
    if (!query) {
      return NextResponse.json({ entries: [], query: "" });
    }
    const entries = await getAdapter().search(query, limit);
    return NextResponse.json({ entries, query });
  } catch (error) {
    console.error("[GET /api/search] failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
