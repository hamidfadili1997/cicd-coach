# Stage 4: The artifact (registry)

**Goal:** every merge to `main` builds the image **once** and pushes it to GitHub Container Registry (GHCR), tagged with the commit SHA. From now on, deploying means "run this exact image", never "rebuild from source".

## Concepts to land

- **Build once, promote many**: the image tested is the image deployed to dev and then prod. Rebuilding for prod would mean shipping something nobody tested (different base image patch, different dependency resolution).
- **Registry** = storage for artifacts that servers can pull from.
- **Tags vs digests**: tags (`:abc1234`, `:latest`) are mutable labels; a digest (`sha256:…`) is the immutable identity of the image. Why `:latest` is dangerous for deploys (you can't tell what's running, can't roll back reliably).
- **Tag by commit SHA**: traceability from running container → exact commit → PR → review.
- **`GITHUB_TOKEN` with `packages: write`** only in the job that pushes. Least privilege again.
- **Visibility**: making the package public lets the VM pull without credentials (fine for a public repo with no secrets in the image, which stage 2 ensured). Private is possible too: then the VM needs a read-only token; discuss the tradeoff.
- **Linking the package to the repo** (OCI `source` label) so permissions and visibility make sense.

## Discovery questions

- "Prod will run the image. Should prod's workflow rebuild it from the same commit? What could differ?"
- "Your server runs `myapp:latest`. A bug appears. Which commit is running?"
- "What's the difference between `myapp:abc1234` and `myapp@sha256:…`? Which one could someone overwrite?"
- "Which events should push an image: every PR, or only merges to `main`? Why?"

## Steps (learner writes it)

1. A workflow (new file or a job in an existing one) triggered on `push` to `main`.
2. Log in to `ghcr.io` with `GITHUB_TOKEN`; job-level `permissions: packages: write, contents: read`.
3. Build and push with tag = full or short commit SHA (they choose and justify). Optionally a moving `main` tag in addition, and discuss why it must not be what deploys use.
4. Output the image **digest** in the job summary.
5. Set package visibility (decide public/private and write why in the journal).

## Done-check

- After a merge, `docker pull ghcr.io/<owner>/<repo>:<sha>` works from their machine (logged out, if public).
- The digest shown by `docker image inspect` matches the one in the workflow summary.
- Verify read-only: `gh run list --branch main`, read the workflow, `gh api /users/<owner>/packages?package_type=container` (or `/orgs/...`).

## Understanding check

- "A teammate re-pushes the tag `abc1234` with a different image. How would you detect it? How do digests protect you?"
- "Why does the push job need `packages: write` but the PR CI job shouldn't have it?"
- "What exactly ties a running container back to a code review?"

## Common mistakes

- Image name with uppercase letters (registry names must be lowercase; `github.repository` can contain uppercase owners).
- Pushing on every PR, including from forks.
- Building again in a later deploy job instead of reusing the pushed tag.
- Forgetting to set `permissions`, then hitting `denied: permission_denied`.

## Drill (optional, recommended)

- **Mutable tag:** ask them to simulate it: push a different image under the same SHA tag from their laptop (to a test name), then show how the digest reveals it. Discuss what registries offer against it (immutable tags on some registries).

## Docs

- Working with the Container registry: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
- Publishing Docker images with Actions: https://docs.github.com/en/actions/use-cases-and-examples/publishing-packages/publishing-docker-images
- Docker build-push action: https://github.com/docker/build-push-action
- Image digests: https://docs.docker.com/reference/cli/docker/image/pull/#pull-an-image-by-digest-immutable-identifier
