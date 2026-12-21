# HousingOps | Room readiness

**Six open issues. Three blocked rooms.** A housing supervisor needs to know how many rooms are unavailable for move-in. Counting repair tickets gives the wrong answer when several tickets concern the same room.

This runnable TypeScript sample extracts the permission checks, building aggregation and answer formatting from my independent HousingOps project. It replaces database queries with two synthetic building summaries. See the [full HousingOps platform](https://github.com/yuvx22/housingops-platform) for the Next.js application, screenshots and test suites.

## Try it locally

Use Node.js 24.24 or newer. No packages, database or API key are required.

```sh
node demo.ts
node --test readiness.test.ts
```

| Measure | Building A | Building B | Portfolio |
| --- | ---: | ---: | ---: |
| Ready | 6 | 3 | 9 |
| Provisionally ready | 1 | 1 | 2 |
| Blocked | 2 | 1 | 3 |
| Awaiting inspection | 1 | 0 | 1 |
| Open issues | 5 | 1 | 6 |

A supervisor sees **11 of 15** units ready or provisionally ready. An administrator sees **3** blocked units. A resident assistant receives no answer from this interface.

## Design decisions

- **Access comes first.** The sample adapter checks the administrative gate and domain permissions. Only administrators and supervisors can use this assistant. A role passed to the demo is a test input. The full application resolves identity separately.
- **Calculate once.** The reducer sums building summaries in a single pass. The readiness answer includes provisional units, while blocked counts come directly from the summary.
- **Keep the evidence.** Each answer includes a metric, denominator, provenance and an internal workspace reference. The workspace link belongs to the full application.
- **Test the boundary.** Nine sample tests cover rollups, empty data, citations and access restrictions. These tests are separate from the full application’s AI evaluation suite.

## Source guide

[Core logic](readiness.ts) · [Synthetic fixtures and demo](demo.ts) · [Tests](readiness.test.ts)

This example assumes valid, non-overlapping building summaries. It does not include real resident records, the database, login screens or a live model.
