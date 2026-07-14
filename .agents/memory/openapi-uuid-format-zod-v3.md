---
name: OpenAPI uuid format breaks zod codegen
description: format:uuid on id fields in openapi.yaml fails Orval-generated zod codegen typecheck on this repo's pinned zod version.
---

The repo's zod dependency is pinned to v3 (e.g. `zod@3.25.76`). Orval-generated
Zod schemas translate an OpenAPI `type: string, format: uuid` field into
`zod.string().uuid()` in newer Orval defaults, or in some generator paths into
bare `zod.uuid()` — either way, `.uuid()` as a standalone/chained validator in
the generated output can end up incompatible with the pinned zod v3 API
surface (that helper form is a zod v4-ism), breaking `tsc --build` after
codegen.

**Why:** discovered while writing `lib/api-spec/openapi.yaml` for a project —
adding `format: uuid` to every id field caused the generated
`lib/api-zod/src/generated/api.ts` to fail typecheck immediately after
running codegen.

**How to apply:** when authoring OpenAPI specs for id fields in this stack,
just use `type: string` with no `format`. Don't add `format: uuid` unless you
first confirm the pinned zod major version in the target repo supports the
generated validator. Database-layer ids can still be real Postgres `uuid`
columns via Drizzle — the OpenAPI/zod layer treating them as plain strings is
fine and decoupled from the DB layer.
