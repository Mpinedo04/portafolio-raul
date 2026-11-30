# Guía de `/admin` y revisión de campos de Sanity

**Proyecto:** `Mpinedo04/portafolio-raul`  
**Fecha de revisión:** 30 de noviembre de 2026  
**Alcance:** estructura actual del panel (7 secciones), esquemas registrados, plantillas, vistas previas y uso de sus campos en la web.

Esta guía describe cómo está construido el panel de Sanity tras la reorganización del 17 de noviembre (`9877eb5`) y las correcciones del 30 de noviembre, y compara los campos que aparecen en `/admin` con las consultas y componentes del frontend. “Sin uso actual” significa que el código revisado no lee ni muestra el campo; no significa que el documento de Sanity esté vacío.

## 1. Cómo se monta `/admin`

El panel de Sanity está integrado dentro de Next.js. No es una página independiente:

```mermaid
flowchart TD
    A["Visita /admin"] --> B["Ruta admin de Next.js"]
    B --> C["NextStudio"]
    C --> D["sanity.config.js"]
    D --> E["structureTool: menú en 7 secciones"]
    D --> F["presentationTool: vista previa"]
    D --> G["schemaTypes/index.js"]
    E --> H["lib/structure.js"]
    F --> I["presentation/resolve.js"]
    G --> J["Esquemas, pestañas y campos"]
```

### Piezas principales

- [`src/app/(admin)/admin/[[...index]]/page.jsx`](../src/app/%28admin%29/admin/%5B%5B...index%5D%5D/page.jsx) renderiza `NextStudio` ocupando `100vh` (sin márgenes sobrantes).
- [`sanity.config.js`](../sanity.config.js) define el proyecto y dataset, la ruta base `/admin`, los plugins (`structureTool` y `presentationTool`), el bloqueo de creación para singletons y tres plantillas con valores iniciales para proyectos (`project-propio`, `project-externo`, `project-featured`).
- [`src/sanity/lib/structure.js`](../src/sanity/lib/structure.js) construye el menú lateral jerárquico en 7 secciones usando `S.documentTypeList(...)` con ordenación por defecto (`orderRank asc`), menús de vista/ordenación y `canHandleIntent` explícito para que la búsqueda global y Presentation naveguen correctamente a las listas anidadas.
- [`src/sanity/schemaTypes/index.js`](../src/sanity/schemaTypes/index.js) reúne los ocho esquemas registrados.
- [`src/sanity/presentation/resolve.js`](../src/sanity/presentation/resolve.js) conecta cada tipo de documento con sus rutas públicas reales para Presentation (los proyectos resuelven a `/portfolio/propios`, `/portfolio/externos` y `/` si están destacados).
- [`src/sanity/lib/client.js`](../src/sanity/lib/client.js) y [`src/sanity/lib/fetch.js`](../src/sanity/lib/fetch.js) gestionan las lecturas públicas (con `useCdn: false` para evitar doble caché con ISR/webhook) y las lecturas de borradores en Draft Mode.

### Menú que se ve en el panel (7 secciones)

| Entrada del menú | Tipo de contenido | Cómo lo abre el panel |
|---|---|---|
| `1. INICIO` | `home` | Documento singleton con ID fijo `home`. |
| `2. PROYECTOS → Todos los proyectos` | `project` | `documentTypeList` completa, ordenada por `orderRank asc` (recibe los intents de búsqueda/edición). |
| `2. PROYECTOS → Proyectos propios` | `project` | Lista filtrada por `category == "propio"`. El botón `+` pre-rellena `category: "propio"`. |
| `2. PROYECTOS → Trabajos externos` | `project` | Lista filtrada por `category == "externo"`. El botón `+` pre-rellena `category: "externo"`. |
| `2. PROYECTOS → Destacados en Inicio` | `project` | Lista filtrada por `featured == true`. El botón `+` pre-rellena `featured: true`. |
| `3. SOBRE MÍ` | `about` | Documento singleton con ID fijo `about`. |
| `4. EQUIPO → Inventario completo` | `equipment` | `documentTypeList` de documentos ordenada por `orderRank asc`. |
| `4. EQUIPO → Estación de edición` | `workstation` | Documento singleton con ID fijo `workstation` (cabecera de `/equipo` + componentes del PC). |
| `5. ESTUDIOS Y CONOCIMIENTOS` | `studies` | Documento singleton con ID fijo `studies` (pestañas Cabecera, Formación, Cursos y Software). |
| `6. CONTACTO` | `contact` | Documento singleton con ID fijo `contact`. |
| `7. CONFIGURACIÓN GLOBAL` | `settings` | Documento singleton con ID fijo `settings` (pestañas Configuración Global y Banners de Proyectos). |

Por tanto, hay **seis documentos singleton** (`home`, `about`, `contact`, `studies`, `workstation` y `settings`) y **dos tipos de colección** (`project` y `equipment`).

En [`sanity.config.js`](../sanity.config.js), `schema.templates` impide crear documentos nuevos para los tipos singleton y añade las plantillas preconfiguradas de `project`, mientras `document.actions` limita las acciones de los singletons para evitar duplicaciones o borrados accidentales.

## 2. Cómo llega el contenido a la web

```mermaid
flowchart LR
    A["Campos editados en /admin"] --> B["Documento publicado o borrador en Sanity"]
    B --> C["sanityFetch en lib/fetch.js"]
    C --> D["Consultas GROQ con tags e ISR 5 min"]
    D --> E["Componentes de la web"]
```

- **Lecturas públicas:** [`src/sanity/lib/client.js`](../src/sanity/lib/client.js) usa `perspective: 'published'`, `apiVersion: '2024-06-01'` y `useCdn: false`. El cacheo lo gestiona Next.js (`revalidate = 300` en `(website)/layout.js`) junto con el webhook [`/api/revalidate`](../src/app/api/revalidate/route.js), que invalida la etiqueta del `_type` modificado (`revalidateTag`) y el layout completo (`revalidatePath('/', 'layout')`). Usar `useCdn: false` evita que Next.js vuelva a leer contenido antiguo del CDN de Sanity justo tras recibir el webhook.
- **Tolerancia a fallos:** [`sanityFetch`](../src/sanity/lib/fetch.js) envuelve todas las consultas en `try/catch` y devuelve el `fallback` de la página si Sanity falla puntualmente, evitando errores HTTP 500.
- **Draft Mode y Visual Editing:** [`/api/draft`](../src/app/api/draft/route.js) usa `defineEnableDraftMode` de `next-sanity/draft-mode` cuando `SANITY_API_READ_TOKEN` está configurado (o un secreto manual validado en tiempo constante), bloquea redirecciones externas (open redirect) y existe [`/api/disable-draft`](../src/app/api/disable-draft/route.js) para salir del modo borrador. Con `SANITY_API_READ_TOKEN` definido, `sanityFetch` cambia automáticamente a `perspective: 'previewDrafts'` y `cache: 'no-store'`.

## 3. Campos de cada sección

### Inicio — tipo `home`

Esquema: [`src/sanity/schemaTypes/home.js`](../src/sanity/schemaTypes/home.js). Página consumidora: `src/app/(website)/page.js`.

| Campo de Sanity | Uso actual |
|---|---|
| `nameLine1`, `name` | Dos líneas principales del Hero. |
| `subHeadline`, `headline` | Antetítulo y texto descriptivo del Hero. |
| `heroImage` | Fondo del Hero; también sirve como imagen social por defecto para Open Graph/Twitter. |
| `heroButtons.primaryText`, `primaryUrl`, `secondaryText`, `secondaryUrl` | Textos y destinos de los dos botones de portada (`primaryUrl` usa `/portfolio` por defecto). |
| `seo.metaTitle`, `seo.metaDescription` | **Sin uso actual** en la generación de metadatos. |
| `locale` | **Sin uso actual**; está oculto en el editor. |

### Proyectos — tipo `project`

Esquema: [`src/sanity/schemaTypes/project.js`](../src/sanity/schemaTypes/project.js) (organizado en pestañas: `📌 General`, `🖼️ Medios`, `📝 Detalles`, `🔍 SEO`). Consumidores: portada y páginas de Proyectos Propios/Externos.

| Campo | Pestaña | Uso actual |
|---|---|---|
| `orderRank` | General | Ordena los proyectos en las listas (`orderRank asc`). |
| `title`, `subtitle`, `category`, `customLabel`, `featured` | General | Textos, segmentación (propio/externo), badge y destacados en Inicio. |
| `mainImage` | Medios | Portada/miniatura del proyecto. |
| `videoUrl` | Medios | Reproductor *click-to-play* de YouTube (incluidos Shorts y Live), Vimeo (incluidos vídeos privados con hash `h`) o enlace externo. |
| `behindTheScenes` | Medios | Galería BTS del proyecto (imágenes y vídeos; `youtubeVideo.url` es obligatorio). |
| `description`, `role`, `year` | Detalles | Descripción, rol técnico y año mostrados en las tarjetas. |
| `slug` | General | **Sin uso actual**: no hay ruta individual `/portfolio/[slug]`. |
| `audioUrl` | Medios | **Sin uso actual**: no hay reproductor ni enlace que lo consulte. |
| `tags` | Detalles | **Sin uso actual**: no se muestran ni se usan para filtrar. |
| `seo.metaTitle`, `seo.metaDescription` | SEO | **Sin uso actual**: reservado para futuras páginas individuales de proyecto. |

### Sobre mí — tipo `about`

Esquema: [`src/sanity/schemaTypes/about.js`](../src/sanity/schemaTypes/about.js). Página: `/sobre-mi`.

| Campo | Uso actual |
|---|---|
| `title`, `subtitle`, `bannerImage` | Cabecera de la página. |
| `storyTitle`, `bio`, `profileImage`, `cvFile` | Historia, biografía, retrato y descarga directa del CV (`cvFile.asset->url` con `?dl=`). |
| `stages[].stageTitle`, `stageText`, `stageImage` | Etapas de la trayectoria. |
| `galleryTitle`, `galleryEffect`, `actionPhotos` | Título, transición y fotos de la galería “En acción” (la sección solo se muestra si hay fotos válidas). |
| `seo.metaTitle`, `seo.metaDescription` | **Sin uso actual** en metadatos. |

### Contacto — tipo `contact`

Esquema: [`src/sanity/schemaTypes/contact.js`](../src/sanity/schemaTypes/contact.js). Página: `/contacto`.

| Campo | Uso actual |
|---|---|
| `title`, `subtitle`, `bannerImage` | Cabecera de Contacto. |
| `contactLocation` | Texto de disponibilidad/ubicación mostrado en esa página. |
| `formspreeId` | Identifica el formulario de Formspree. Si está vacío, el código usa `NEXT_PUBLIC_FORMSPREE_ID`. |
| `seo.metaTitle`, `seo.metaDescription` | **Sin uso actual** en metadatos. |

El email visible se toma de `settings.contactEmail` y se renderiza como enlace `mailto:` clicable.

### Estudios y conocimientos — tipo `studies`

Esquema: [`src/sanity/schemaTypes/studies.js`](../src/sanity/schemaTypes/studies.js) (pestañas: `🖼️ Cabecera`, `🎓 Formación`, `📜 Cursos`, `💻 Software`). Página: `/estudios`.

- `title`, `subtitle`, `bannerImage`: banner de la página.
- `education[]`: `institution`, `degree`, `year`, `grade` y `logo`.
- `courses[]`: `courseName`, `institution`, `year`, `description` y `certificateFile` (enlazado vía `certificateFile.asset->url`).
- `software[]`: `softwareName`, `category`, `level` (validado como entero 1–5), `icon` y `briefDescription`.

No hay campos de este esquema sin uso actual.

### Equipo — tipos `equipment` y `workstation`

Esquemas: [`equipment.js`](../src/sanity/schemaTypes/equipment.js) y [`workstation.js`](../src/sanity/schemaTypes/workstation.js) (pestañas: `🖼️ Cabecera`, `🖥️ Componentes`). Página: `/equipo`.

- Cada documento `equipment` utiliza `orderRank`, `name`, `category`, `model`, `specs` e `image`.
- El singleton `workstation` utiliza `title`, `subtitle`, `bannerImage` y `components[]` (`componentName`, `value`, `specs`).

No hay campos de estos esquemas sin uso actual.

### Configuración global — tipo `settings`

Esquema: [`src/sanity/schemaTypes/settings.js`](../src/sanity/schemaTypes/settings.js). Se divide en dos pestañas:

1. **`⚙️ CONFIGURACIÓN GLOBAL`** (con cuatro fieldsets en este orden):
   - *Identidad y navegación*: `brandName`, `socialLinks[]` (`platform` y `url` obligatorios, acepta `http`, `https` y `mailto`).
   - *Pie de página y contacto*: `contactEmail`, `contactPhone` (**sin uso actual**), `contactLocation` (**sin uso actual en `settings`**), `footerDescription`.
   - *Tipografía y fondo*: `logoFont`, `headingFont`, `subtitleFont`, `bodyFont`, `backgroundGradient` (8 opciones únicas).
   - *SEO global*: `seo.metaTitle`, `seo.metaDescription` (**sin uso actual**, situado al final del formulario).
2. **`🎬 BANNERS DE PROYECTOS`**:
   - `portfolioTitle`, `portfolioSubtitle`, `portfolioBanner` (`/portfolio`).
   - `propiosTitle`, `propiosSubtitle`, `propiosBanner` (`/portfolio/propios`).
   - `externosTitle`, `externosSubtitle`, `externosBanner` (`/portfolio/externos`).

El campo oculto `locale` permanece sin uso actual.

## 4. Candidatos a retirar del editor

Esta lista identifica campos sin consumidor en el código actual. Antes de quitarlos conviene decidir si se planea darles uso futuro:

| Prioridad | Campo(s) | Por qué se pueden considerar redundantes |
|---|---|---|
| Alta | `project.audioUrl`, `project.tags` | No hay reproductor de audio, etiquetas visibles ni filtros de etiquetas. |
| Alta | `settings.contactPhone`, `settings.contactLocation` | No se leen; la ubicación ya se gestiona en el documento Contacto. |
| Alta | `seo` en `home`, `about`, `contact`, `settings` y `project` | No alimenta la generación actual de metadatos (`buildMetadata()` usa textos curados). |
| Media | `project.slug` | No hay página de detalle por proyecto. |
| Baja | `locale` en `home` y `settings` | Está sin uso y oculto; solo serviría para contenido multidioma. |

## 5. Qué significaría quitar un campo

Un esquema define qué puede editarse desde Studio; no es por sí solo una migración del dataset. Al borrar una definición de campo:

1. El campo deja de aparecer en `/admin` para ese tipo de documento.
2. El valor ya guardado normalmente permanece en el documento de Sanity, aunque el editor ya no lo muestre.
3. Para borrar permanentemente los valores existentes hace falta una migración o una limpieza explícita del dataset.

## 6. Relación con los commits de mantenimiento

- **`34b3731` (15 nov):** eliminó `FontSelector.jsx`, `@sanity/color-input`, restos de depuración y opciones repetidas en `settings.backgroundGradient`.
- **`f0ee808` (15 nov):** introdujo ISR de 5 minutos, `getSiteSettings()`, SEO técnico y fachada de vídeo.
- **`13fcaeb` (15 nov):** restauró las miniaturas reales de YouTube y el reproductor de Vimeo sin `mainImage`.
- **`9877eb5` (17 nov):** reorganizó `/admin` en 7 secciones con menús anidados y pestañas en `project`, `settings`, `studies` y `workstation`.
- **Correcciones del 30 nov:** se restauró `S.documentTypeList` (recuperando menús de ordenación/vista y `canHandleIntent` en listas anidadas), se añadieron plantillas preconfiguradas para crear proyectos propios/externos/destacados, se movió `seo` al final de la pestaña global en `settings.js`, se corrigió `home.js` (`/portfolio`), se endurecieron las validaciones (`socialLinks`, `youtubeVideo.url`, `studies.software.level` entero), se cambió el cliente a `useCdn: false` + `sanityFetch` con soporte de Draft Mode, y se actualizó `resolve.js` para apuntar a `/portfolio/propios` y `/portfolio/externos`.

## 7. Archivos fuente relacionados

- [`sanity.config.js`](../sanity.config.js)
- [`src/sanity/lib/structure.js`](../src/sanity/lib/structure.js)
- [`src/sanity/schemaTypes/index.js`](../src/sanity/schemaTypes/index.js)
- [`src/sanity/presentation/resolve.js`](../src/sanity/presentation/resolve.js)
- [`src/sanity/lib/client.js`](../src/sanity/lib/client.js)
- [`src/sanity/lib/fetch.js`](../src/sanity/lib/fetch.js)
- [`src/sanity/lib/settings.js`](../src/sanity/lib/settings.js)
- [`src/lib/seo.js`](../src/lib/seo.js)
