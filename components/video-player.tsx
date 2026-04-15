"use client";

import { RefObject } from "react";

type VideoPlayerProps = {
  src: string | null;
  videoRef: RefObject<HTMLVideoElement | null>;
};

export function VideoPlayer({ src, videoRef }: VideoPlayerProps) {
  return (
    <div className="grain card-shadow rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
      <div className="relative overflow-hidden rounded-[22px] bg-stone-900">
        {src ? (
          <video
            ref={videoRef}
            src={src}
            controls
            className="aspect-video w-full bg-black object-contain"
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-stone-900 px-8 text-center text-sm text-stone-300">
            Upload a short video to preview it here and jump to matching moments.
          </div>
        )}
      </div>
    </div>
  );
}
