"use client";

type QueryBoxProps = {
  query: string;
  disabled?: boolean;
  searching?: boolean;
  examplePrompts: string[];
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onExampleClick: (value: string) => void;
};

export function QueryBox({
  query,
  disabled,
  searching,
  examplePrompts,
  onQueryChange,
  onSubmit,
  onExampleClick,
}: QueryBoxProps) {
  return (
    <div className="grain card-shadow rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold">Ask a question</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          Ask in plain English and we&apos;ll return a concise answer plus matching moments.
        </p>
      </div>

      <textarea
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Where do they explain integrations?"
        rows={4}
        disabled={disabled || searching}
        className="w-full rounded-2xl border border-[color:var(--border)] bg-white/80 px-4 py-3 text-base outline-none ring-0 placeholder:text-stone-400 disabled:cursor-not-allowed"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {examplePrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onExampleClick(prompt)}
            disabled={disabled || searching}
            className="rounded-full border border-[color:var(--border)] bg-white/80 px-3 py-1.5 text-sm text-[color:var(--text)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled || searching || query.trim().length < 3}
        className="mt-5 rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-stone-50 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {searching ? "Searching..." : "Ask your video"}
      </button>
    </div>
  );
}
