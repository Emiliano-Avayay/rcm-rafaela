# Conectar Supabase (stock real) — paso a paso

Esto convierte la web de "modo demo" a datos reales: stock que editás vos y se
actualiza solo en el sitio. Tardás ~15 minutos. Seguilo en orden.

---

## 1. Crear el proyecto en Supabase
1. Entrá a **https://supabase.com** → **Start your project** → registrate (con Google o email).
2. **New project**. Poné:
   - Name: `rcm`
   - Database Password: una contraseña fuerte → **guardala** (la vas a necesitar).
   - Region: la más cercana (South America / São Paulo).
3. Esperá 1-2 min a que diga "Project is ready".

## 2. Crear las tablas (correr el schema)
1. En el menú izquierdo: **SQL Editor** → **+ New query**.
2. Abrí el archivo `supabase/schema.sql` del proyecto, copiá TODO su contenido y pegalo.
3. Apretá **Run** (abajo a la derecha). Tiene que decir "Success".
   > Esto crea las tablas y **activa el RLS** (la seguridad). Es esperado.

## 3. Cargar productos de ejemplo (opcional pero recomendado)
1. **SQL Editor** → **+ New query**.
2. Copiá y pegá el contenido de `supabase/seed.sql` → **Run**.
   > Te deja 8 productos cargados para empezar a manejar stock ya mismo.

## 4. Copiar las claves al proyecto (.env.local)
1. En Supabase: **Project Settings** (el engranaje, abajo izquierda) → **API**.
2. Vas a ver 3 datos. Copialos.
3. En la carpeta del proyecto, creá un archivo llamado **`.env.local`** (al lado de
   `package.json`) y pegá esto, reemplazando con tus datos:

```
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   (la "anon public")
SUPABASE_SERVICE_ROLE_KEY=eyJ...        (la "service_role" — es SECRETA)
```

> ⚠️ La `service_role` es una llave maestra: nunca la compartas ni la subas a internet.
> El archivo `.env.local` ya está protegido por `.gitignore`.

## 5. ⭐ Crear tu usuario admin (IMPORTANTE — sin esto no podés editar)
Como el RLS está activo, necesitás un usuario habilitado como admin.

**5a. Crear el usuario:**
1. En Supabase: **Authentication** → **Users** → **Add user** → **Create new user**.
2. Poné tu email y una contraseña. **Email Confirm: activado** (o desactivá la
   confirmación por mail en Authentication → Providers → Email).
3. Copiá el **User UID** que aparece (un código largo tipo `a1b2c3...`).

**5b. Habilitarlo como admin (el paso del RLS):**
1. **SQL Editor** → **+ New query**.
2. Pegá esto, reemplazando el UID y tu nombre, y **Run**:

```sql
insert into perfiles_admin (id, nombre, rol, activo)
values ('cd1e6a60-4b85-49d9-937f-eb66e4500609', 'Emiliano', 'owner', true);
```

> Sin este registro, `es_admin()` da falso y el panel no te deja guardar nada.
> Con esto, ya sos dueño y podés editar todo.

## 6. Reiniciar la web
1. En la Terminal, frená la web: `Control + C`.
2. Volvé a encenderla:
```
npm run dev
```
> Al reiniciar, la web detecta `.env.local` y deja el modo demo: ahora usa Supabase.

## 7. Probar que funciona
1. Entrá a **http://localhost:3000/admin** → iniciá sesión con tu email y contraseña.
2. Andá a **Productos y stock** → cambiá el stock de un equipo con los botones +/−.
3. Abrí **http://localhost:3000** en otra pestaña: el stock cambió solo (en vivo).
   Si bajás algo a menos de 3, aparece en rojo "¡Solo X disponibles!".

¡Listo! Ya manejás stock real. 🎉

---

## (Opcional) Fotos de productos
Para subir fotos reales en vez de los placeholders:
1. Supabase → **Storage** → **New bucket** → nombre `productos` → marcá **Public**.
2. Las fotos se guardan ahí y se vinculan en la tabla `producto_imagenes`.
   (El formulario de carga de fotos en el admin se conecta a este bucket.)

## Si algo no anda
- "Entro al admin pero no guarda" → te falta el paso 5b (perfiles_admin).
- "Sigue mostrando los productos demo" → no reiniciaste (`Control + C` y `npm run dev`),
  o el `.env.local` no está en la carpeta correcta / tiene un typo en las claves.
- "El stock no cambia solo en la web" → revisá que en Supabase, **Database →
  Replication / Publications**, la tabla `productos` esté en `supabase_realtime`
  (el schema ya la agrega; si no, agregala ahí).
