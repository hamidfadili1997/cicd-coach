# Stage 1: Git and team flow

**Goal:** a GitHub repo where nobody (including the learner) can push straight to `main`; every change goes through a pull request. This is the entry point of the whole chain: CI and CD will hang off these events.

## Concepts to land

- **`main` = always deployable.** Later, every merge to `main` will deploy to dev automatically. So what reaches `main` must be reviewed and checked.
- **Trunk-based flow with short-lived branches** (recommended for this course): branch → PR → checks → merge. Compare briefly with GitFlow and why most CD teams avoid long-lived branches (merge pain, late integration).
- **PR = the checkpoint** where CI runs (stage 3) and where review happens.
- **`.gitignore` is a security control**, not tidiness: `.env`, uploads, build output, local DB data.
- **Public repo** (recommended): the journal is a portfolio, and on GitHub's free plan some features used later (branch protection/rulesets, environment protection rules) are only available on public repos. Tell them to check GitHub's current plan docs rather than trusting you. A public repo means secrets must never be committed, which is the right discipline anyway.

## Discovery questions

- "Tomorrow every commit on `main` goes to a server automatically. What could go wrong if anyone can push to `main` directly?"
- "Which files in your project must never end up on GitHub? Why each one?"
- "You committed `.env` by mistake, then deleted it in the next commit. Is the secret safe now?" → no, it's in history; the fix is to **rotate the secret**, history rewriting is secondary.
- "If a branch lives for 3 weeks, what happens when you merge it?"

## Steps (learner does all of them)

1. `git init` (if needed), meaningful first commit, `.gitignore` written by them (they may start from GitHub's template for their language but must explain each project-specific line).
2. Create the GitHub repo, push.
3. Create `LEARNING.md` from the template if not done yet (onboarding), commit it.
4. Protect `main` (ruleset or branch protection): require a PR before merging, block force-push and deletion. Required status checks come in stage 3; tell them so.
5. Do one change through a branch + PR + merge.

## Done-check

- A direct `git push origin main` is **rejected**. They show the error output.
- One merged PR exists. Verify read-only: `gh pr list --state merged`, `gh api repos/{owner}/{repo}/rulesets` or `gh api repos/{owner}/{repo}/branches/main/protection`.
- `git ls-files` contains no `.env`, no uploads, no build output.

## Understanding check

- "Why protect `main` before setting up CD rather than after?"
- "A teammate's PR is approved but CI hasn't run yet. Should merge be possible? What setting controls that (coming in stage 3)?"
- "You see an API key in a PR diff. What are the steps, in order?"

## Common mistakes

- Protection rule created but targeting the wrong branch name (`master` vs `main`).
- Admins allowed to bypass, so the rejection test "passes" only by accident or never triggers. Ask them to test as themselves.
- `.gitignore` added after the file was already committed (still tracked → `git rm --cached`).

## Drill (optional, recommended)

- **Leaked secret:** you put an obviously fake key (`AKIAFAKEFAKEFAKEFAKE`) in a file on a branch. Ask: "This was pushed an hour ago. What do you do?" Expected: rotate first, then remove, then consider history; plus "what will stop this next time?" (secret scanning in stage 3).

## Docs

- Git book (branching): https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell
- Rulesets: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets
- Protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- gitignore templates: https://github.com/github/gitignore
