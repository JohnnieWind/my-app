# Personal AI Workbench

A local-first AI workbench for capturing knowledge, organizing work, and turning saved context into AI-assisted action.

## Stack

React, Vite, Tailwind CSS 4, Fastify, SQLite, Drizzle, Zustand, TanStack Query, Vercel AI SDK.

## Setup

```bash
pnpm install
pnpm exec playwright install
cp .env.example .env
pnpm dev
```

Web app: `http://localhost:5173`

API: `http://localhost:8787`

## AI Runtime

The default `.env.example` configuration uses the mock AI provider so the app and tests run without external credentials.

To use OpenAI, set these values in `.env` before starting the server:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4.1-mini
```

## Verification

```bash
pnpm -w typecheck
pnpm -w test
pnpm -w build
pnpm -w test:e2e
```
