# Operations

## Pipeline

- **CI** (`ci.yml`) runs on every pull request and push to `main`: production dependency audit, `npm run check`, and a Docker image build.
- **Deploy** (`pages.yml`) runs CI, then publishes to GitHub Pages when a `v*` tag is pushed or the workflow is started by hand.
- **Dependabot** opens grouped npm updates weekly, and action and base image updates monthly.

## One-time repository settings

These are set on GitHub and cannot be committed.

1. Settings, Pages, Source: GitHub Actions.
2. Settings, Environments, `github-pages`: allow deployments from `v*` tags as well as `main`.
3. Settings, Rules: protect `main`, require a pull request and the `check` and `docker` jobs.
4. Settings, Code security: enable Dependabot alerts and secret scanning with push protection.

## Release

1. Merge into `main` through a pull request with CI green.
2. Update `CHANGELOG.md` and the version (`npm version <x.y.z> --no-git-tag-version`) in that pull request.
3. `git tag vX.Y.Z && git push origin vX.Y.Z`.

## Rollback

Start the deploy workflow by hand and choose the last good tag under "Use workflow from". Installed copies update themselves on their next visit. Learner progress is stored in the browser and is not touched by a deploy, but a release that changes the progress format must still read older data.

## Secrets

The license private key never goes in the repository or in GitHub. Only the public key is a repository variable.
