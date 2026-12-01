# Stage 7: Day 2 (rollback, backups, monitoring)

**Goal:** the learner can recover from a bad release in minutes, restore data from a backup they have actually tested, and find out about problems before a user tells them.

## Concepts to land

- **Rollback = redeploy a previous known-good SHA** (that's what stage 4's SHA tags bought). A manual `workflow_dispatch` with an image tag input is a clean way. Rolling back code doesn't roll back the DB: that's why stage 5's expand/contract matters.
- **Roll forward vs roll back**: when each makes sense.
- **Backups**: DB (`pg_dump` logical backup) **and** uploaded files (the volume). Schedule them, store a copy **off the VM** (a backup on the same disk dies with the disk), retention policy.
- **A backup you haven't restored is not a backup.** Restore test into a scratch DB/container.
- **RPO / RTO** in plain words: how much data can you lose, how long can you be down.
- **Monitoring basics**: external uptime check on `/health` (something outside the VM), container restart policy, log access (`docker compose logs`), **log rotation** (Docker's default json logs can fill the disk), disk usage alerts.
- **Pruning**: old images pile up on a small disk; prune with care.

## Discovery questions

- "Prod is broken after the last release. What's the fastest way back, and what do you need to know to do it?"
- "Your rollback brings back the old code. The new release ran a migration. Is the old code OK with the new schema?"
- "Your VM disk dies tonight. What do you lose? What can you restore, from where, and how long does it take?"
- "Your app is down at 3 am. Who finds out, and how?"
- "The disk is 100% full. Name three things on your VM that grow forever."

## Steps (learner does it)

1. Rollback workflow (`workflow_dispatch`, input: image tag, environment choice, still gated by environment protection for prod).
2. Backup job: `pg_dump` per environment + archive of the uploads volume, scheduled (cron on the VM or a scheduled workflow over SSH), copied off-VM (e.g. downloaded as a workflow artifact with short retention, or Azure Blob Storage). Decide retention, write why.
3. Restore test into a throwaway container; verify row counts/files.
4. External uptime check (a scheduled workflow `curl`, or a free uptime service) + Docker log rotation + restart policies.

## Done-check

- **Rollback drill**: a bad release is in prod; they return to the previous SHA in under ~5 minutes. They share the run URLs and timings.
- **Restore drill**: they restore last night's backup into a scratch DB and show the data.
- A down `/health` produces an alert they actually receive.
- Verify read-only: read the workflows; `gh run list`; ask them to paste restore output.

## Understanding check

- "What are your RPO and RTO right now? How would you improve each?"
- "Why is the backup copy stored off the VM?"
- "Which part of your setup is still a single point of failure? Is that OK for this project?"

## Common mistakes

- Backing up the DB but not the uploads (or the reverse).
- Backup stored only on the same VM.
- Rollback workflow that rebuilds instead of redeploying the old tag.
- No log rotation → disk full months later.
- Backup files containing secrets stored somewhere public (artifacts on a public repo are readable by others: check visibility and retention).

## Drill (recommended; this one is the stage's done-check)

- **Bad release in prod:** you introduce a bug in app code that passes CI but breaks a key route. It goes through dev and they approve prod. They detect it (monitoring), roll back, then fix forward.

## Wrap-up of the course

When stage 7 is done: ask them to write a short "How my pipeline works" section at the top of `LEARNING.md` in their own words: the full path from commit to prod and back. That paragraph is the proof of everything. Then suggest next topics: IaC (Bicep/Terraform for the VM), OIDC instead of long-lived SSH keys, blue/green deploys, managed DB, observability (metrics/traces).

## Docs

- pg_dump: https://www.postgresql.org/docs/current/app-pgdump.html
- pg_restore: https://www.postgresql.org/docs/current/app-pgrestore.html
- Docker logging drivers / rotation: https://docs.docker.com/engine/logging/drivers/json-file/
- Restart policies: https://docs.docker.com/engine/containers/start-containers-automatically/
- Manually running a workflow: https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow
- Azure Blob Storage quickstart (CLI): https://learn.microsoft.com/azure/storage/blobs/storage-quickstart-blobs-cli
