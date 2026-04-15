export function buildAnswerPrompt(question: string): string {
  return [
    "Answer the user's question about this video in 2 to 3 sentences.",
    "Keep the answer direct, businesslike, and grounded in visible or audible evidence from the video.",
    "Mention a likely timestamp only when it is supported by the video content.",
    "Do not repeat the question back.",
    "If the answer is uncertain, say that briefly instead of speculating.",
    `Question: ${question}`,
  ].join("\n");
}
