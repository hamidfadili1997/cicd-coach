# Stage 6: Production with approval

**Goal:** after dev is deployed and healthy, the pipeline **waits for a human approval**, then deploys the **exact same image** (same digest) to prod, with prod's own config and secrets.

## Concepts to land

- **Continuous Delivery vs Continuous Deployment**: dev is continuous deployment; prod is continuous delivery (always deployable, released on a decision).
- **GitHub Environments**: `dev` and `production`, each with its own secrets/variables and protection rules. **Required reviewers** pause the job until approved. Deployment branch rules: only `main` may deploy to production.
- **Promotion, not rebuild**: the prod job uses the SHA tag (better: the digest) produced in stage 4. Proof = dev and prod digests match.
- **Per-environment config**: same image, different `.env`: DB credentials, hostnames, log level. A value that exists only in dev is a classic prod crash.
- **Separation of secrets**: the dev job must not be able to read prod secrets. Environment-scoped secrets give that.
- **Plan caveat**: environment protection rules on private repos depend on the GitHub plan. The recommended public repo avoids the issue; tell them to check the current GitHub docs.
- **Who approves?** On a solo project they approve themselves; in teams, discuss "prevent self-review" and separation of duties.

## Discovery questions

- "Dev is green. What do you want to check (or who should decide) before prod?"
- "Your prod job rebuilds the image from the same commit. Is it the same software? How would you prove it?"
- "Your dev workflow job is compromised. Can it read the prod DB password? What would prevent that?"
- "Someone runs the workflow from a feature branch. Can it deploy to prod?"

## Steps (learner does it)

1. Create environments `dev` and `production` in repo settings; move secrets/variables into the right environment.
2. `production`: required reviewer(s), deployment branches limited to `main`.
3. A `deploy-prod` job: `needs: deploy-dev`, `environment: production`, deploys the same tag/digest to the prod compose project, migrations, smoke test on the prod URL.
4. Record the deployed digest for both environments in the job summary.

## Done-check

- A merge deploys dev, then the run **pauses** at production "Waiting for review". They approve, prod updates.
- Dev and prod run the **same digest** (job summaries, or they paste `docker inspect` output from the VM).
- Verify read-only: `gh api repos/{o}/{r}/environments` (protection rules), `gh run view` showing the approval, `curl` both health endpoints.

## Understanding check

- "Your prod deploy is waiting for approval and a new merge lands. What happens to the waiting one? Is that what you want?" (concurrency + newer run behaviour)
- "Why is 'same digest in dev and prod' the single most important property of this stage?"
- "List what's different between dev and prod in your setup and why each difference exists."

## Common mistakes

- Prod job rebuilding the image or using `:latest`.
- Secrets defined at repo level instead of environment level, so every job sees them.
- Prod `.env` missing a variable dev has → crash at startup (stage 0's fail-fast makes it obvious, if they did it).
- Prod and dev compose projects sharing a volume name.

## Drill (optional, recommended)

- **Dev-only config:** you add a feature that needs a new env var. They add it to dev only. Approve prod and watch it fail at startup. Ask: how could the pipeline catch this *before* the approval step? (e.g. a config validation step, `.env.example` as the contract checked in CI)

## Docs

- Managing environments: https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment
- Reviewing deployments: https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/reviewing-deployments
- Continuous delivery concepts: https://martinfowler.com/bliki/ContinuousDelivery.html
