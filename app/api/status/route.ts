import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, getErrorMessage } from "@/lib/errors";
import { getIndexedAssetStatus } from "@/lib/twelvelabs";

const statusSchema = z.object({
  indexId: z.string().min(1),
  indexedAssetId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { indexId, indexedAssetId } = statusSchema.parse(body);

    const status = await getIndexedAssetStatus(indexId, indexedAssetId);

    return NextResponse.json({
      indexId,
      indexedAssetId,
      status: status.status === "ready" ? "ready" : status.status === "failed" ? "failed" : "processing",
    });
  } catch (error) {
    const message = getErrorMessage(error);
    const statusCode = error instanceof AppError ? error.statusCode : 400;

    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
