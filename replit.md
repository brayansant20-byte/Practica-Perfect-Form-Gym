# Perfect Form Gym

Sitio oficial de Perfect Form Gym en San Pedro Tlaquepaque: información del gimnasio, horarios, pagos, ubicación y contacto.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/perfect-form-gym run dev` — run the Perfect Form Gym website
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Optional email notice: save `RESEND_API_KEY` in Replit Secrets; set `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL` as environment variables. The sender address must be verified with Resend.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- Website: `artifacts/perfect-form-gym`
- Contact API: `artifacts/api-server/src/routes/contact.ts`
- Contact submissions: `contact_messages` table in the development and production databases
- API contract: `lib/api-spec/openapi.yaml`
- Database schema: `lib/db/src/schema/contact-messages.ts`

## Architecture decisions

- The contact form saves each validated message in PostgreSQL before attempting an optional email notification.
- Email delivery is optional and is never reported as sent unless Resend confirms a successful response.

## Product

The landing page presents verified business details for Perfect Form Gym, including its service, hours, payment methods, location, and a validated contact form.

## User preferences

- Use only the business details provided in the project brief; do not invent gym facilities or services.

## Gotchas

- Contact requests can be received and inspected in the `contact_messages` database table when email notification is not configured.
- Re-run API code generation after changing `lib/api-spec/openapi.yaml`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
