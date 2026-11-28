# Changelog

All notable changes to Biozaz are documented here. No credentials or secret values are recorded.

## 2026-11-28 — Stage 3: Backup and branch

- Verified clean Git state on `main` at `861600c`.
- Created development branch `biozaz-transformation`.
- Verified `.env.local` and all credential files are excluded from Git.
- Hardened `.gitignore` to exclude `.env`, `.env.*`, `*.pem`, `*.key` and `*.pfx`, while keeping `.env.example` tracked.
- Added `docs/PROJECT_AUDIT.md` and `docs/IMPLEMENTATION_PLAN.md` from the read-only Stage 1 audit.
- No application source code, database data or deployment configuration was changed.
