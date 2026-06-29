# Publicar la web en internet (GitHub + Vercel) — gratis

> GitHub Pages NO sirve para esta web (solo muestra páginas estáticas y no puede
> correr el motor: chatbot, login, guardar stock, Supabase, Mercado Pago).
> El host correcto y gratuito es **Vercel**, de los creadores de Next.js.

El flujo es: el código vive en **GitHub**, y **Vercel** lo publica online.

---

## Parte A — Subir el código a GitHub

### 1. Crear cuenta y repositorio
1. Entrá a **https://github.com** y registrate (gratis).
2. Arriba a la derecha: **+** → **New repository**.
   - Repository name: `rcm-rafaela`
   - Marcá **Private** (que no sea público, así no se ve tu código).
   - NO marques "Add a README".
   - **Create repository**.

### 2. Subir el proyecto (desde la Terminal, en la carpeta del proyecto)
GitHub te muestra los comandos, pero son estos (reemplazá TU-USUARIO):

```
git init
git add .
git commit -m "Primera versión de la web de RCM"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/rcm-rafaela.git
git push -u origin main
```

> La primera vez te va a pedir loguearte a GitHub. Si te complica, instalá
> **GitHub Desktop** (https://desktop.github.com) que lo hace con botones.

> ⚠️ El archivo `.env.local` con tus claves NO se sube (está protegido por
> `.gitignore`). Las claves se cargan aparte en Vercel (Parte B, paso 3).

---

## Parte B — Publicar con Vercel

### 1. Conectar
1. Entrá a **https://vercel.com** → **Sign up** → **Continue with GitHub**.
2. **Add New… → Project**.
3. Elegí el repositorio `rcm-rafaela` → **Import**.

### 2. Configuración
- Framework Preset: **Next.js** (lo detecta solo).
- No toques nada más por ahora.

### 3. Cargar las claves (Environment Variables)
Antes de darle Deploy, abrí **Environment Variables** y agregá las mismas que
tenés en tu `.env.local`:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | https://tu-proyecto.supabase.co |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | eyJ... |
| `SUPABASE_SERVICE_ROLE_KEY` | eyJ... (secreta) |
| `ANTHROPIC_API_KEY` | sk-ant-... (si activaste el chat con IA) |
| `MP_ACCESS_TOKEN` | APP_USR-... (si activaste pagos) |
| `NEXT_PUBLIC_SITE_URL` | https://rcm-rafaela.vercel.app |

### 4. Deploy
- Apretá **Deploy**. En 1-2 min te da una dirección tipo
  **https://rcm-rafaela.vercel.app** — esa es tu web, online y funcionando.

---

## Actualizar la web más adelante
Cada vez que cambies algo, subís los cambios a GitHub y Vercel re-publica solo:

```
git add .
git commit -m "describí el cambio"
git push
```

En segundos, la web online se actualiza sola. ✨

---

## (Opcional) Dominio propio
Si tenés un dominio (ej. `rcmrafaela.com`), en Vercel: **Settings → Domains →
Add**, y seguís las instrucciones para apuntarlo. Queda profesional.

## Importante sobre Supabase + dominio público
Cuando la web esté online, en Supabase agregá la URL de Vercel en
**Authentication → URL Configuration → Site URL / Redirect URLs**, así el login
del admin funciona desde el dominio público y no solo en tu compu.
