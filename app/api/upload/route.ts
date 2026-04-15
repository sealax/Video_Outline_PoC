import { NextResponse } from "next/server";
import { AppError, getErrorMessage } from "@/lib/errors";
import { uploadAndIndexVideo } from "@/lib/twelvelabs";

export const runtime = "nodejs";

const ACCEPTED_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-matroska",
  "video/mpeg",
]);

const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new AppError("Please choose a video file before uploading.", 400);
    }

    if (!ACCEPTED_TYPES.has(file.type)) {
      throw new AppError("Unsupported file type. Please use MP4, MOV, WebM, MKV, or MPEG.", 415);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new AppError("This PoC supports videos up to 500MB.", 413);
    }

    const result = await uploadAndIndexVideo(file);

    return NextResponse.json({
      assetId: result.assetId,
      indexedAssetId: result.indexedAssetId,
      indexId: result.indexId,
      filename: file.name,
      status: result.status === "ready" ? "ready" : "processing",
    });
  } catch (error) {
    const message = getErrorMessage(error);
    const statusCode = error instanceof AppError ? error.statusCode : 500;

    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
