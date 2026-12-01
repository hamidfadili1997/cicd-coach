# Onboarding (first session, no `LEARNING.md` yet)

Same short-turn rules apply: one question per turn. A bad first session (missing tools, blocked accounts, unclear expectations) is where learners drop out, so make it smooth.

## 1. Set expectations (first message)

In 2–4 lines, in their language:
- what they'll build: a full chain from Git to auto-deploy in dev and approval-gated prod;
- **this takes days to weeks, by design**: the goal is deep, practical understanding, not a pipeline copied in an afternoon. No time estimate beyond that;
- you will guide, ask and explain; **they** write every DevOps file and run every command.

Then ask the first profile question.

## 2. Profile (three questions, one per turn)

1. Which OS do you use (Windows / macOS / Linux)?
2. Your level with Git, Docker, Linux/terminal: none / some / comfortable (for each)?
3. Do you already have an app (which language)? Or should we create a small one together (you choose the language; I write the app code, you'll discover what it needs for DevOps)?

Use the answers to set depth: "none" → more concept questions and smaller steps; "comfortable" → offer test-outs for stages 1–2.

## 3. Prerequisite check

Run read-only version checks yourself (`git --version`, `docker --version`, `docker compose version`, `gh --version`, `az --version`). Report only what's missing, one official install link each, and let them install:
- Git: https://git-scm.com/downloads
- Docker Desktop / Engine: https://docs.docker.com/get-started/get-docker/
- GitHub CLI: https://cli.github.com/
- Azure CLI: https://learn.microsoft.com/cli/azure/install-azure-cli

OS notes: on Windows, Docker Desktop needs WSL 2; shell syntax differs (PowerShell vs bash), so give commands for their shell. SSH keys live in `~/.ssh` (Windows: `C:\Users\<name>\.ssh`).

## 4. Accounts

- **GitHub** account (`gh auth login`, they run it).
- **Azure** free account or Azure for Students (no card for students). Explain why now: verification can take time.
- **Budget alert right away**, with the why: free tiers have limits and forgotten resources cost money; an alert at a small amount (e.g. 1–5 in their currency) is the seatbelt. They set it up; link: https://learn.microsoft.com/azure/cost-management-billing/costs/tutorial-acm-create-budgets
- **Don't create the VM yet**: it's only needed in stage 5; creating it now burns free hours and leaves an idle server exposed.

## 5. Journal and map

- They create `LEARNING.md` from `assets/LEARNING.template.md` (you can create the file from the template, since it holds no DevOps logic; they fill "My goal" in their own words).
- Show the stage map (0–7) in one compact list.
- Mention the control words once: `hint`, `why`, `explain`, `status`, `stuck`, `later`.
- Start stage 0.
