# Implementation Plan: Backend specification workflow

**Branch**: `docs/backend-baseline` | **Date**: 2026-10-04 | **Spec**: [spec.md](spec.md)
**Roadmap**: BE-02; BE-00/01 accepted prerequisites.

## Summary
Initialize installed Spec Kit in src, customize one constitution, author this setup feature and
map the remaining BE roadmap without generating speculative CRM designs or changing source.

## Technical Context
- Language/version: Markdown, Bash, Python 3; specify-cli 1.1.1.dev0 (CLI reports Python 3.14.4).
- Dependencies: installed Specify CLI with bundled Codex integration and sh scripts; Git.
- Storage: checked-in documents/JSON; ignored machine-local feature pointer; no DB writes.
- Testing: Bash syntax, feature prerequisite resolution, JSON and roadmap dependency validation.
- Platform/type: Linux; internal contributor tooling inside an existing web repository.
- Performance: no new runtime SLA; scope is 59 roadmap entries and one setup feature.
- Constraints: preserve Express/ESM/pg, backend/frontend files and <type>/<name> branch convention.

## Constitution Check
Pre-design and post-design: PASS. Scope is BE-02 only; approved DEC references preserved;
no runtime/security implementation claims, DB mutations or new dependencies. Source stays intact.
No extra business clarification is needed for this tooling feature.

## Project Structure
```text
src/
  .agents/skills/speckit-*/SKILL.md
  .specify/memory/constitution.md
  .specify/scripts/bash/
  .specify/templates/
  specs/README.md
  specs/ROADMAP.md
  specs/001-backend-spec-workflow/
    spec.md, plan.md, tasks.md, research.md, data-model.md, quickstart.md
    checklists/requirements.md
  backend/   (unchanged)
  frontend/  (unchanged)
```
Use the installed version's feature-directory state, independent of Git branch names.
No public interface/CRM endpoint is introduced; contracts/ is unnecessary for this internal feature.

## Execution
1. Inspect version, help, existing project markers and user diff; initialize from bundled assets.
2. Resolve active templates; establish constitution v1.0.0 from accepted contract/DEC rules.
3. Author setup specification/plan/tasks, guide and exact roadmap dependency mapping.
4. Validate paths, unique constitution, scripts and source preservation; record evidence in worklog.
5. Stop for review. BE-03 and application tests belong to later work.
