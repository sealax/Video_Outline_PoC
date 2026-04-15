"use client";

type UploadFormProps = {
  file: File | null;
  disabled?: boolean;
  canReset?: boolean;
  onFileChange: (file: File | null) => void;
  onUpload: () => void;
  onReset: () => void;
};

export function UploadForm({
  file,
  disabled,
  canReset,
  onFileChange,
  onUpload,
  onReset,
}: UploadFormProps) {
  return (
    <div className="grain card-shadow rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Upload a video</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Choose one short product demo, webinar, or interview clip for this MVP.
        </p>
      </div>

      <label className="mb-3 block rounded-2xl border border-dashed border-[color:var(--border)] bg-white/70 p-4 text-sm text-[color:var(--muted)]">
        <span className="mb-2 block font-medium text-[color:var(--text)]">Video file</span>
        <input
          type="file"
          accept="video/*"
          className="block w-full text-sm"
          onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
          disabled={disabled}
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-h-5 text-sm text-[color:var(--muted)]">
          {file ? file.name : "No file selected yet."}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {canReset ? (
            <button
              type="button"
              onClick={onReset}
              disabled={disabled}
              className="rounded-full border border-[color:var(--border)] bg-white/80 px-5 py-2 text-sm font-semibold text-[color:var(--text)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Try another video
            </button>
          ) : null}
          <button
            type="button"
            onClick={onUpload}
            disabled={!file || disabled}
            className="rounded-full bg-[color:var(--accent)] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Start processing
          </button>
        </div>
      </div>
    </div>
  );
}
