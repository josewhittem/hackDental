# Pruebas A/B y métricas de las landings

Dashboard privado en **/ab** (por ejemplo `https://tudominio.com/ab`). Mide la home, `/rediseno-web` y `/rediseno-formulario`.

## Puesta en marcha (una sola vez, en Vercel)

1. **Base de datos:** proyecto `hack-dental` → *Storage* → *Create Database* → **Upstash (Redis)**, plan gratis → conéctala al proyecto (Production y Preview). Vercel añade solas `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
2. **Contraseña:** *Settings → Environment Variables* → añade `AB_PASSWORD` con la contraseña del dashboard (opcional: `AB_SECRET`, cualquier texto largo, para firmar la sesión).
3. Vuelve a desplegar.

Sin estas variables la web funciona igual; simplemente no se guarda nada y el dashboard avisa de lo que falta.

## Qué mide (sin tocar el diseño)

- **Visitas y visitantes** por página y día.
- **Secciones:** qué porcentaje de visitas llega a ver cada sección (35 % de la sección o media pantalla).
- **Botones:** cuántas veces se ve cada botón, cuántos clics recibe, cuántas conversiones hace directamente y cuántas **empezó** (el botón que la persona pulsó antes de escribir por WhatsApp o enviar el formulario).
- **Conversiones:** clic en un enlace de WhatsApp y formularios enviados (pop-up del ebook y formulario del rediseño).

No se cuentan robots, las visitas de vista previa (`?ab=…`) ni el navegador donde está marcado «No contar mis visitas» (se marca solo al abrir el dashboard).

## Pruebas

Tipos: texto de un botón o titular, estilo de un botón (oscuro, blanco con borde morado, más alto), orden de las secciones y quitar una sección. La versión A es siempre la original; las visitas se reparten a partes iguales y cada visitante ve siempre la misma versión.

Estados: borrador → en marcha → pausada → terminada (quedándose con la original o dejando la ganadora para todos). Los cambios tardan hasta 30 s en verse (caché).

Para dar una versión por ganadora: cada versión necesita al menos 100 visitantes y unas 10 conversiones, y una probabilidad de ser mejor del 95 % o más.

## Para programadores

- Catálogo de páginas, secciones y elementos que se pueden probar: `src/lib/ab/catalog.ts`. Los botones se identifican por su `data-cta`; si añades uno o una sección, añádelo aquí.
- Cada página tiene vista de escritorio y de móvil (solo una en el DOM). Las versiones se vuelven a aplicar con el evento `hd:view`, y los textos con `data-t` pierden esa marca al cambiarlos para que el cupo no los pise.
- Aplicación de versiones antes de pintar: `src/components/site/ab/AbApply.astro` + `/api/ab/config.js` en el `<head>`.
- Medición: `src/scripts/ab-track.js` → `/api/ab/collect`. Los formularios lanzan el evento `hd:lead`.
- Datos en Redis: `src/lib/ab/store.ts`. Dashboard: `src/pages/ab/`.
