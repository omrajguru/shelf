import { NextResponse } from "next/server";
import { getAdapter, getAdapterName } from "@/adapters";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = async () => {
  try {
    const adapter = getAdapter();
    const health = await adapter.health();
    return NextResponse.json({
      adapter: getAdapterName(),
      ...health,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { ok: false, adapter: getAdapterName(), detail: message },
      { status: 500 },
    );
  }
};
