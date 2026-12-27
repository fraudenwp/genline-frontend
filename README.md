# Genline Frontend

Web app for Genline, a visual builder for image and video generation. Drag
blocks onto a canvas, connect them, press run and watch the results come in.

> **Hackathon project.** Built in February 2026 for a hackathon and left mostly
> as it was at the deadline.

It needs the API from [genline-backend](https://github.com/fraudenwp/genline-backend).
The interface is in Turkish.

## Pages

| Route | |
|---|---|
| `/auth/sign-in`, `/auth/sign-up` | Login and registration |
| `/dashboard/automation` | List of automations |
| `/dashboard/automation/[id]` | The canvas: blocks, connections, run, webhook settings |
| `/dashboard/automation/[id]/executions` | Past runs and their outputs |
| `/dashboard/gallery` | Everything generated so far |

## Stack

Next.js 16 (App Router), React 19, TypeScript, MUI 7, React Flow
(`@xyflow/react`) for the canvas, SWR, React Hook Form with Zod, Framer Motion.

## Running locally

Create `.env.local`:

```
NEXT_PUBLIC_SERVER_URL=http://localhost:8004
NEXT_PUBLIC_HOST_API=http://localhost:8004
```

Then:

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

`NEXT_PUBLIC_WS_URL`, `NEXT_PUBLIC_ASSET_URL` and `NEXT_PUBLIC_BASE_PATH` are
also read, and can stay empty for local work.
