# Cómo ejecutar la web de RCM en tu Mac

Guía paso a paso. La primera vez son 4 pasos; después de la primera vez,
solo necesitás los pasos 3 y 5.

---

## Paso 1 — Abrir la Terminal
- Apretá `Cmd (⌘) + barra espaciadora`, escribí **Terminal** y dale Enter.
- Se abre una ventana con texto. Ahí vas a pegar los comandos.

## Paso 2 — Instalar Node (SOLO la primera vez)
Copiá y pegá esto, y dale Enter:

```
brew install node
```

Tarda 1-3 minutos. Cuando termina, verificá que quedó instalado:

```
node -v
```

Si te muestra algo como `v22.x.x`, ya está. ✅

## Paso 3 — Entrar a la carpeta del proyecto
Copiá y pegá esto tal cual, y Enter:

```
cd /Volumes/ServerFile/Webs/Nexa-Growht/RCM
```

## Paso 4 — Instalar la web (SOLO la primera vez)
```
npm install
```

Tarda 1-2 minutos (descarga las piezas que usa la web). Te puede tirar
algún mensaje amarillo de "warning": es normal, ignoralo.

## Paso 5 — Encender la web
```
npm run dev
```

Cuando veas un mensaje como **"Ready in ... Local: http://localhost:3000"**,
abrí el navegador (Chrome/Safari) y entrá a:

- **http://localhost:3000** → la tienda (sitio público)
- **http://localhost:3000/admin** → el panel de administración

---

## Para apagar la web
En la Terminal, apretá `Control (^) + C`.

## Para volver a abrirla otro día
Solo necesitás esto (Node y npm install ya están hechos):

```
cd /Volumes/ServerFile/Webs/Nexa-Growht/RCM
npm run dev
```

---

### Notas
- La web arranca en **modo demo**: vas a ver celulares de ejemplo, el chat
  respondiendo y los botones de WhatsApp funcionando. No necesitás configurar
  nada para verla.
- Mientras `npm run dev` esté corriendo, la Terminal queda "ocupada" mostrando
  mensajes. Eso es normal: dejala abierta. Si la cerrás, la web se apaga.
- Si algo falla, copiá el texto rojo que aparece y pasámelo.
```
