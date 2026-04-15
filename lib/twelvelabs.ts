import { AppError } from "@/lib/errors";
import { buildAnswerPrompt } from "@/lib/prompts";
import type { SearchMoment } from "@/lib/types";

const REQUIRED_ENV = "TWELVELABS_API_KEY";
const DEFAULT_POLL_MS = 4000;
const DEFAULT_TIMEOUT_MS = 8 * 60 * 1000;
const API_BASE_URL = "https://api.twelvelabs.io/v1.3";

function getApiKey() {
  const apiKey = process.env.TWELVELABS_API_KEY;

  if (!apiKey) {
    throw new AppError(`Missing ${REQUIRED_ENV}. Add it to your .env.local file.`, 500);
  }

  return apiKey;
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollUntil<T>({
  action,
  isDone,
  isFailed,
  failureMessage,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  pollMs = DEFAULT_POLL_MS,
}: {
  action: () => Promise<T>;
  isDone: (value: T) => boolean;
  isFailed: (value: T) => boolean;
  failureMessage: string;
  timeoutMs?: number;
  pollMs?: number;
}) {
  const startedAt = Date.now();

  while (true) {
    const result = await action();

    if (isDone(result)) {
      return result;
    }

    if (isFailed(result)) {
      throw new AppError(failureMessage, 502);
    }

    if (Date.now() - startedAt > timeoutMs) {
      throw new AppError("Timed out waiting for TwelveLabs to finish processing the video.", 504);
    }

    await sleep(pollMs);
  }
}

export async function ensureIndex() {
  const existingIndexId = process.env.TWELVELABS_INDEX_ID;

  if (existingIndexId) {
    return existingIndexId;
  }

  const createdIndex = await twelveLabsJson<{ _id?: string }>("indexes", {
    method: "POST",
    body: {
      index_name: `ask-your-video-${Date.now()}`,
      models: [
        { model_name: "marengo3.0", model_options: ["visual", "audio"] },
        { model_name: "pegasus1.2", model_options: ["visual", "audio"] },
      ],
    },
  });

  if (!createdIndex._id) {
    throw new AppError("TwelveLabs did not return an index ID.", 502);
  }

  return createdIndex._id;
}

async function twelveLabsJson<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: HeadersInit;
  } = {},
) {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    method: options.method ?? "GET",
    headers: {
      "x-api-key": getApiKey(),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as T | { message?: string } | null;

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && data.message
        ? data.message
        : "TwelveLabs request failed.";
    throw new AppError(message, response.status);
  }

  return data as T;
}

async function twelveLabsForm<T>(path: string, formData: FormData) {
  const response = await fetch(`${API_BASE_URL}/${path}`, {
    method: "POST",
    headers: {
      "x-api-key": getApiKey(),
    },
    body: formData,
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as T | { message?: string } | null;

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data && data.message
        ? data.message
        : "TwelveLabs request failed.";
    throw new AppError(message, response.status);
  }

  return data as T;
}

export async function uploadAndIndexVideo(file: File) {
  const indexId = await ensureIndex();
  const formData = new FormData();
  formData.append("method", "direct");
  formData.append("file", file, file.name);

  const asset = await twelveLabsForm<{
    _id?: string;
    status?: "failed" | "processing" | "ready";
  }>("assets", formData);

  if (!asset._id) {
    throw new AppError("TwelveLabs did not return an asset ID.", 502);
  }

  await pollUntil({
    action: () =>
      twelveLabsJson<{
        _id?: string;
        status?: "failed" | "processing" | "ready";
      }>(`assets/${asset._id}`),
    isDone: (result) => result.status === "ready",
    isFailed: (result) => result.status === "failed",
    failureMessage: "Video upload completed but asset processing failed.",
  });

  const indexedAsset = await twelveLabsJson<{ _id?: string }>(
    `indexes/${indexId}/indexed-assets`,
    {
      method: "POST",
      body: {
        asset_id: asset._id,
      },
    },
  );

  if (!indexedAsset._id) {
    throw new AppError("TwelveLabs did not return an indexed asset ID.", 502);
  }

  const latestStatus = await twelveLabsJson<{
    _id?: string;
    status?: "failed" | "processing" | "ready";
  }>(`indexes/${indexId}/indexed-assets/${indexedAsset._id}`);

  return {
    assetId: asset._id,
    indexedAssetId: indexedAsset._id,
    indexId,
    status: latestStatus.status,
  };
}

export async function getIndexedAssetStatus(indexId: string, indexedAssetId: string) {
  return twelveLabsJson<{
    _id?: string;
    status?: "failed" | "processing" | "ready";
  }>(`indexes/${indexId}/indexed-assets/${indexedAssetId}`);
}

function buildMomentLabel(
  clip: {
    transcription?: string | null;
    start?: number | null;
    end?: number | null;
  },
  query: string,
) {
  if (clip.transcription && clip.transcription.trim().length > 0) {
    return clip.transcription.trim();
  }

  const start = Math.floor(clip.start ?? 0);
  const end = Math.floor(clip.end ?? start);
  return `Likely match for "${query}" around ${start}s to ${end}s`;
}

export async function askVideo({
  indexId,
  indexedAssetId,
  query,
}: {
  indexId: string;
  indexedAssetId: string;
  query: string;
}) {
  const searchForm = new FormData();
  searchForm.append("index_id", indexId);
  searchForm.append("query_text", query);
  searchForm.append("group_by", "clip");
  searchForm.append("page_limit", "5");
  searchForm.append("filter", JSON.stringify({ id: [indexedAssetId] }));
  ["visual", "audio", "transcription"].forEach((searchOption) => {
    searchForm.append("search_options", searchOption);
  });

  const searchResponse = await twelveLabsForm<{
    data?: Array<{
      score?: number | null;
      start?: number | null;
      end?: number | null;
      video_id?: string | null;
      transcription?: string | null;
    }>;
  }>("search", searchForm);

  const moments: SearchMoment[] = (searchResponse.data ?? [])
    .filter((clip) => clip.video_id === indexedAssetId)
    .map((clip, index) => ({
      id: `${indexedAssetId}-${clip.start ?? 0}-${clip.end ?? 0}-${index + 1}`,
      label: buildMomentLabel(clip, query),
      startSec: clip.start ?? 0,
      endSec: clip.end ?? clip.start ?? 0,
      rank: index + 1,
    }));

  const analysis = await twelveLabsJson<{ data?: string }>("analyze", {
    method: "POST",
    body: {
      video_id: indexedAssetId,
      prompt: buildAnswerPrompt(query),
      stream: false,
      temperature: 0.2,
      max_tokens: 400,
    },
  });

  return {
    answer: analysis.data?.trim() || "I could not generate an answer for that question yet.",
    moments,
  };
}
