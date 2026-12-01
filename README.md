# cicd-coach

A Claude Code plugin that coaches you through building a **complete CI/CD chain yourself**: from Git, through Docker and GitHub Actions CI with tests and security scans, to automatic deploys to dev and approval-gated deploys to prod, plus rollback and backups.

The coach **does not write your DevOps files**. It asks questions so you discover why each piece is needed, gives short tasks with the reason and an official doc link, reads your CI logs to help you understand your mistakes, and checks that you can explain what you built. Expect this to take **days to weeks**: the goal is deep, practical understanding.

## What you'll build

| # | Stage |
|---|---|
| 0 | An app (yours or one built with the coach) with env config, a real health check, a DB route, a file route, tests |
| 1 | Git flow: protected `main`, pull requests |
| 2 | Docker image + local compose with Postgres and volumes |
| 3 | CI on every PR: lint, tests vs real Postgres, image build, secret/dependency/image scans |
| 4 | Image pushed to GHCR, tagged by commit SHA |
| 5 | Auto-deploy to **dev** on an Azure VM (free tier) on every merge |
| 6 | **Prod** deploy of the same image after manual approval |
| 7 | Rollback, backups and restore, monitoring |

Main path: GitHub Actions, Docker, Postgres, GHCR, one Azure B1s VM. Any app language.

## Install

```
/plugin marketplace add <your-github-username>/cicd-coach
/plugin install cicd-coach@cicd-coach
```

Then, in an empty folder or your app's repo, tell Claude: *"I want to learn CI/CD by building it myself."*

## Talking to the coach

Replies are short by default. Plain words you can use any time:

- `hint`: a bit more help on the current step
- `why`: the reasoning behind the current step
- `explain`: a long, detailed explanation
- `status`: where you are and what's next
- `stuck`: the coach reads your files/CI logs and helps you diagnose
- `later`: postpone an incident drill

Your progress lives in `LEARNING.md` in your repo: a journal you commit, where you write the *why* of every decision.

## Repo layout

```
.claude-plugin/        plugin + marketplace manifests
skills/cicd-coach/
  SKILL.md             coach rules
  references/          onboarding + one file per stage
  assets/              LEARNING.md template
  evals/               behaviour tests (claude plugin eval)
```
