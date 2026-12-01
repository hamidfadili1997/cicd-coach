# Stage 2: Containerize

**Goal:** `docker compose up` from a clean clone runs the app + Postgres locally, and data (DB rows and uploaded files) survives a restart. The image is the **artifact** that will travel through the whole pipeline.

## Concepts to land

- **Image vs container**: recipe/snapshot vs running instance. Containers are disposable; anything written inside them dies with them.
- **Build context and `.dockerignore`**: what gets sent to the builder; why `.env`, `.git`, `node_modules`/venv, uploads must be excluded (size, speed, secrets baked into images).
- **Layer caching**: instruction order matters (dependencies before source code).
- **Multi-stage builds**: build tools in one stage, small runtime image in the final one. Smaller image = faster deploys, fewer CVEs (stage 3 scan).
- **Non-root user** in the image.
- **Config at runtime, not build time**: no `ENV DATABASE_URL=...` with real values in the Dockerfile. Same image for dev and prod.
- **State lives outside the container**: named volumes for Postgres data and for uploads. Bind mounts vs named volumes: when to use each.
- **Compose networking**: services reach each other by service name (`db`), not `localhost`.
- **Startup order**: `depends_on` alone doesn't wait for Postgres to be *ready*; healthchecks + `condition: service_healthy`.
- **Pin base image versions** (`postgres:16`, not `postgres:latest`): reproducibility.

## Discovery questions

- "Your app container restarts. Where did the uploaded file go? And the DB rows?"
- "Inside the app container, what does `localhost:5432` point to?"
- "You change one line of code and rebuild. Why does it reinstall every dependency? How could the order of instructions fix that?"
- "Your image is 1.2 GB. What's in there that production doesn't need?"
- "Should the DB password be in the Dockerfile? In `compose.yml`? Where then?"
- "What user does your process run as inside the container? Why might that matter if someone exploits your upload route?"

## Steps (learner writes every file)

1. `.dockerignore`.
2. `Dockerfile` (multi-stage if the language has a build step; non-root user; exec-form `CMD`; `HEALTHCHECK` optional, discuss it).
3. Build and run the image alone, passing env vars at run time. See it fail without a DB, as designed in stage 0.
4. `compose.yml`: `app` + `db` (Postgres), env from a local `.env` (gitignored), named volume for DB data, named volume for uploads, db healthcheck, `depends_on` with condition.
5. Test persistence: create a row + upload a file → `docker compose down` (no `-v`) → `up` → both still there. Then ask what `down -v` does.

## Done-check

- From a fresh clone (they can clone into a temp folder) + `.env` from `.env.example`: `docker compose up` works, `/health` OK.
- Persistence test above passes; they paste the output.
- Verify read-only: read `Dockerfile`, `.dockerignore`, `compose.yml`; `docker compose config` (careful: it prints resolved env values; prefer reading the file if `.env` holds anything sensitive); `docker image ls` for size.

## Understanding check

- "You run `docker compose down -v`. What's lost and why?"
- "Why must the image not contain the prod DB URL, even if the repo is private?"
- "Postgres takes 10 s to start; your app starts in 1 s. What happens without the healthcheck condition? What should your app do anyway?" (retry/fail-fast + restart policy)

## Common mistakes

- `COPY . .` before installing dependencies → cache busted on every change.
- `.env` copied into the image because `.dockerignore` is missing.
- Uploads written to a path not covered by the volume (path mismatch between app config and compose).
- `latest` tags everywhere.
- Using `localhost` as DB host in compose.
- Running as root by default.

## Drill (optional, recommended)

- **Ephemeral uploads:** you change the app's default upload path so it no longer matches the volume. Ask them to upload, restart, and find out where the file went and why.

## Docs

- Dockerfile best practices: https://docs.docker.com/build/building/best-practices/
- Multi-stage builds: https://docs.docker.com/build/building/multi-stage/
- .dockerignore / build context: https://docs.docker.com/build/concepts/context/
- Volumes: https://docs.docker.com/engine/storage/volumes/
- Compose file reference: https://docs.docker.com/reference/compose-file/
- Postgres image (env vars, healthcheck ideas): https://hub.docker.com/_/postgres
