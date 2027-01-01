# Backend del sitio (sin n8n)

Todo lo que pasa después de que alguien rellena un formulario vive en este repositorio, como funciones de Vercel
(`src/pages/api/*`) sobre la misma base de datos Upstash Redis del dashboard de pruebas A/B. No hay n8n ni ningún
otro servicio intermedio.

## Qué hace

| Pieza | Archivo | Qué hace |
| --- | --- | --- |
| Formularios | `src/scripts/lead.js` → `POST /api/lead` | Recibe el ebook (email + web de la clínica), y la solicitud del rediseño (`/rediseno-solicitud`, con las respuestas del filtro). Antispam (campo trampa `hp`, envío en menos de 2 s, 6 envíos por IP cada 10 min). Normaliza email, teléfono (+34 por defecto) y web. Si la persona ya existía, une los datos. `mailOk` guarda cuándo aceptó recibir correos comerciales: sin esa fecha solo se le puede mandar lo que pidió. |
| Puntuación | `src/lib/backend/score.ts` | Encaje (hasta 60: facturación del test, web propia, correo de empresa, móvil español, visita desde España) + intención (hasta 40: canal, test hecho, clics en WhatsApp, visitas, ebook abierto). **A ≥ 70, B 40–69, C < 40.** |
| Medición propia | `src/scripts/hd-core.js`, `hd-track.js` → `POST /api/evento` | Guarda por visitante (id anónimo `hd_vid`) el origen (UTM, fbclid, gclid, 30 días), las respuestas del test de perfil y los clics en WhatsApp. |
| Código de WhatsApp | `hd-track.js` | Cada clic a wa.me añade «(ref ABCD)» al mensaje. Con ese código, el panel une la conversación de WhatsApp con la visita (origen, test, puntuación). |
| Cookies y píxel | `src/components/site/Consent.astro` | Aviso con «Aceptar» y «Rechazar» iguales (AEPD). El píxel de Meta solo se carga con «Aceptar» (cookie `hd_consent=all`). |
| Meta Conversions API | `src/lib/backend/meta.ts`, `process.ts` | Con consentimiento: `Lead` (navegador + servidor con el mismo `event_id`), `Contact` al pulsar WhatsApp, `LeadCalificado` para notas A o al marcar «cualificado», `Schedule` al pasar a «reunión», `Purchase` con valor al pasar a «cliente». Email y teléfono van cifrados (SHA-256). |
| Avisos | `src/lib/backend/notify.ts` | Telegram y/o correo (Resend) a Jose con cada lead A o B (los C solo si son nuevos). Si falla, se reintenta en el cron. |
| Ebook | `GET /api/ebook?l=…&s=…` | Enlace firmado que marca «ebook abierto» y redirige al PDF. Se envía por correo y se muestra en la propia pop-up o en la página de gracias. `mailed` en la respuesta dice si el correo salió de verdad. |
| Panel «Leads» | `/ab/leads`, `/ab/leads/[id]` | Lista con filtros, ficha con estados (nuevo → contactado → reunión → cliente / descartado), valor, notas, alta manual de leads de WhatsApp con su código, exportar CSV, subir audiencias ahora. |
| Cron diario | `GET /api/cron/diario` (04:00 UTC, `vercel.json`) | Reintenta avisos/eventos fallidos y sube a Meta tres audiencias: semilla (clientes + leads A), todos los leads (excluir), leads C (excluir). |
| SEO | `SiteLayout.astro`, `astro.config.mjs`, `public/robots.txt`, `vercel.json` | Canónica, Open Graph, JSON-LD, `sitemap-index.xml`, robots (permite buscadores de IA), 301 de las páginas antiguas (`/auditoria`, `/contacto`, `/ebook`, `/gracias-*`), cabeceras de seguridad. |

Datos en Redis: `lead:{id}` (hash), `leads:all` (zset por fecha), `lead:em:{email}` / `lead:ph:{tel}` (índices),
`vis:{vid}` (visitante), `wa:{código}` → visitante, `tasks` (cola de reintentos), `cron:last`, `meta:aud`.

## Variables en Vercel

Settings → Environment Variables del proyecto. Marca Production y Preview. Sin una variable, su pieza se desactiva
pero el resto sigue funcionando (el formulario siempre responde «ok» y guarda el lead si hay Redis).

| Variable | Para qué | Dónde se consigue |
| --- | --- | --- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Base de datos (leads, visitas, pruebas A/B) | Las pone Vercel al conectar Upstash Redis desde Storage. Ya hecho. |
| `AB_PASSWORD` | Contraseña del panel `/ab` | La eliges tú. Ya hecho. |
| `SITE_URL` | Dirección pública (`https://hackdental.com`) | Para la canónica, el sitemap y los enlaces del correo. |
| `LEAD_SECRET` | Firma de los enlaces del ebook | Cualquier texto largo al azar (`openssl rand -hex 24`). Si falta usa `AB_PASSWORD`. |
| `CRON_SECRET` | Protege `/api/cron/diario` | Texto al azar. Vercel lo manda solo en la cabecera `Authorization` del cron. |
| `META_PIXEL_ID` | Píxel (por defecto 1940026369882958) | Events Manager → Data sources. |
| `META_CAPI_TOKEN` | Conversions API | Events Manager → tu píxel → Settings → Conversions API → Generate access token. |
| `META_TEST_EVENT_CODE` | Solo mientras pruebas (TEST12345) | Events Manager → Test events. Quítalo en producción. |
| `META_AD_ACCOUNT_ID` | Crear las audiencias solas (`act_…` o solo el número) | Ads Manager → cuenta publicitaria. El token debe tener permiso `ads_management`. |
| `META_AUDIENCE_SEED`, `META_AUDIENCE_LEADS`, `META_AUDIENCE_SMALL` | Alternativa: ids de audiencias ya creadas | Audiences → cada audiencia. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Aviso instantáneo de cada lead | Crea un bot con @BotFather, escríbele un mensaje y lee tu chat id en `https://api.telegram.org/bot<TOKEN>/getUpdates`. |
| `RESEND_API_KEY`, `MAIL_FROM` | Correo del ebook y avisos por email | resend.com → API Keys; verifica el dominio (mejor un subdominio, p. ej. `hola@mail.hackdental.com`) con SPF, DKIM y DMARC. |
| `NOTIFY_EMAIL` | Dónde recibir los avisos por correo | Tu correo. |
| `REPLY_TO` | Respuestas de los correos del ebook | Tu correo. |

Comprobación: entra en `/ab/leads`; la caja «Puesta en marcha» marca qué variables faltan.

## Probar en local

```bash
npm install
npx astro build        # también comprueba los tipos de las funciones
npx astro dev          # http://localhost:4321 ; sin Redis no guarda, pero todo responde
```

Para probar Redis en local, apunta `KV_REST_API_URL` a un servidor de pruebas o a la propia base de Upstash
(pestaña REST). Las redirecciones y el cron de `vercel.json` solo actúan en Vercel.

## Cómo seguir

- Alta manual de un lead de WhatsApp: en `/ab/leads`, pega el código «ref ABCD» del mensaje y el teléfono.
- Cambiar los puntos de la puntuación: `src/lib/backend/score.ts` (comentado línea a línea).
- Añadir un formulario nuevo: usa `enviarLead(datos, 'nombre-del-formulario')` de `src/scripts/lead.js` y añade el nombre a la lista `FROMS` de `src/pages/api/lead.ts`.
