"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnswerCard } from "@/components/answer-card";
import { QueryBox } from "@/components/query-box";
import { ResultList } from "@/components/result-list";
import { StatusPill } from "@/components/status-pill";
import { UploadForm } from "@/components/upload-form";
import { VideoPlayer } from "@/components/video-player";
import type { SearchResponse, UploadResponse, VideoProcessingStatus } from "@/lib/types";

const EXAMPLE_PROMPTS = [
  "Where do they explain integrations?",
  "Show the section covering pricing.",
  "When does the demo begin?",
  "Find the moment they discuss compliance.",
  "Where is onboarding shown?",
];

type ActiveVideo = UploadResponse;

export default function HomePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<VideoProcessingStatus>("idle");
  const [activeVideo, setActiveVideo] = useState<ActiveVideo | null>(null);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [moments, setMoments] = useState<SearchResponse["moments"]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [lastAskedQuery, setLastAskedQuery] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl((currentUrl) => {
        if (currentUrl) {
          URL.revokeObjectURL(currentUrl);
        }
        return null;
      });
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
      return nextUrl;
    });

    return () => URL.revokeObjectURL(nextUrl);
  }, [file]);

  useEffect(() => {
    if (!activeVideo || status !== "processing") {
      return;
    }

    const intervalId = window.setInterval(async () => {
      const response = await fetch("/api/status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          indexId: activeVideo.indexId,
          indexedAssetId: activeVideo.indexedAssetId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("failed");
        setError(data.error ?? "Could not check video processing status.");
        window.clearInterval(intervalId);
        return;
      }

      if (data.status === "ready") {
        setStatus("ready");
        setError(null);
        window.clearInterval(intervalId);
        return;
      }

      if (data.status === "failed") {
        setStatus("failed");
        setError("Video processing failed. Please try another file.");
        window.clearInterval(intervalId);
      }
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [activeVideo, status]);

  const canQuery = status === "ready" && !!activeVideo;

  const helperText = useMemo(() => {
    if (status === "ready") {
      return "Your video is ready. Ask a question and jump to the relevant section.";
    }

    if (status === "processing") {
      return "The video is indexing now. This can take a moment for short files.";
    }

    if (status === "failed") {
      return "Something went wrong while processing the video.";
    }

    return "Upload one short video to start the demo flow.";
  }, [status]);

  async function handleUpload() {
    if (!file) {
      return;
    }

    setStatus("uploading");
    setError(null);
    setAnswer(null);
    setMoments([]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        setStatus("failed");
        setError(data.error ?? "Upload failed.");
        return;
      }

      setActiveVideo(data);
      setStatus(data.status === "ready" ? "ready" : "processing");
      setError(null);
    } catch (uploadError) {
      setStatus("failed");
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    }
  }

  async function handleSearch() {
    if (!activeVideo || query.trim().length < 3) {
      return;
    }

    setSearching(true);
    setError(null);
    setAnswer(null);
    setMoments([]);
    setLastAskedQuery(query.trim());

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          indexId: activeVideo.indexId,
          indexedAssetId: activeVideo.indexedAssetId,
          query,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Search failed.");
        return;
      }

      setAnswer(data.answer);
      setMoments(data.moments ?? []);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Search failed.");
    } finally {
      setSearching(false);
    }
  }

  function resetExperience() {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }

    setFile(null);
    setActiveVideo(null);
    setStatus("idle");
    setQuery("");
    setLastAskedQuery("");
    setAnswer(null);
    setMoments([]);
    setError(null);
    setSearching(false);
  }

  function handleJump(seconds: number) {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.currentTime = seconds;
    void videoRef.current.play().catch(() => {
      // Ignore autoplay restrictions and keep the seek.
    });
  }

  return (
    <main className="app-shell px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-6">
          <div className="rounded-[32px] border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-6 card-shadow">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--accent)]">
                  Ask Your Video
                </p>
                <h1 className="mt-2 text-4xl font-semibold leading-tight">
                  Search product videos in plain English.
                </h1>
              </div>
              <StatusPill status={status} />
            </div>
            <p className="max-w-2xl text-base leading-7 text-[color:var(--muted)]">
              Upload one short webinar, demo, or interview clip. Then ask a question, review the
              answer, and jump straight to the moments that matter.
            </p>
          </div>

          <VideoPlayer src={previewUrl} videoRef={videoRef} />
          <UploadForm
            file={file}
            disabled={status === "uploading" || status === "processing"}
            canReset={!!file || !!activeVideo || !!answer || moments.length > 0}
            onFileChange={(nextFile) => {
              setFile(nextFile);
              setActiveVideo(null);
              setStatus("idle");
              setQuery("");
              setLastAskedQuery("");
              setAnswer(null);
              setMoments([]);
              setError(null);
            }}
            onUpload={handleUpload}
            onReset={resetExperience}
          />
        </section>

        <section className="space-y-6">
          <div className="rounded-[32px] border border-[color:var(--border)] bg-[color:var(--surface-strong)] p-6 card-shadow">
            <p className="text-sm uppercase tracking-[0.24em] text-[color:var(--muted)]">
              Demo status
            </p>
            <p className="mt-3 text-lg leading-8">{helperText}</p>
            {activeVideo ? (
              <div className="mt-4 rounded-2xl border border-[color:var(--border)] bg-white/70 p-4 text-sm text-[color:var(--muted)]">
                <p>
                  <span className="font-semibold text-[color:var(--text)]">Current file:</span>{" "}
                  {activeVideo.filename}
                </p>
                <p className="mt-2 break-all">
                  <span className="font-semibold text-[color:var(--text)]">Indexed asset:</span>{" "}
                  {activeVideo.indexedAssetId}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={resetExperience}
                    disabled={status === "uploading" || status === "processing" || searching}
                    className="rounded-full border border-[color:var(--border)] bg-white px-4 py-2 text-sm font-semibold text-[color:var(--text)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Try another video
                  </button>
                </div>
              </div>
            ) : null}
            {error ? (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            ) : null}
          </div>

          <QueryBox
            query={query}
            disabled={!canQuery}
            searching={searching}
            examplePrompts={EXAMPLE_PROMPTS}
            onQueryChange={setQuery}
            onSubmit={handleSearch}
            onExampleClick={setQuery}
          />
          <AnswerCard answer={answer} />
          <ResultList moments={moments} question={lastAskedQuery} onJump={handleJump} />
        </section>
      </div>
    </main>
  );
}
