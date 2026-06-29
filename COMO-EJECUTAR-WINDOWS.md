# Cómo ejecutar la web de RCM en Windows

Guía paso a paso para PC con Windows. La primera vez son 5 pasos;
después de la primera vez, solo necesitás los pasos 4 y 5.

---

## Paso 0 — Copiar el proyecto a la PC
La carpeta `RCM` hoy está en la Mac. Copiala a la PC con Windows
(pendrive, Google Drive, o el servidor de red) y pegala, por ejemplo, en:

```
C:\Users\TU_USUARIO\Desktop\RCM
```

Anotá bien dónde la pegaste, porque la vas a necesitar en el Paso 3.

## Paso 1 — Instalar Node (SOLO la primera vez)
1. Entrá a **https://nodejs.org**
2. Descargá el botón grande que dice **"LTS"** (es la versión recomendada).
3. Abrí el archivo descargado (`.msi`) y dale **Next → Next → Install → Finish**
   (dejá todo como viene por defecto).

## Paso 2 — Abrir la terminal (PowerShell)
- Apretá la tecla **Windows**, escribí **PowerShell** y dale Enter.
- Se abre una ventana azul o negra con texto. Ahí pegás los comandos.

Verificá que Node quedó instalado, pegá esto y Enter:

```
node -v
```

Si muestra algo como `v22.x.x`, ya está. ✅
(Si dice que no reconoce el comando, cerrá PowerShell, volvé a abrirlo y probá de nuevo.)

## Paso 3 — Entrar a la carpeta del proyecto
Escribí `cd ` (con un espacio al final) y la ruta donde pegaste la carpeta.
Ejemplo si la pusiste en el Escritorio:

```
cd C:\Users\TU_USUARIO\Desktop\RCM
```

> Truco: en lugar de escribir la ruta, podés escribir `cd ` y después
> **arrastrar la carpeta RCM** a la ventana de PowerShell: pega la ruta sola.

## Paso 4 — Instalar la web (SOLO la primera vez)
```
npm install
```

Tarda 1-2 minutos. Si salen mensajes amarillos de "warning", es normal, ignoralos.

## Paso 5 — Encender la web
```
npm run dev
```

Cuando veas **"Local: http://localhost:3000"**, abrí el navegador
(Chrome/Edge) y entrá a:

- **http://localhost:3000** → la tienda (sitio público)
- **http://localhost:3000/admin** → el panel de administración

---

## Para apagar la web
En PowerShell, apretá `Ctrl + C`. (Si pregunta algo, apretá `S` y Enter.)

## Para volver a abrirla otro día
Node y npm install ya quedan hechos. Solo necesitás:

```
cd C:\Users\TU_USUARIO\Desktop\RCM
npm run dev
```

---

### Notas
- La web arranca en **modo demo**: celulares de ejemplo, chat funcionando y
  botones de WhatsApp. No necesitás configurar nada para verla.
- Mientras `npm run dev` esté corriendo, dejá PowerShell abierto. Si lo cerrás,
  la web se apaga.
- Si Windows te muestra un aviso de seguridad la primera vez ("Firewall de
  Windows"), dale **Permitir acceso**.
- Si algo falla, copiá el texto rojo y pasámelo.
