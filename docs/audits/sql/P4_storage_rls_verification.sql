-- P4: Storage policies / bucket hardening verification
-- STATUS: NOT EXECUTED. NEEDS OWNER APPROVAL. READ-ONLY PRE-CHECK REQUIRED FIRST.

-- Purpose
-- Verify storage bucket policies match server-mediated upload design (uploads via service-role API route).

-- PRE-CHECK (read-only)
SELECT id, name, public FROM storage.buckets ORDER BY name;

SELECT schemaname, tablename, policyname, roles, cmd
FROM pg_policies
WHERE schemaname='storage' AND tablename='objects'
ORDER BY policyname;

-- PROPOSED SQL
-- None prepared without live policy evidence. Prepare specific DROP/CREATE POLICY only after pre-check
-- confirms overly broad policies and owner confirms intended access.

-- POST-VERIFICATION (read-only)
-- Re-run pre-check queries and confirm only intended policies remain.

-- ROLLBACK
-- Restore exact prior policy SQL captured during pre-check.

-- OWNER QUESTIONS
-- 1. Are product-images public-read intended? (current app uses public URLs)
-- 2. Should any client-side direct storage upload remain, or service-role API only?