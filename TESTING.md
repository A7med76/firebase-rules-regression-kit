# Local verification — 2026-12-26

- Node 26.13.0, npm 11.20.0, Java 21, local Firebase CLI 15.28.1.
- Unit suite: 6 passed, 0 failed.
- Integration suite: 12 access-control cases passed, 0 failures, 0 errors against local Firestore and Storage emulators. No cloud deployment or live project tested.
- Node 22 CI configuration is included but not yet run on GitHub. npm install reported engine warnings for transitive dependencies on Node 26 and upstream deprecation notices; use Node 22 for the supported configuration.
- The source uses only synthetic fixtures and demo endpoints. No production access is intended or asserted.
