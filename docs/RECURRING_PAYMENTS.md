# Pagos recurrentes

Reglas que generan un movimiento cada mes, el mismo día, en la categoría
(`tipo_movimiento`) elegida. Se gestionan en **/pagos-recurrentes**.

## Base de datos

- Tabla **`pagos_recurrentes`**: `nombre`, `importe`, `id_tipo_movimiento`,
  `dia_mes` (1–31), `activo`, `generar_desde` (primer día en que puede generar,
  en hora de Bogotá) y `generar_hasta` (último día, opcional: sirve para cuotas
  que terminan).
- Columna **`movimientos.recurring_id`**: enlaza cada movimiento generado con su
  regla.
- Función **`generar_recurrentes_del_mes(p_hoy)`**: genera los movimientos que
  falten del mes. Es idempotente: no duplica aunque se llame varias veces.

Todo vive en `supabase/migrations/` (`npm run db:reset` lo crea en local). El SQL
original que se corrió a mano en producción se conserva en
`supabase/legacy_manual_migrations/001_pagos_recurrentes.sql` solo como
referencia.

## Cómo funciona en la app

`components/RecurringProcessor.js`, montado en `pages/_app.js`, llama una vez por
carga a la función a través de `useRecurring()`, pasando la fecha **local** del
navegador (no la del servidor, que está en UTC).

Para cada regla activa, la función genera el movimiento del mes si ya llegó el
`dia_mes` (o el último día del mes cuando el mes es más corto), si ya se alcanzó
`generar_desde`, si no se pasó `generar_hasta` y si aún no existe uno con ese
`recurring_id` en el mes.
