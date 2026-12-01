# My CI/CD learning journal

> Built step by step with a coach, by me: every DevOps file in this repo was written by me.
> The coach updates status and checkboxes. **I write every "Why".**

## My goal
<!-- In your own words: why are you doing this, what do you want to be able to do at the end? -->

## Profile
- OS:
- Level (Git / Docker / Linux):
- App: <language, framework, what it does>

## Status
- **Current stage:** 0
- **Current step:**
- **Last session:** <date>

## Stages

### 0. App contract
- [ ] Config only from env vars, `.env.example` complete (proof: )
- [ ] `/health` checks the DB, fails when DB is down (proof: )
- [ ] DB route, file route, tests pass (proof: )
- [ ] Understanding check passed

**Why** (my decisions and reasons):
-

### 1. Git and flow
- [ ] Direct push to `main` rejected (proof: )
- [ ] First PR merged (proof: )
- [ ] Understanding check passed

**Why:**
-

### 2. Containerize
- [ ] `docker compose up` works from a clean clone (proof: )
- [ ] DB rows and files survive a restart (proof: )
- [ ] Understanding check passed

**Why:**
-

### 3. CI on pull requests
- [ ] Broken test blocks the merge (proof: )
- [ ] Security scans in place, gate policy decided (proof: )
- [ ] Understanding check passed

**Why** (including my scan gate policy):
-

### 4. Artifact
- [ ] Image for a commit SHA can be pulled, digest matches (proof: )
- [ ] Understanding check passed

**Why:**
-

### 5. CD to dev
- [ ] VM ready (swap, firewall, reverse proxy, deploy user)
- [ ] Merge → dev updated automatically (proof: )
- [ ] Failing smoke test fails the workflow (proof: )
- [ ] Understanding check passed

**Why:**
-

### 6. Prod with approval
- [ ] Prod waits for approval (proof: )
- [ ] Same digest in dev and prod (proof: )
- [ ] Understanding check passed

**Why:**
-

### 7. Day 2
- [ ] Rollback in under ~5 min (proof: )
- [ ] Backup restored and verified (proof: )
- [ ] Alert received when `/health` is down (proof: )
- [ ] Understanding check passed

**Why:**
-

## Incident drills
| Stage | Drill | Accepted / skipped | What I learned |
|---|---|---|---|

## Concepts to revisit
<!-- The coach adds items here when something was hard. Remove them once you can explain them. -->

## How my pipeline works
<!-- Written at the end, in your own words: from commit to prod and back. -->
