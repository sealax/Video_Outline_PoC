import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, getErrorMessage } from "@/lib/errors";
import { askVideo, getIndexedAssetStatus } from "@/lib/twelvelabs";

const searchSchema = z.object({
  indexId: z.string().min(1),
  indexedAssetId: z.string().min(1),
  query: z.string().trim().min(3).max(500),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { indexId, indexedAssetId, query } = searchSchema.parse(body);
    const status = await getIndexedAssetStatus(indexId, indexedAssetId);

    if (status.status !== "ready") {
      throw new AppError("Your video is still processing. Wait until the status shows ready.", 409);
    }

    const result = await askVideo({
      indexId,
      indexedAssetId,
      query,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = getErrorMessage(error);
    const statusCode = error instanceof AppError ? error.statusCode : 400;

    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
