# Finanzas Personales

Aplicación web para llevar las finanzas personales: movimientos, presupuesto por
categoría, metas, ahorros, pagos recurrentes, patrimonio (cuentas, inversiones y
su valor de mercado) y análisis de acciones.

**Stack:** Next.js 14 (Pages Router) · React 18 · Supabase (Postgres, Auth, RLS)
· SWR · Tailwind CSS + shadcn/ui · Recharts · Vercel.

## Funcionalidades

| Pantalla | Qué hace |
|---|---|
| Dashboard | Ingresos, gastos y ahorro del periodo, con filtros por año, mes, categoría y etiqueta |
| Movimientos | Alta, edición y borrado de movimientos, con etiquetas y cuenta asociada |
| Categorías y etiquetas | Tipos de movimiento con su presupuesto mensual, y etiquetas libres |
| Metas | Objetivos de ahorro y su progreso |
| Ahorros | Saldo acumulado y su uso |
| Pagos recurrentes | Movimientos que se generan solos cada mes ([docs](docs/RECURRING_PAYMENTS.md)) |
| Patrimonio | Cuentas, activos y posiciones de inversión valoradas a precio de mercado ([PRD](docs/PRD-Patrimonio.md)) |
| Inversiones | Posiciones abiertas y cerradas, rentabilidad, y actualización de precios |
| Análisis de acciones | Histórico de precios de un símbolo |

Los precios se obtienen en el servidor (`pages/api/`): Massive primero, y
TradingView y Yahoo como respaldo. Un cron de Vercel los sincroniza a las 23:00
UTC de lunes a viernes.

## Requisitos

- **Node 24** (ver `.nvmrc`): `nvm install && nvm use`
- Docker y la [CLI de Supabase](https://supabase.com/docs/guides/cli), para la base de datos local

## Desarrollo local

```bash
npm ci
npm run db:start      # Supabase local (API en :54421, Studio en :54423)
cp .env.development.local.example .env.development.local
                      # y pega el anon key que muestra `npm run db:status`
npm run db:reset      # migraciones + datos de prueba (supabase/seed.sql)
npm run dev           # http://localhost:3000
```

Inicia sesión con el usuario de prueba de `supabase/seed.sql`.
`.env.development.local` solo lo lee `next dev`, así que nunca apunta producción a
la base local.

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | navegador | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | navegador | llave pública (anon) de Supabase |
| `MASSIVE_API_KEY` | solo servidor | precios de mercado |
| `SUPABASE_SERVICE_ROLE_KEY` | solo servidor | escribir la tabla global `precios_mercado` |
| `CRON_SECRET` | solo servidor | autenticar el cron de precios |

En Vercel se configuran por entorno (Preview = staging, Production = main).
Nunca pongas una llave secreta en una variable `NEXT_PUBLIC_*`.

## Scripts

| Comando | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | TypeScript y ESLint |
| `npm test` | pruebas de la lógica de `lib/` (`scripts/test-*.mjs`) |
| `npm run prepush` | verificación completa antes de hacer push ([detalle](.claude/skills/pre-push/SKILL.md)) |
| `npm run db:start` / `db:stop` / `db:reset` / `db:status` / `db:studio` | Supabase local |
| `npm run db:types` / `db:types:check` | regenerar o comprobar `types/supabase.ts` |
| `npm run db:invariants` | comprobar invariantes de datos |
| `npm run db:backup-prod` / `db:restore-prod` / `db:sync-staging` | copias de producción y refresco de staging |

Para que `prepush` corra solo en cada `git push`, actívalo una vez por clon:

```bash
git config core.hooksPath .githooks
```

## Flujo de trabajo

1. Rama desde `staging`, PR hacia `staging`. GitHub Actions corre typecheck, lint,
   pruebas y build en cada PR.
2. Las migraciones van primero a staging y después a producción.
3. `staging` → `main` es el paso a producción.

## Estructura

```
pages/          rutas (y pages/api/: el único código de servidor)
views/          cuerpos de página grandes (dashboard, movimientos)
components/     UI; components/ui es shadcn
hooks/          todo el acceso a Supabase, cacheado con SWR
contexts/       sesión y perfil del usuario
lib/            lógica pura: dinero, fechas, patrimonio, proveedores de precios
types/          tipos generados de Supabase y tipos de dominio
supabase/       migraciones, seed y pruebas SQL
scripts/        pruebas, verificación pre-push y copias de seguridad
docs/           documentación de funcionalidades
```

`CLAUDE.md` resume las convenciones del proyecto para trabajar con Claude Code.
