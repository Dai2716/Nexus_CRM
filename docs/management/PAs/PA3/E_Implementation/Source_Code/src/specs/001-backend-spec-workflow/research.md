# Setup decisions

- Decision: use installed specify-cli 1.1.1.dev0 and bundled templates.
  Rationale: local --version/init --help confirm the actual workflow; no CLI reinstall needed.
  Alternative: upgrading blindly or downloading older --ai templates would mismatch local behavior.
- Decision: initialize src with Codex skills and Bash scripts; no git extension.
  Rationale: required project location; core feature state does not require numbered Git branches.
  Alternative: root initialization or nested Git repository would conflict with the project contract.
- Decision: create one setup feature and a planned roadmap map.
  Rationale: avoids claiming future CRM specs/implementation are generated; detailed specs precede each feature.
  Alternative: generating all CRM artifacts now would exceed BE-02 scope and duplicate requirements.

Evidence: `specify --version`, `specify init --help`, initializer output and installed skill/scripts.
Official reference: https://github.github.com/spec-kit/reference/core.html
All tooling decisions resolved locally; no runtime benchmark/provider verification claimed.
