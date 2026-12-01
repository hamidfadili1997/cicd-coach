# Stage 5: Continuous deployment to dev

**Goal:** merging a PR to `main` puts the new version live on the **dev** environment of the Azure VM with no human action: pull the SHA-tagged image, run migrations, start, smoke-test `/health`. A failed smoke test fails the workflow loudly.

## Part A: the server (one Azure VM, learner does everything)

### Concepts

- **Free tier, real costs**: Azure free account (12 months, includes a small B-series Linux VM) or Azure for Students (no card). Free limits change: they must read the current offer page. Things that may still cost money: disk over the free size, public IP, bandwidth, leaving extra resources around. **Budget alert first** (should already exist from onboarding).
- **1 GB RAM on B1s**: two Postgres + two apps + a reverse proxy only fit with a **swap file** and **memory limits** in compose. This is a real-world lesson about resource limits, not a nuisance.
- **SSH keys, not passwords**: key auth only, root login off.
- **Firewall (NSG)**: only 22, 80, 443 open. Postgres ports never exposed to the internet.
- **Deploy user**: a dedicated user for CI with only what it needs (Docker group membership is effectively root: discuss honestly).
- **Two environments on one box**: two compose projects (e.g. `/srv/app-dev`, `/srv/app-prod`), each with its own Postgres container, volumes, `.env` and port. Isolation by project name, network and volumes.
- **Reverse proxy** (Caddy recommended: automatic HTTPS): routes `dev.<host>` and `prod.<host>` to the right container. No domain? Wildcard DNS services like sslip.io map `dev.<ip>.sslip.io` to the IP. HTTPS on those may hit rate limits; plain HTTP is acceptable for learning, but they must say so in the journal.

### Discovery questions

- "Your VM has 1 GB RAM. Add up what you plan to run. What happens when it runs out?"
- "Which ports should the internet reach? Which should only the VM itself reach?"
- "The CI runner needs to deploy to your VM. What does it need to authenticate, and where do you store that?"
- "Dev and prod share one machine. What could dev do to prod (disk, memory, CPU, a `docker compose down -v` in the wrong folder)? How do you limit that?"

### Steps

1. Create the VM (portal or `az` CLI), SSH key auth, NSG rules.
2. Install Docker + compose plugin, add swap, create deploy user and directories.
3. Reverse proxy with two hostnames.
4. Manually deploy dev once (pull image by SHA, compose up) to prove the server side works before automating it. **Automate only what you've done by hand once.**

## Part B: the CD workflow

### Concepts

- **Trigger**: after stage 4's image push succeeds on `main` (`needs:` in the same workflow, or `workflow_run`).
- **How the deploy happens**: the runner SSHes in (private key in a GitHub **secret**, host key pinned via `known_hosts`, not disabled checking), then on the VM: set the image tag, `docker compose pull`, run migrations, `docker compose up -d`.
- **Deploy config is code**: the compose file for the server lives in the repo and is copied by the workflow (versioned and reviewed), not edited by hand on the server.
- **Env config**: dev's `.env` comes from GitHub **environment** secrets/variables (environment `dev`), written by the workflow or set up once. Prepares stage 6.
- **Migrations**: run once per deploy, before the new version takes traffic, as a one-off container from the *new* image. **Expand/contract**: a migration must keep working with the *old* version still running (add column now, remove the old one in a later release).
- **Smoke test**: `curl` `/health` with retries after deploy; non-2xx → job fails.
- **Concurrency**: two merges close together must not deploy at the same time (`concurrency` group per environment).

### Discovery questions

- "Your migration renames a column. The old container is still serving requests for a few seconds. What happens?"
- "The deploy step 'succeeded' but the app crashes 5 seconds later. How would your workflow know?"
- "Two PRs merge one minute apart. What happens to the two deploys?"
- "Your workflow uses `StrictHostKeyChecking=no`. What attack does that open?"

### Done-check

- Merge a visible change (e.g. version in `/health` output, set from the SHA via env) → dev shows it, no manual step. They share the run URL + `curl` output.
- A deliberately failing smoke test (e.g. env var removed in the dev environment) makes the workflow red.
- Verify read-only: read the workflow; `gh run view`; `curl` the public dev `/health`; `gh api repos/{o}/{r}/environments`.

### Understanding check

- "Walk me through what happens between clicking merge and dev showing the new version. Every step, who does it."
- "Why run migrations from the new image and not from your laptop?"
- "Where is the SSH private key? Who can read it? What happens if it leaks?"

### Common mistakes

- Postgres port published to `0.0.0.0` on the VM.
- Both environments with the same compose project name → they overwrite each other.
- No memory limits → OOM killer takes Postgres down.
- Migrations run on every container start by every replica, racing each other.
- Smoke test without retries/timeout (flaky) or without failing the job (useless).
- Rebuilding the image on the server instead of pulling the SHA tag.

## Drills (optional, recommended)

- **Breaking migration:** you write a migration that drops/renames a column the current version still uses. Ask them to predict, then observe the broken window, then redo it as expand/contract.
- **Lying health check:** you change `/health` to always return 200. Stop the dev DB. The smoke test passes but the app is broken. Ask them what's wrong and who should have caught it.

## Docs

- Azure free account: https://azure.microsoft.com/free/
- Azure for Students: https://azure.microsoft.com/free/students/
- Create a Linux VM with Azure CLI: https://learn.microsoft.com/azure/virtual-machines/linux/quick-create-cli
- Azure budgets: https://learn.microsoft.com/azure/cost-management-billing/costs/tutorial-acm-create-budgets
- Docker Engine on Ubuntu: https://docs.docker.com/engine/install/ubuntu/
- Compose resource limits: https://docs.docker.com/reference/compose-file/deploy/
- Caddy reverse proxy: https://caddyserver.com/docs/quick-starts/reverse-proxy
- GitHub environments: https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment
- Using secrets in Actions: https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions
- Expand/contract (parallel change): https://martinfowler.com/bliki/ParallelChange.html
