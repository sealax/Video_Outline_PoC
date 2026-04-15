# Ask Your Video PoC

Ask Your Video is a fast MVP that lets a user upload one short video, ask a plain-English question about it, and jump to relevant moments returned by TwelveLabs.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- TwelveLabs v1.3 REST API
- `zod`

## What This PoC Does

1. Upload a short video file
2. Send it to TwelveLabs for processing and indexing
3. Poll until the indexed asset is ready
4. Ask a question about the video
5. Return:
   - a concise answer
   - relevant timestamped moments
   - click-to-jump playback in the local HTML5 player

## Project Structure

```text
app/
  api/
    search/route.ts
    status/route.ts
    upload/route.ts
  globals.css
  layout.tsx
  page.tsx
components/
  answer-card.tsx
  query-box.tsx
  result-list.tsx
  status-pill.tsx
  upload-form.tsx
  video-player.tsx
lib/
  errors.ts
  prompts.ts
  time.ts
  twelvelabs.ts
  types.ts
```

## Environment Setup

Copy `.env.local.example` to `.env.local` and add your API key:

```bash
cp .env.local.example .env.local
```

Required variable:

```bash
TWELVELABS_API_KEY=your_key_here
```

Optional variable:

```bash
TWELVELABS_INDEX_ID=
```

If `TWELVELABS_INDEX_ID` is set, the app reuses that index. Otherwise, it creates a fresh index on upload using:

- `marengo3.0` for search
- `pegasus1.2` for generated answers

## Local Development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Notes

- The browser keeps the uploaded video locally using an object URL so timestamp jumps are immediate.
- The backend handles TwelveLabs upload, indexing, readiness polling, search, and answer generation.
- The app uses direct TwelveLabs REST calls because the currently published JavaScript SDK still exposes the older task-based flow, while this MVP follows the current `assets -> indexed-assets -> search/analyze` pattern from the docs.
- This MVP is intentionally single-video, single-session, and database-free.
