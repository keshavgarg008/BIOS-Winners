# JeevanSetu security review and migration checklist

## Critical findings (before this patch)

1. `firestore.rules` allowed anyone, including visitors who had never signed in, to read or write **all** `children`, `vaccinations`, `performance`, and `notes` documents. Child `ops` and `meta/counter` documents were also anonymously accessible and writable with only structural checks. This permits disclosure, poisoning, and tampering of sensitive information if the rules are deployed.
2. The user profile collection allowed every signed-in account to read the other accounts' names, mobile numbers, and workplace details.
3. The `firebase.json` configuration did not reference `firestore.rules`; the actual deployed rules must be inspected in Firebase Console independently.
4. Registration allows a user to select a role such as doctor/teacher without professional verification. UI role checks do not authorize Firestore reads/writes. The account's role is not a trustworthy permission claim.
5. Child registrations store `registeredBy` as a username. They do **not** store a verifiable guardian/clinical assignment list. `parent-reports.html`, `update-vaccination.html`, and other pages use unrestricted child lookup or assume multiple roles may access the same record.
6. Sensitive child data and sync operations are cached offline, including localStorage and Firestore persistent cache; sharing a device, account switching, and stolen device risks need a dedicated privacy design.
7. Village event rules check `profile().villageId`, but user registration currently writes `place`. They cannot be relied upon for village-level authorization yet.

## Proposed patch: protect data first

- Make user profiles readable only by their authenticated owner and keep UID/role immutable after profile creation.
- Require a matching authenticated user profile and a matching `registeredBy` value to access child documents and subcollections.
- Block listing the entire child collection, cross-account reads and deletion of sensitive records; make op-log and counter paths private to the same record holder.
- Connect `firestore.rules` to `firebase.json` so future Firestore deployments use this file.
- Add automated Node sync tests and basic rules-regression checks in CI.

**Compatibility warning:** These fail-closed policies will reject previously anonymous activity and multi-role collaboration. Legacy records with missing or unknown `registeredBy` may become inaccessible. Child-name search across all children is intentionally blocked. Do not deploy this policy before an access/ownership migration and security-rules emulator tests. A review pull request is safer than directly deploying it.

## Required before deployment

1. Inventory Firebase project's *currently deployed* rules and data, disable anonymous access **immediately in the live console if present**, and prepare access recovery before changing to these stricter rules. Inspect access/audit logs. Avoid exporting real child data to a personal computer or GitHub.
2. Design explicit relationships between a child and approved guardians, ASHA staff, doctors, teachers, and villages. Store verified user UIDs or server-managed grants, not just usernames/phone numbers.
3. Add an administrator-managed staff verification/authorization process. Do not grant clinic/teacher permissions based on roles selected in public sign-up forms.
4. Migrate and validate legacy child records safely in a privileged environment. Backfill `registeredBy` or ownership grants only from trusted evidence.
5. Build rules-unit-testing emulator tests for anonymous, own-record, other-record, same village, different village, each staff role, writes, deletes, and operations/counter transactions. Validate encrypted offline backups and retry behavior using synthetic data.
6. Replace collection-wide child searching with access-controlled assigned-child indexes/queries. Check and update all `public/` pages using child lookups or displaying reports.
7. Plan the handling of offline private data: device lock, per-user partitions, encryption at rest, clear session/logout policies, secure exports/backups, consent, and data deletion/retention.
8. Fix the profile `place` / `villageId` inconsistency using a canonical village ID, not a free-form clinic/school name.
9. Apply authorization changes using reviewed deployment procedures, then confirm the live rules version and test the intended workflows end-to-end.

**Scope:** This patch is not a compliance certification or a guarantee that the app is safe for real medical data. It is a conservative mitigation proposal requiring integration work.
