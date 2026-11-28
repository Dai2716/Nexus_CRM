# Backend Spec Kit — quick guide

**Read first:** [constitution](../.specify/memory/constitution.md),
[approved requirements](../../docs/backend/REQUIREMENTS.md), [backend API contract](../../docs/backend/API_CONTRACT.md),
[roadmap](ROADMAP.md), and [backend worklog](../../BACKEND_WORKLOG.md).

## Installed setup

Spec Kit CLI **1.1.1.dev0**, Codex skills, Bash scripts. Actual command, run from `src/`:
```bash
specify init --here --force --non-interactive --integration codex --script sh --ignore-agent-tools
```
Initialization used bundled assets; no CLI install/upgrade, backend dependency install or DB changes.
Agent executable checks were skipped; generated skill discovery in the user's IDE is not yet verified.
Do not rerun `--force` blindly over customized files. Only one active constitution lives under src.

## Before coding a feature

1. In the contract/worklog, choose one authorized BE task with completed dependencies.
2. Open the project at `src/`; invoke `$speckit-specify` with BE IDs, approved DEC IDs,
   scope and acceptance cases. Use `$speckit-clarify` only for missing business decisions.
3. Run `$speckit-plan`, then `$speckit-tasks`, then `$speckit-analyze` before implementation.
   Detailed artifacts cover the feature; work this turn only on the authorized BE task.
4. Invoke `$speckit-implement` for that task, run relevant checks, log evidence and stop.
   Existing feature: update its spec/plan/tasks instead of creating a duplicate.

These are agent skills, not `specify` CLI subcommands. If skill discovery is unavailable,
read the corresponding `src/.agents/skills/speckit-*/SKILL.md` and follow its steps directly.
Skills do not override user authorization, one-task turns, or push restrictions.

Feature selection is independent of Git branch naming:
```bash
cd src
SPECIFY_FEATURE_DIRECTORY=specs/001-backend-spec-workflow bash .specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks
```
The pointer `.specify/feature.json` is local/ignored. Set the feature path explicitly on a fresh checkout.
Keep Git branches as `<type>/<kebab-case-name>`; core setup installed no branch-creation extension.
Future feature directories use the next free number; [ROADMAP.md](ROADMAP.md) lists logical destinations.

## Evidence and training

BE-02 generated [spec](001-backend-spec-workflow/spec.md),
[plan](001-backend-spec-workflow/plan.md), [tasks](001-backend-spec-workflow/tasks.md).
[Validation commands](001-backend-spec-workflow/quickstart.md); results in the root worklog.
Teammate training and IDE skill discovery are pending. No CRM acceptance test has run in this task.
Official workflow reference: [GitHub Spec Kit](https://github.github.com/spec-kit/).
