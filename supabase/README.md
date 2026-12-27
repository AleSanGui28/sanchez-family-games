# Supabase local

Desde la raíz del repositorio, con Docker Desktop ejecutándose en modo de contenedores Linux:

```sh
npm ci
npm run db:start
```

El arranque inicial aplica la migración de `migrations/` a un PostgreSQL local vacío. Usa cuentas y familias ficticias para probar.

| Servicio | Dirección |
| --- | --- |
| Supabase Studio | http://127.0.0.1:54323 |
| API y Auth | http://127.0.0.1:54321 |
| PostgreSQL | 127.0.0.1:54322 |
| Captura local de correo | http://127.0.0.1:54324 |

Después de arrancar, verifica el esquema y las políticas con esta consulta de solo lectura:

```sh
npx supabase db query --read-only "select schemaname, tablename, rowsecurity from pg_tables where (schemaname, tablename) in (('public','families'),('public','family_members'),('public','family_items'),('game_private','family_invites')) order by tablename"
```

La consulta debe devolver cuatro tablas con `rowsecurity` habilitado. Usa `npm run db:stop` para detener la instancia. `npm run db:status` muestra las direcciones y claves generadas localmente. Mantén las claves administrativas fuera del repositorio y del navegador.

El HTML actual conserva su configuración de Supabase publicada incluso cuando se abre desde localhost. Para probar de extremo a extremo con esta instancia falta conectar la configuración local del frontend.
