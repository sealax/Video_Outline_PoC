type AnswerCardProps = {
  answer: string | null;
};

export function AnswerCard({ answer }: AnswerCardProps) {
  return (
    <div className="grain card-shadow rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
      <h2 className="text-xl font-semibold">Concise answer</h2>
      <p className="mt-3 text-sm leading-7 text-[color:var(--muted)]">
        {answer ?? "Your answer will appear here after you upload a video and run a query."}
      </p>
    </div>
  );
}
