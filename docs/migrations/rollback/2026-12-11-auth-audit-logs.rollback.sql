-- Rollback for docs/migrations/2026-12-11-auth-audit-logs.sql
-- STATUS: PREPARED - NOT EXECUTED. Review before use.
-- This removes auth audit log storage. App already swallows audit insert failures.

drop table if exists public.auth_audit_logs;
