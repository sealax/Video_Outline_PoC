# Ask Your Video PoC Status

## Overview

This project is a greenfield proof of concept built in:

`/Users/chris-air/Projects/Video_Outline_PoC`

The goal of the demo is to show that a user can:

1. upload a short video
2. ask a plain-English question about that video
3. receive:
   - a concise answer
   - relevant timestamped moments
   - click-to-jump playback in the local player

The current app successfully demonstrates that core workflow.

## Current Stage

The demo is currently at:

**Working MVP with demo-ready polish**

That means:

- the primary end-to-end flow works
- the UI is presentable enough for a live walkthrough
- the app has clear upload, processing, search, and result states
- the player can jump directly to returned moments
- the experience can be reset with a `Try another video` flow

It is not yet a production app. It is still intentionally lightweight and single-session.

## What Has Been Built

### Frontend

The single-page app includes:

- hero/status panel
- local HTML5 video player
- upload form
- query input with example prompts
- concise answer card
- matching moments list
- click-to-jump playback
- reset flow to test another video

### Backend

The app includes these Next.js API routes:

- `/api/upload`
- `/api/status`
- `/api/search`

These handle:

- validating uploaded video files
- uploading the video to TwelveLabs
- creating an indexed asset
- polling until processing is complete
- running video search
- generating a concise answer
- normalizing the response for the frontend

### Current User Flow

1. User selects a short video file.
2. The browser creates a local object URL for immediate playback preview.
3. The file is sent to `/api/upload`.
4. The backend uploads the file to TwelveLabs and creates an indexed asset.
5. The frontend polls `/api/status` until the video is ready.
6. The user asks a question.
7. The frontend sends the question to `/api/search`.
8. The backend combines:
   - TwelveLabs search for timestamped moments
   - TwelveLabs analyze for a concise answer
9. The app displays the answer and matching moments.
10. Clicking a moment seeks the video player and starts playback if allowed.

## Tools, Stack, and Services Used

### Frameworks and Libraries

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- Zod

### External Service

- TwelveLabs API

### TwelveLabs Integration Approach

The project uses:

- TwelveLabs `v1.3` REST API directly

This choice was made because the currently published `twelvelabs-js` package still exposes an older task-based flow, while this PoC was updated to follow the newer:

- `assets`
- `indexed-assets`
- `search`
- `analyze`

pattern from the current documentation.

### Local Tooling Used During Build

- `npm install`
- `npm run build`
- `npm run start`

### Development Notes

- `next dev` hit a local Next.js runtime chunk issue in this environment.
- The app builds correctly with `next build`.
- The app is currently best run using the production server:

```bash
npm run start
```

## Project Structure

Key files and folders:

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
.env.local
.env.local.example
README.md
PROJECT_STATUS.md
```

## Important Implementation Decisions

### 1. Browser-held video playback

The uploaded video remains available in the browser through a local object URL.

This means:

- the user can preview the file immediately
- timestamp jumps are instant
- no local persistence or separate file hosting is required for the demo

### 2. Split retrieval and answer generation

The backend deliberately uses two TwelveLabs capabilities:

- `search` for grounded timestamped moments
- `analyze` for concise natural-language answers

This gives the demo stronger grounding than relying on a single generated output alone.

### 3. No database

The PoC uses temporary in-memory/browser state only.

This keeps the build fast and aligned to the brief.

### 4. Reusable reset flow

A `Try another video` action was added so the demo can be rerun quickly without a full page refresh.

## Issues Encountered and Resolved

### Wrong workspace context

The original discussion referenced a different folder.

Resolved by building exclusively in:

`/Users/chris-air/Projects/Video_Outline_PoC`

### TwelveLabs SDK mismatch

The npm SDK did not line up with the intended current API flow.

Resolved by switching to direct TwelveLabs REST calls.

### Invalid TwelveLabs model options

`marengo3.0` was initially configured with `transcription`, which is not accepted in index creation.

Resolved by limiting `marengo3.0` to:

- `visual`
- `audio`

### Next.js dev runtime issue

`next dev` produced runtime chunk/module errors in this environment.

Resolved by using:

- `npm run build`
- `npm run start`

for stable local testing.

## Current Strengths of the Demo

- clear single-video workflow
- simple and understandable UI
- visible progress states
- grounded answer plus timestamps
- playback jump behavior works
- can be demoed live without additional product surface area

## Current Limitations

- no auth
- no persistence
- no multi-video library
- no saved searches or history
- no background job system
- no advanced result snippets yet
- no tailored business vertical framing inside the UI yet
- local demo currently relies on production server mode rather than `next dev`

## Recommended Next Steps

Highest-value improvements from here:

1. Tie the answer more explicitly to returned timestamps.
2. Improve moment labels/snippets so results feel more human and less generic.
3. Add a `Jump to best match` primary action.
4. Add copy/share controls for answers and moments.
5. Tune the UI and prompts around one business use case such as sales enablement.
6. Reuse one persistent TwelveLabs index when appropriate.
7. Improve long-running processing and error recovery states.

## Run Instructions

Install dependencies:

```bash
npm install
```

Build:

```bash
npm run build
```

Start the app:

```bash
npm run start
```

Open:

[http://localhost:3000](http://localhost:3000)

## Environment

Required local environment variable:

```env
TWELVELABS_API_KEY=...
```

Optional:

```env
TWELVELABS_INDEX_ID=...
```

## Summary

The project is no longer just a scaffold.

It is now a functioning, demo-ready PoC that proves the main concept:

- upload a short video
- ask a question in plain English
- receive an answer
- get timestamped matching moments
- jump directly to those moments in the player

This is the right maturity level for an internal walkthrough or early client-style demo.
