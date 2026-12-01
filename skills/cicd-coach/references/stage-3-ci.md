# Stage 3: CI on every pull request

**Goal:** every PR automatically runs lint, tests against a real Postgres, builds the image and runs security scans. `main` cannot receive a merge unless those checks pass.

## Concepts to land

- **CI = fast, automatic feedback before merge.** The gate is only real if it is a *required* status check.
- **Workflow anatomy**: triggers (`on: pull_request`), jobs (run in parallel, fresh VM each), steps, runners. Jobs share nothing unless told (artifacts, `needs`).
- **Service containers**: a real Postgres in CI, so integration tests test the real thing. Mocks vs real DB tradeoff.
- **Dependency caching**: why and the cache-key idea (lockfile hash).
- **Least privilege**: `permissions: contents: read` at the top. The `GITHUB_TOKEN` can do damage if a step is compromised.
- **Supply chain**: third-party actions run code in your pipeline. Pin to a major version at least; pinning to a commit SHA is the stricter option. Discuss the tradeoff.
- **Security scanning, three kinds**:
  - **Secrets** in code (e.g. gitleaks).
  - **Vulnerable dependencies** (e.g. `dependency-review-action`, or the language's audit tool, or Trivy `fs`).
  - **Vulnerable image** (e.g. Trivy image scan on the built image).
- **Gate policy**: which severity fails the build, which only warns, what about unfixable CVEs (`ignore-unfixed`). A scanner that blocks on everything gets disabled by the team; a gate that blocks nothing is theatre. The learner decides and writes the *why* in the journal.
- **Concurrency**: cancel superseded runs on the same PR.
- **Fail fast, order by cost**: cheap checks (lint, secret scan) before expensive ones.

## Discovery questions

- "Your tests pass on your laptop. What guarantees they pass for your teammate's PR?"
- "Your tests need Postgres. On a fresh CI machine, where does it come from?"
- "Two jobs: `test` and `build`. Does `build` see files created by `test`?"
- "A CVE is found in your base image but no fixed version exists yet. Should the PR be blocked?"
- "Someone opens a PR from a fork that changes your workflow to print secrets. What protects you?" (fork PRs don't get secrets by default; `pull_request` vs `pull_request_target` danger)
- "Which check should run first, and why?"

## Steps (learner writes the workflow)

1. `.github/workflows/ci.yml` triggered on `pull_request` (and optionally `push` to `main`).
2. Lint + test job with a Postgres service container; DB URL passed via env; migrations/schema applied before tests.
3. Build the image (no push yet: that's stage 4).
4. Scans: secret scan, dependency scan, image scan with their chosen severity gate.
5. Top-level `permissions`, `concurrency`, caching.
6. Add the CI checks as **required status checks** in the `main` ruleset/protection.

## Done-check

- A PR with a deliberately broken test shows red and the **merge button is blocked**. They share the PR URL.
- A green PR exists and merges.
- Verify read-only: read the workflow; `gh run list`, `gh run view <id>`; `gh api` on rulesets/protection shows required checks.

## Understanding check

- "Your check is red, but you can still click merge. What's missing?"
- "Why test against a real Postgres instead of SQLite in CI?"
- "Explain your scan gate policy in two sentences. What would make you change it?"
- "Why `permissions: contents: read` if nothing breaks without it?"

## Common mistakes

- Using `localhost` vs service name incorrectly (on a runner VM with service containers it's `localhost` + mapped port; inside a container job it's the service name): make them find which applies.
- Tests start before Postgres is ready (missing health options on the service).
- Required check name doesn't match the job name, so the rule never triggers.
- `continue-on-error` or `exit-code: 0` on the scanner, so the gate never fails.
- Secrets echoed in logs.

## Drills (optional, recommended)

- **Committed secret:** you add an obviously fake key to the app code on a PR branch. Does their secret scan stop it?
- **Vulnerable dependency:** you add (or downgrade to) a dependency version with a well-known CVE on a PR branch. Does the gate block? If not, is that their intended policy?
- **Flaky ordering:** you make a test depend on DB state left by another test. Ask them why it passes locally and fails in CI sometimes.

## Docs

- Workflow syntax: https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions
- PostgreSQL service containers: https://docs.github.com/en/actions/use-cases-and-examples/using-containerized-services/creating-postgresql-service-containers
- Caching dependencies: https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/caching-dependencies-to-speed-up-workflows
- Security hardening for Actions: https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions
- Concurrency: https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/control-the-concurrency-of-workflows-and-jobs
- Dependency review: https://docs.github.com/en/code-security/supply-chain-security/understanding-your-software-supply-chain/about-dependency-review
- Trivy: https://trivy.dev/
- Gitleaks: https://github.com/gitleaks/gitleaks
