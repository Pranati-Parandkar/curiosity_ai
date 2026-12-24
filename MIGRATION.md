# Curiosity Migration Guide — TypeScript Backend → Python + FastAPI + LangGraph + MongoDB Atlas

This document maps every existing Next.js API route to the new Python backend in `backend/`, documents the 10 MongoDB Atlas collections and indexes, and outlines a safe zero-downtime cutover plan.

## Architecture Overview

- **Frontend (unchanged)**: Next.js, React, TypeScript, Tailwind CSS, all 23 `DynamicSlideRenderer` blocks, Discover, Knowledge, Personalize, `/characters`, quizzes, coin indicators, and companion mascots.
- **Bridge**: `lib/server/python-proxy.ts` forwards allowlisted `/api/*` routes to `PYTHON_BACKEND_URL` when set server-side, enforcing same-origin checks on mutating requests and forwarding `HttpOnly` session cookies and `x-curiosity-session`. When `PYTHON_BACKEND_URL` is unset, every Next.js route keeps running its existing TypeScript handler transparently.
- **Python Backend (`backend/`)**: FastAPI + LangGraph (4 agents) + PyMongo + Pydantic v2 + NumPy + Groq API (`httpx`).

## Route-by-Route Parity Map (23 Endpoints)

| Endpoint | Method | FastAPI Handler | MongoDB Collections | Agent |
|---|---|---|---|---|
| `/api/health` | `GET` | `health` | ping | — |
| `/api/session` | `POST` | `init_session` | `users`, `sessions`, `user_preferences`, `user_characters` | — |
| `/api/auth/register` | `POST` | `register` | `users`, `sessions`, `user_preferences`, `user_characters` | — |
| `/api/auth/login` | `POST` | `login` | `users`, `sessions`, `user_preferences`, `user_characters` | — |
| `/api/auth/logout` | `POST` | `logout` | `users`, `sessions`, `user_preferences`, `user_characters` | — |
| `/api/user/data` | `DELETE` | `delete_user_data` | all 10 user collections | — |
| `/api/preferences` | `GET`, `PATCH` | `get_preferences`, `patch_preferences` | `user_preferences` | — |
| `/api/interactions` | `POST` | `post_interactions` | `interactions`, `interest_profiles` | **Interest Analysis Agent** |
| `/api/personalization` | `GET` | `get_personalization` | `user_preferences`, `interest_profiles` | — |
| `/api/personalization/reset` | `POST` | `reset_personalization` | `interactions`, `interest_profiles` | — |
| `/api/feed` | `GET` | `get_feed` | `user_preferences`, `interest_profiles`, `concept_catalog` | **Recommendation Agent** |
| `/api/feed/generate` | `POST` | `post_feed_generate` | `user_preferences`, `interest_profiles`, `concept_catalog` | **Recommendation Agent** |
| `/api/subjects` | `GET` | `get_subjects` | — | — |
| `/api/topics/featured` | `GET` | `get_featured_topics` | `user_preferences` | — |
| `/api/knowledge` | `GET` | `list_knowledge` | `knowledge_carousels` | — |
| `/api/knowledge/generate` | `POST` | `generate_knowledge` | `knowledge_carousels`, `user_preferences` | **Knowledge Generation Agent** |
| `/api/knowledge/[carousel_id]` | `GET` | `get_knowledge_detail` | `knowledge_carousels` | — |
| `/api/quiz/generate` | `POST` | `generate_quiz` | `quizzes`, `quiz_attempts`, `user_preferences` | **Quiz Generation Agent** |
| `/api/quiz/answer` | `POST` | `answer_quiz_question` | `quizzes`, `coin_transactions`, `user_characters` | — |
| `/api/quiz/submit` | `POST` | `submit_quiz` | `quizzes`, `quiz_attempts`, `interest_profiles` | — |
| `/api/quiz/history` | `GET` | `get_quiz_history` | `quiz_attempts` | — |
| `/api/rewards` | `GET` | `get_rewards` | `user_characters`, `coin_transactions` | — |
| `/api/characters/select` | `POST` | `select_character` | `user_characters` | — |

## MongoDB Collections & Key Indexes

1. **`users`**: unique `user_id`, unique sparse `email`. Stores `scrypt` hashes (`salt:hex`) matching Node's `crypto.scryptSync` so existing user accounts continue signing in unchanged.
2. **`sessions`**: unique `token_hash`, `user_id`, TTL index on `expires_at`.
3. **`user_preferences`**: unique `user_id`.
4. **`interactions`**: unique `(user_id, event_id)` for idempotent ingestion, `(user_id, created_at desc)`.
5. **`interest_profiles`**: unique `user_id` storing short-term EMA, long-term EMA, blended `topic_stats`, and recent headings.
6. **`knowledge_carousels`**: unique `carousel_id`, `(user_id, created_at desc)`.
7. **`quizzes`**: unique `quiz_id`, `(user_id, created_at desc)`. Holds authoritative `correctAnswer` values server-side.
8. **`quiz_attempts`**: unique `(user_id, submission_id)`, `(user_id, completed_at desc)`.
9. **`coin_transactions`**: unique `(user_id, question_key)` enforcing once-per-question `+5 / -1` atomically even under concurrent retries.
10. **`user_characters`**: unique `user_id` storing `coin_balance`, monotonic `lifetime_coins_earned`, permanently unlocked character IDs, selected companion, and unlock history.
11. **`concept_catalog`** *(supplementary)*: seeded taxonomy supporting optional MongoDB Atlas Vector Search (`$vectorSearch`) with graceful catalog fallback.

## 4 LangGraph Agents

1. **Interest Analysis Agent** (`backend/app/agents/interest_agent.py`): Ingests batched interaction events, skips duplicates, calculates dwell/scroll/revisit/quick-skip feedback, updates short-term (fast EMA) and long-term (slow EMA) profiles, and persists to MongoDB.
2. **Knowledge Generation Agent** (`backend/app/agents/knowledge_agent.py`): Grounds the topic via Wikipedia, synthesizes a 10-page interactive carousel via Groq, validates against all 23 Pydantic `ContentBlock` types, retries on schema failure, falls back to grounded Wikipedia pages when Groq is unavailable, and saves to `knowledge_carousels`.
3. **Quiz Generation & Validation Agent** (`backend/app/agents/quiz_agent.py`): Generates 3–5 conceptual MCQs strictly grounded in the guide text, rejects fill-in-the-blank questions and duplicate distractors, retries or falls back safely, and stores the authoritative answer key in `quizzes`.
4. **Recommendation Agent** (`backend/app/agents/recommendation_agent.py`): Loads preferences and interest profile, queries `concept_catalog` (with optional Atlas `$vectorSearch`), expands custom user interests into multiple angles, runs diversity-aware ranking avoiding recent headings, and hydrates detailed fact-driven Discover cards.

## Cutover Checklist

1. Follow `backend/README.md` (Windows PowerShell) to create the venv, install dependencies, configure `backend/.env`, and start FastAPI on port `8000`.
2. Run `python -m app.scripts.migrate_rewards_json --source ..\.data\rewards.json --dry-run` and then without `--dry-run` to import local rewards safely.
3. Verify `GET http://127.0.0.1:8000/api/health` returns `"database": "connected"`.
4. Set `PYTHON_BACKEND_URL=http://127.0.0.1:8000` in root `.env.local` and restart Next.js.
5. Run end-to-end checks on Discover, Knowledge generation, Quiz `+5 / -1` rewards (confirming duplicate click/refresh yields zero extra coins), character unlocking/selection, and sign-in/sign-out.
6. Rollback at any time by clearing `PYTHON_BACKEND_URL` in `.env.local`.
