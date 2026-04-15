import type { VideoProcessingStatus } from "@/lib/types";

const STYLES: Record<VideoProcessingStatus, string> = {
  idle: "border-stone-300 bg-stone-100 text-stone-700",
  uploading: "border-amber-200 bg-amber-50 text-amber-800",
  processing: "border-orange-200 bg-orange-50 text-orange-800",
  ready: "border-emerald-200 bg-emerald-50 text-emerald-800",
  failed: "border-red-200 bg-red-50 text-red-800",
};

const LABELS: Record<VideoProcessingStatus, string> = {
  idle: "Waiting for upload",
  uploading: "Uploading video...",
  processing: "Processing video...",
  ready: "Ready for questions",
  failed: "Processing failed",
};

export function StatusPill({ status }: { status: VideoProcessingStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-sm font-medium ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
