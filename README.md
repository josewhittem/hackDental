# 🦷 HackDental - Landing Page

Landing page de alta conversión para clínicas dentales que buscan potenciar su marketing digital.

## 🎯 Características

- ✨ Diseño moderno y profesional con efectos visuales impactantes
- 📱 Completamente responsive (mobile, tablet, desktop)
- ⚡ Optimizado para conversión con CTA destacado
- 🎨 Animaciones suaves y efectos hover profesionales
- 🚀 Construido con Astro; backend propio en funciones de Vercel (ver `docs/backend.md`)

## 🛠️ Tecnologías

- **[Astro](https://astro.build/)** - Páginas estáticas + funciones de Vercel para `/ab` y `/api/*`
- **Upstash Redis** - Leads, visitas y pruebas A/B
- **Google Fonts** - Poppins en la versión anterior; Mona Sans, servida desde el propio sitio, en las páginas publicadas

## 📁 Estructura del Proyecto

```
/
├── src/
│   ├── layouts/SiteLayout.astro   # Layout de la home y las landings (SEO, cookies, A/B)
│   ├── layouts/AbLayout.astro     # Layout del panel privado /ab
│   ├── views/                     # Secciones HTML de cada página (una sola estructura adaptable)
│   ├── scripts/                   # Lógica del navegador (formularios, test, medición)
│   ├── lib/ab/                    # Pruebas A/B (Redis, catálogo)
│   ├── lib/backend/               # Leads, puntuación, Meta CAPI, avisos
│   └── pages/api/                 # Funciones de Vercel
├── docs/backend.md                # Variables de Vercel y cómo funciona el backend
├── docs/pruebas-ab.md             # Dashboard de pruebas A/B
└── vercel.json                    # Cron diario, redirecciones 301 y cabeceras
```

## 🟠 Páginas publicadas y camino del usuario

La persona llega por un anuncio a una de las dos landings de regalo y pasa después por la home para saber quién es HackDental. Las tres usan el mismo estilo, en `src/alternativa/`: una foto o un aparato quieto, una cinta que pasa y cambia al llegar, y trazos a rotulador para subrayar y rodear. Sin piezas 3D.

- `/` (`Inicio.astro`, `inicio.css`, `inicio.js`): qué es HackDental, qué hace, quién es Jose y cómo se empieza. El gráfico del hero es `CintaCitas.astro`: una dentista apoyada en un mostrador por el que pasa una cinta de anuncios que salen convertidos en citas. La foto (`dentista-apoyada.webp`) es de Pexels, n.º 12917343, con licencia para uso comercial; está recortada para esa pieza. Ofrece el regalo que la persona aún no tiene.
  - `Anuncios.astro` y `anuncios.js`: la sección de los anuncios. Una mano con un móvil, las frases de siempre pasando por detrás y tres ejemplos que cambian solos o al elegir tratamiento (los textos, en `tratamientos.js`). Fotos de Pexels con licencia para uso comercial: la mano, n.º 9558700; los pacientes, 4584492, 8638229 y 29021025.
  - `Cierre.astro`: una pregunta, una frase y un botón. El titular cambia con el tratamiento elegido y con el regalo que la persona ya tiene; las plazas salen de `src/data/site.ts`, también con el cupo completo. Foto de Pexels n.º 5622280, recortada.
- `/ebook` (`PaginaEbook.astro`, `ebook.css`, `ebook.js`): landing del ebook. Los siete secretos y el número de páginas están en `secretos.js`. Envía a `/api/lead` con origen `ebook-landing`.
- `/ebook/gracias` (`GraciasEbook.astro`): descarga y siguiente paso. No se indexa; quien llega sin haber pedido el ebook va a `/ebook`.
- `/rediseno-solicitud` (`Solicitud.astro` con `viva` y `publica`): landing del rediseño gratis. Las webs pasan por un portátil en `CintaWebs.astro`.
- `src/scripts/regalo.js`: recuerda en el navegador (`hd_regalo`) qué regalo tiene cada visitante. En la home, lo que lleva `data-si="nada ebook web dos no leido"` solo sale en esas situaciones.
- El PDF es `public/descargables/Ebook.pdf` (20 páginas). Si cambia, actualiza `secretos.js` y las páginas de `src/assets/ebook/`.
- Las versiones anteriores siguen en `/anterior` y `/anterior/rediseno-solicitud`, sin indexar, para compararlas en `/comparar`.

## 🟣 Versión anterior (diseño morado)

Son `/anterior` y `/anterior/rediseno-solicitud`. Las dos tienen UNA sola estructura adaptable (cambio de móvil a escritorio en 960 px), sin frameworks CSS.

- `src/data/site.ts`: plazas del grupo, plazas ocupadas, fecha de cierre y teléfono. Es lo único que hay que tocar para cambiar el cupo.
- `src/views/home/`: una sección por archivo (`01-cabecera.html` … `13-popup.html`); `index.js` fija el orden. Los estilos de cada sección están en `secciones.css` (lo común en la clase, lo que cambia por tamaño en `@media`); las piezas compartidas (`hm-*`, botones, animaciones) en `home.css`. Lo que solo existe en un tamaño lleva `.solo-d` (escritorio) o `.solo-m` (móvil).
- `src/scripts/home-logica.js`: textos y estados que cambian (cuenta atrás, test de perfil). Se usa al construir la página y en el navegador.
- `src/lib/vistas/render.js` y `src/scripts/vistas.js`: pintan esos valores en el HTML y los mantienen al día.
- `/anterior/rediseno-solicitud`: formulario en dos pasos que filtra (España, clínica independiente, más de 10.000 € al mes, decide quien escribe). Página en `src/pages/anterior/rediseno-solicitud.astro`; estilos en `src/views/solicitud/` (`base.css` piezas comunes, `solicitud.css` la página, `pie.html` el pie); reglas del filtro en `src/scripts/solicitud-logica.js`. Envía a `/api/lead` con origen `rediseno-solicitud` y las respuestas en `filtro`.
- Las antiguas `/rediseno-web` y `/rediseno-formulario` ya no existen: redirigen (301) a `/rediseno-solicitud` desde `vercel.json`.
- Los formularios (ebook y la landing) envían a `/api/lead`, una función de Vercel del propio repo: guarda el lead en Upstash Redis, lo puntúa (A/B/C), avisa a Jose y manda los eventos a Meta. Todo está explicado en `docs/backend.md`. No hay n8n.
- Botones principales marcados con `data-cta="sección-destino"` y secciones con `id`, para medición y pruebas A/B.

## 🆚 Alternativa de las dos landings

Segunda versión completa de la home y de la landing, con y sin curvas entre secciones, para comparar. No se indexa ni está en el sitemap.

- `/comparar`: dos versiones a elegir (nueva, anterior, alternativa, con curvas) lado a lado, en escritorio y en móvil.
- `/alternativa` y `/alternativa/rediseno-solicitud`: las dos páginas (`src/alternativa/Home.astro` y `Solicitud.astro`). Envían los formularios a la misma `/api/lead` y se miden en `/ab` como páginas propias.
- `/alternativa/curva` y `/alternativa/curva/rediseno-solicitud`: las mismas páginas con la opción `curva`. Las curvas son `Curva.astro` y `curva.css`; crecen con el scroll y se quedan quietas si el navegador no lo admite o si se pide menos movimiento.
- `viva.css`: colores y movimiento de las páginas publicadas. Una pieza quieta y otra que pasa: `CintaCitas.astro`, `Anuncios.astro`, `CintaWebs.astro` y `CintaPaginas.astro`. Trazos a rotulador: `Raya.astro` (subraya y tacha), `Rodeo.astro` (círculo) y `Lazo.astro` con `lazo.js` (botón de los cierres). La letra `--mano` es solo para lo «escrito». `/alternativa/viva` ya no existe: redirige a la home.
- `src/alternativa/base.css`: letra (Mona Sans, servida desde el propio sitio), paleta, espacios, sombras y botones. Las medidas y los colores se cambian ahí, en las variables del principio.
- `src/alternativa/tratamientos.js`: textos, colores y agenda de implantes, ortodoncia y carillas. El tratamiento elegido en el hero cambia la página y el mensaje de WhatsApp.
- `src/alternativa/diagnostico.js`: preguntas y resultados del test. `cupo.js`: plazas y cuenta atrás (los datos siguen en `src/data/site.ts`).
- `src/assets/alternativa/`: fotos y las tres webs de ejemplo (clínicas ficticias).

## 🚀 Instalación

### Prerequisitos

- Node.js 18+ 
- npm o pnpm

### Pasos

1. **Clona el repositorio**
```bash
git clone [tu-repositorio]
cd hackdental
```

2. **Instala las dependencias**
```bash
npm install
```

3. **Inicia el servidor de desarrollo**
```bash
npm run dev
```

4. **Abre tu navegador**
```
http://localhost:4321
```

## 📦 Comandos Disponibles

| Comando                | Acción                                      |
| :--------------------- | :------------------------------------------ |
| `npm install`          | Instala las dependencias                    |
| `npm run dev`          | Inicia servidor local en `localhost:4321`   |
| `npm run build`        | Construye el sitio para producción en `./dist/` |
| `npm run preview`      | Vista previa del build antes de desplegar   |

## 📱 Responsive Breakpoints

La página está optimizada para estos breakpoints:

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px  
- **Desktop**: > 1024px

## ⚡ Optimizaciones Implementadas

- ✅ Lazy loading de imágenes
- ✅ Fuentes optimizadas con preconnect
- ✅ Animaciones con CSS transitions (sin JavaScript pesado)
- ✅ Gradientes y efectos con CSS puro
- ✅ Smooth scroll nativo

## 🎯 Características del CTA

El botón de Call-To-Action incluye:

- Gradiente dinámico (verde a verde claro)
- Efecto de brillo animado al hover
- Elevación con sombra dinámica
- Feedback visual al hacer click
- Totalmente accesible (keyboard navigation)

## 🌟 Próximas Mejoras

- [ ] Testimonios de clientes
- [ ] Sección de casos de éxito
- [ ] Blog integrado

## 📄 Licencia

**CC BY-NC 4.0**

## 👨‍💻 Autor

**Jose Whittembury**  
Marketing Digital para Clínicas Dentales

---

## 🤝 Contribuir

¿Encontraste un bug o tienes una sugerencia? 

1. Fork el proyecto
2. Crea tu rama de feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---
