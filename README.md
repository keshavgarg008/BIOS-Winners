# BIOS-Winners — JeevanSetu

An offline-first prototype for child vaccination, medical notes, and education records.

**Important:** This prototype processes sensitive children's information. It is not ready to accept real patient/student data or production deployment without a full security, consent, and compliance review.

## Project layout

- `public/`: Firebase Hosting application (HTML, JavaScript, PWA shell and offline sync).
- `firestore.rules`: Firestore access policy; `firebase.json` must reference this file.
- `sync-tests/`: unit tests for clock, conflict handling, encrypted backup, and sync transport.
- `village_registry/` and `flutter_application_1/`: Flutter project directories, not part of the hosted web build.
- Top-level HTML/JS: additional copies of some hosted pages; **`public/` is the directory configured for Firebase Hosting**. Changes to top-level copies alone will not update the hosted web app.

## Running tests

With Node.js 20 or later:

```sh
node --test sync-tests/*.test.js
```

The security configuration tests only check basic regression patterns. They **do not** simulate Firestore authorization decisions. Before changing deployed Firestore rules, use the Firebase Emulator Suite and test each user role against every document path.

## Security status and rollout

See [`docs/SECURITY_REVIEW.md`](docs/SECURITY_REVIEW.md) for a migration checklist. The proposed rules are intentionally restrictive: child records can be accessed only by the registered account that created them. Existing multi-role sharing, open-ended child searches, and legacy records without `registeredBy` will require an authorization-data migration before these rules can be safely deployed.

Firebase web configuration values in front-end files are public client configuration, not administrative credentials. Protect the database using server-side authorization and Firestore rules. Client-side `sessionStorage`, role-page checks, and offline caches cannot serve as an access-control boundary.

Never upload identifiable child, medical, or school information into issues, CI logs, or public example files. Test with synthetic records only.
