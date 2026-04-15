# Ask Your Video

Ask Your Video is a lightweight video understanding demo built with Next.js and TwelveLabs.

It lets a user upload a short video, ask a plain-English question about it, and get:

- a concise answer
- relevant timestamped moments
- click-to-jump playback in the local player

## Demo Goal

This project is designed as a fast proof of concept for use cases like:

- sales enablement
- customer success
- product marketing
- webinar and demo review

The point is to show that teams can search and question long-form video without manually scrubbing through it.

## Current Status

This repo is at:

**Working MVP with demo-ready polish**

The end-to-end flow is working:

1. upload a short video
2. process and index it with TwelveLabs
3. ask a natural-language question
4. return a concise answer and matching moments
5. jump the player to the relevant timestamp

## Stack

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- TwelveLabs v1.3 REST API
- Zod

## How It Works

### Frontend

- local video preview in an HTML5 player
- upload flow with clear processing states
- example prompts for quick testing
- answer card and ranked moment list
- click-to-jump playback
- `Try another video` reset flow

### Backend

- `/api/upload` uploads the video and creates an indexed asset
- `/api/status` polls until the video is ready
- `/api/search` combines retrieval and answer generation

### Retrieval Strategy

The app intentionally uses two TwelveLabs capabilities together:

- `search` for grounded timestamped moments
- `analyze` for the concise answer

That makes the demo more trustworthy than relying on a single generated response.

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create a local env file:

```bash
cp .env.local.example .env.local
```

3. Add your TwelveLabs API key:

```env
TWELVELABS_API_KEY=your_key_here
```

4. Build the app:

```bash
npm run build
```

5. Start the app:

```bash
npm run start
```

6. Open [http://localhost:3000](http://localhost:3000)

## Environment

Required:

```env
TWELVELABS_API_KEY=your_key_here
```

Optional:

```env
TWELVELABS_INDEX_ID=
```

If `TWELVELABS_INDEX_ID` is set, the app reuses an existing index. Otherwise, it creates a new index for uploads using:

- `marengo3.0` for search
- `pegasus1.2` for generated answers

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

## Notes

- The uploaded video stays local in the browser through an object URL, so jumps are immediate.
- The backend handles upload, indexing, readiness polling, search, and answer generation.
- The integration uses direct TwelveLabs REST calls because the published JavaScript SDK still reflects an older task-based flow.
- This project is intentionally single-video, single-session, and database-free.

## Next Steps

Strong follow-up improvements would be:

1. tie answers more explicitly to returned timestamps
2. improve result snippets so moment cards feel more human
3. add a `Jump to best match` primary action
4. add share/copy actions for answers and moments
5. tune the UI around one business use case
