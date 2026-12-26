# Firebase Rules Regression Kit

An independent, early-stage toolkit for recording Firebase access-control test outcomes. Inspired by existing emulator-based regression checks developed for a private application; the example is newly written, synthetic, and contains no application source, production rules, credentials, or user data. No public adoption or prior public release is claimed.

The reusable matrix distinguishes expected access from specific authorization denials and treats connectivity and other unexpected errors as errors, never as successful denials. Cases run sequentially and return compact, JSON-serializable rows without raw exception messages. A sample demonstrates cross-user isolation, anonymous access, and write-once uploads. It is a local regression aid, not a security certification or production scanner.

## Run locally

Requires Node.js 22+ and Java 21 on PATH. No cloud account or live Firebase project is required.

```sh
npm ci --ignore-scripts
npm test
npm run test:emulator
```

The integration tests require explicit loopback emulator hosts and a `demo-` project ID. Do not point them at production. The emulator may download runtime files on its first invocation. Replace the synthetic rules with your own local rules in a separate working copy; never commit credentials, customer data, or production configuration. Tests only cover the cases exercised, and emulator semantics may differ from live services.

## Reuse the matrix

```js
import { runMatrix, summarize } from './src/matrix.mjs';
const rows = await runMatrix([
  { id: 'synthetic-read', expected: 'allow', operation: async () => 'example' },
]);
console.log(JSON.stringify({ totals: summarize(rows), rows }, null, 2));
```

A `FAIL` means actual authorization differed from expectation. `ERROR` indicates an unexpected or infrastructure failure. Treat both as failing test runs. The included integration test asserts all expected cases pass.

## Status

Initial public release, version 0.1.0. This is a new project. The maintainer welcomes reproducible issues and intends to maintain regression examples, dependency updates, and tested releases. Licensed under MIT; see LICENSE.
