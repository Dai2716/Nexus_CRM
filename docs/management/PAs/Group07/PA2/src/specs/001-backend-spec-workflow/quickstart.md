# Validate BE-02

From repository root:
```bash
cd src
specify --version
SPECIFY_FEATURE_DIRECTORY=specs/001-backend-spec-workflow bash .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks
for script in .specify/scripts/bash/*.sh; do bash -n "$script" || exit; done
cd ..
git diff --check
git diff --exit-code -- src/backend src/frontend docker-compose.yml README.md
```
Expected: version 1.1.1.dev0, paths inside src/specs/001-backend-spec-workflow,
required artifacts found, script syntax passes and no tracked application/config diff.
This validates tooling, not CRM behavior. Guide: [../README.md](../README.md).

Fresh checkout: explicitly set SPECIFY_FEATURE_DIRECTORY as above; local feature.json is ignored.
Teammate training pending: open project at src, discover skills, and rehearse spec -> plan -> tasks
for the next authorized feature. No claim that another teammate has performed this exercise.
