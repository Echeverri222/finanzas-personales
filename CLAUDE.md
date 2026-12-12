# finanzas-personales

Personal-finance app for a single user in Bogotá. UI copy, comments and commit
messages are in Spanish; code identifiers mix Spanish (domain) and English.

Stack: Next.js 14 **Pages Router** (not App Router), React 18, Supabase
(Postgres + Auth + RLS), SWR, Tailwind 3 + shadcn/Radix, Recharts. Deployed on
Vercel.

## Commands

Use the Node major in `.nvmrc` (24). The interactive shell does not load nvm,
so a bare `node` may be Homebrew's newer one:
`export PATH="$(ls -d ~/.nvm/versions/node/v24.*/bin | tail -1):$PATH"`.

| | |
|---|---|
| `npm run dev` | dev server on :3000 |
| `npm run typecheck` / `npm run lint` | tsc / next lint |
| `npm test` | all `scripts/test-*.mjs` (plain Node asserts, no framework) |
| `npm run build` | production build; needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set (any value) |
| `npm run prepush` | the full gate: Node, branch, secrets, migrations, typecheck, lint, tests, build |
| `npm run db:start` / `db:reset` / `db:types` | local Supabase in Docker (ports +100: API 54421, Studio 54423), reset with seed, regenerate `types/supabase.ts` |

A change is done when `typecheck`, `lint`, `npm test` and `build` pass. CI runs
the same on every PR (`.github/workflows/ci.yml`).

## Layout

- `pages/` routes; `pages/api/` the only server code (price sync, price history).
- `views/` large page bodies; `components/` UI (`components/ui` is shadcn, keep it stock).
- `hooks/` **all** Supabase reads/writes, one hook per table, cached with SWR (`lib/swr.js`).
- `lib/` pure logic (money, dates, net worth, price providers). Logic with a test lives here.
- `supabase/migrations/` the schema; `supabase/tests/` SQL assertions.
- `docs/` feature docs (PRD for Patrimonio, tags, recurring payments).

## Rules that prevent bugs this app has shipped

- **Dates:** the user is UTC-5, servers are UTC. Never take a calendar day from
  `toISOString()` or `new Date('yyyy-mm-dd')`; use `todayISO()` (`lib/format.js`)
  and `createSafeDate()` (`lib/dateUtils.ts`). In SQL use
  `(now() at time zone 'America/Bogota')::date`, never `current_date`.
- **Money:** es-CO format (`.` thousands, `,` decimals). Amount fields use
  `components/money/MoneyInput` (it parses with `parseMoneyInput()`), never a raw
  `type="number"` input; display with `formatCurrency`. `numeric` columns
  can arrive as strings: coerce with `Number()` in the hook.
- **Data access:** pages and components never call `supabase` directly; go
  through a hook. Scope every query by `usuario_id` (that is `usuarios.id`, **not**
  `auth.uid()`, which is `usuarios.user_id`). SWR keys come from `userKey()`.
- **Categories:** branch on `tipo_categoria` / the `TIPO` constants, never on the
  user-editable category name.
- **Errors:** never show a raw Postgres error; map it with `mensajeError()` (`lib/errores.js`).
- **Secrets:** only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  may be public. `MASSIVE_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET`
  are server-only (`pages/api/`).
- **Migrations:** new file in `supabase/migrations/` with a `-- down` block. Apply
  to **staging first**, then production; never `supabase db push` while linked to
  prod by accident (check `supabase/.temp/project-ref`). New tables need RLS.
- **Dialogs:** no native `alert`/`confirm`; use `ConfirmProvider` and `ErrorAlert`.

## Workflow

- Branch from `staging`; PR into `staging`; `staging` → `main` is production.
- Before committing, run the `revisar-cambio` skill; before pushing, `pre-push`.
- This repo may sit in an iCloud-synced folder where files get evicted and
  `tsc`/`git`/builds hang at 0% CPU. If that happens, verify in a fresh clone
  outside iCloud.
