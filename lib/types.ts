export type VideoProcessingStatus = "idle" | "uploading" | "processing" | "ready" | "failed";

export type UploadResponse = {
  assetId: string;
  indexedAssetId: string;
  indexId: string;
  filename: string;
  status: Exclude<VideoProcessingStatus, "idle" | "uploading">;
};

export type StatusResponse = {
  indexedAssetId: string;
  indexId: string;
  status: Exclude<VideoProcessingStatus, "idle" | "uploading">;
};

export type SearchMoment = {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  rank?: number;
};

export type SearchResponse = {
  answer: string;
  moments: SearchMoment[];
};

export type SearchRequest = {
  indexId: string;
  indexedAssetId: string;
  query: string;
};
