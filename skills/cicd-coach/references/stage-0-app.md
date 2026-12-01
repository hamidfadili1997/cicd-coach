# Stage 0: The app meets the contract

**Goal:** an app that runs locally and has everything a pipeline will rely on. The learner may bring their own app or build one with you (you write the app code). Either way, they must *discover* why each contract item exists before it gets added.

## The contract

| Item | Why the pipeline needs it (the lesson it unlocks) |
|---|---|
| All config from **environment variables** (port, DB URL, file storage path, secrets) | Same image runs in dev and prod with different config (stages 2, 6). 12-factor config. |
| `GET /health` that checks the **DB** (with a timeout) | Smoke tests after deploy, container health, readiness (stages 2, 5). |
| ≥1 route that **reads and writes Postgres** | Migrations, DB service in CI, backups (stages 3, 5, 7). |
| ≥1 route that **writes a file** (e.g. upload) | Where state lives in containers: volumes vs container filesystem (stages 2, 7). |
| ≥1 **automated test** | Something for the CI gate to run (stage 3). |
| Logs to **stdout**, handles **SIGTERM** gracefully | Containers are managed by signals and log collectors (stages 2, 5). |

## Discovery questions (ask, don't tell)

Adapt to their app. Ask one at a time.

- **Config:** "You'll run this app on your laptop, in CI and on a server with a different database each time. Where should the DB address come from? What are the options?" Let them list options (hard-coded, config file, env vars, config file per env). Then: "Which of these lets the *same built artifact* run everywhere without being rebuilt?" Lead to env vars; a config file that *reads* env vars is fine too. Then: "What should happen if `DATABASE_URL` is missing at startup?" → fail fast with a clear message, not at the first request.
- **Secrets:** "If the DB password is in a config file in Git, who can read it?"
- **Health:** "After a deploy, how would a robot (not you) know the new version actually works?" Then: "The process is up but the DB is down. Should `/health` say OK?" Then: "What if the DB check hangs for 30 seconds?" → timeout. Then: "Should `/health` return the DB host and version in its JSON?" → no, don't leak internals.
- **Liveness vs readiness (concept):** "Restart the app" vs "don't send it traffic yet" are two different decisions. Explain briefly; a single `/health` that checks the DB is enough for this course, but they should know the distinction.
- **Files:** "When a user uploads a picture, where does it go on disk? Is that path configurable?"
- **Logs:** "On a server with no terminal attached, where do your `print`/`console.log` lines go?"
- **Shutdown:** "During a deploy the old container gets a stop signal. A request is halfway through writing to the DB. What should happen?"

Once they have discovered a need, you write the app-side code for it, then run an understanding check on it (they explain each part back).

## Done-check

- App starts locally with config only from env vars (they show the `.env.example` listing every variable, **no real values**).
- `/health` returns success with DB up, and a failure status (e.g. 503) with DB stopped. They show both.
- DB route and file route work. Test suite runs and passes.
- Verify read-only: read the config-loading code, `.env.example`, the health handler.

## Understanding check (pick 2–3)

- "Your app starts without `UPLOAD_DIR` set. What happens, and is that what you want?"
- "`/health` returns 200 but the DB password is wrong. How is that possible, and what's the risk after a deploy?"
- "Why is it a problem to commit `.env` but fine to commit `.env.example`?"

## Common mistakes

- Defaults that silently point at a dev DB in production (`DATABASE_URL || 'localhost'`).
- `/health` that always returns 200 without checking anything.
- Health check with no timeout → it hangs, the orchestrator waits forever.
- Upload path hard-coded relative to the code directory.
- Reading config in many places instead of one config module, so missing vars are discovered late.

## Drill (optional, recommended)

- **Silent fallback:** you add a sneaky default DB URL in the config code. Ask them to find why "prod" (simulated with a different env) writes to the dev DB.

## Docs

- 12-factor config: https://12factor.net/config
- 12-factor logs: https://12factor.net/logs
- Liveness / readiness concepts: https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/
