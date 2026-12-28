# Guía de `/admin` y revisión de campos de Sanity

**Proyecto:** `Mpinedo04/portafolio-raul`  
**Fecha de revisión:** 28 de diciembre de 2026

**Alcance:** estructura actual del panel (7 secciones), esquemas registrados, plantillas, vistas previas y uso de sus campos en la web.

El panel conserva los campos antiguos en los esquemas para que Studio reconozca los datos existentes. La sección 4 indica cuáles se han ocultado y por qué.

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

### Dónde editar cada parte de la web

| Sección | Qué puedes editar |
|---|---|
| 1. Inicio | Portada, imagen, botones y resumen opcional. También puedes abrir la biografía y los proyectos destacados. |
| 2. Proyectos → Página principal de proyectos | Título, subtítulo y banner de `/portfolio`. |
| 2. Proyectos → Proyectos propios | En **Cabecera y banner** cambias la página. En **Listado de proyectos** editas trabajos. El botón `+` preselecciona la categoría propia. |
| 2. Proyectos → Trabajos externos | Cabecera y listado independientes de los propios. El botón `+` preselecciona la categoría externa. |
| 2. Proyectos → Todos los proyectos | Catálogo completo. |
| 2. Proyectos → Destacados en Inicio | Mismos proyectos que en Inicio. Para destacar un trabajo existente, abre su ficha y activa la casilla de destacado. El botón `+` crea un trabajo nuevo. |
| 3. Sobre mí | Cabecera, Biografía y CV, Trayectoria y Galería en acción. |
| 4. Equipo | Cabecera, inventario completo, filtros de Vídeo, Sonido, Iluminación y Extras, y estación de edición. Al crear un equipo elige su categoría en la ficha. |
| 5. Estudios y conocimientos | Cabecera, Formación, Cursos y Software. |
| 6. Contacto | Cabecera, disponibilidad y correo compartido con el pie de página. El identificador de Formspree está en **Configuración avanzada del formulario**. |
| 7. Configuración global | Identidad, redes sociales, descripción del pie, tipografías y fondo. |

### Antes de publicar o descartar

**Una misma ficha puede abrirse desde varios menús.** El documento `settings` guarda los ajustes globales, las tres cabeceras de Proyectos y el correo. El documento `workstation` guarda la cabecera de Equipo y los componentes del ordenador. Sanity publica o descarta el borrador completo. Usa **Revisar el documento completo** para comprobar si hay otros cambios pendientes.

Los accesos de Inicio abren la misma biografía y las mismas fichas de proyectos que sus secciones principales. Los filtros de Equipo utilizan el mismo inventario.

La web utiliza **seis documentos con ID fijo** (`home`, `about`, `contact`, `studies`, `workstation` y `settings`) y **dos tipos de colección** (`project` y `equipment`).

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
| `introSummary` | Resumen opcional de hasta 280 caracteres. Si lo dejas vacío, Inicio usa los primeros 280 caracteres de la biografía. |

### Proyectos — tipo `project`

Esquema: [`src/sanity/schemaTypes/project.js`](../src/sanity/schemaTypes/project.js) (organizado en pestañas: `📌 General`, `🖼️ Medios`, `📝 Detalles`). Consumidores: portada y páginas de Proyectos Propios/Externos.

| Campo | Pestaña | Uso actual |
|---|---|---|
| `orderRank` | General | Ordena el catálogo y los destacados sin número propio. |
| `featuredOrder` | General | Solo aparece al destacar un proyecto. Los destacados con número van primero, de menor a mayor. En caso de empate se usa el orden del catálogo y después la fecha de creación más reciente. |
| `title`, `subtitle`, `category`, `customLabel`, `featured` | General | Textos, segmentación (propio/externo), badge y destacados en Inicio. |
| `mainImage` | Medios | Portada/miniatura del proyecto. |
| `videoUrl` | Medios | Reproductor *click-to-play* de YouTube (incluidos Shorts y Live), Vimeo (incluidos vídeos privados con hash `h`) o enlace externo. |
| `behindTheScenes` | Medios | Galería BTS del proyecto (imágenes y vídeos; `youtubeVideo.url` es obligatorio). |
| `description`, `role`, `year` | Detalles | Descripción, rol técnico y año mostrados en las tarjetas. |

### Sobre mí — tipo `about`

Esquema: [`src/sanity/schemaTypes/about.js`](../src/sanity/schemaTypes/about.js). Página: `/sobre-mi`.

| Campo | Uso actual |
|---|---|
| `title`, `subtitle`, `bannerImage` | Cabecera de la página. |
| `storyTitle`, `bio`, `profileImage`, `cvFile` | Historia, biografía, retrato y descarga directa del CV (`cvFile.asset->url` con `?dl=`). |
| `stages[].stageTitle`, `stageText`, `stageImage` | Etapas de la trayectoria. |
| `galleryTitle`, `galleryEffect`, `actionPhotos` | Título, transición y fotos de la galería “En acción” (la sección solo se muestra si hay fotos válidas). |

### Contacto — tipo `contact`

Esquema: [`src/sanity/schemaTypes/contact.js`](../src/sanity/schemaTypes/contact.js). Página: `/contacto`.

| Campo | Uso actual |
|---|---|
| `title`, `subtitle`, `bannerImage` | Cabecera de Contacto. |
| `contactLocation` | Texto de disponibilidad/ubicación mostrado en esa página. |
| `formspreeId` | Identifica el formulario de Formspree. Si está vacío, el código usa `NEXT_PUBLIC_FORMSPREE_ID`. |

El email visible se toma de `settings.contactEmail` y se renderiza como enlace `mailto:` clicable.

### Estudios y conocimientos — tipo `studies`

Esquema: [`src/sanity/schemaTypes/studies.js`](../src/sanity/schemaTypes/studies.js) (pestañas: `🖼️ Cabecera`, `🎓 Formación`, `📜 Cursos`, `💻 Software`). Página: `/estudios`.

- `title`, `subtitle`, `bannerImage`: banner de la página.
- `education[]`: `institution`, `degree`, `year`, `grade` y `logo`.
- `courses[]`: `courseName`, `institution`, `year`, `description` y `certificateFile` (enlazado vía `certificateFile.asset->url`).
- `software[]`: `softwareName`, `category`, `level` (validado como entero 1–5), `icon` y `briefDescription`.

No hay campos de este esquema sin uso actual.

### Equipo — tipos `equipment` y `workstation`

Esquemas: [`equipment.js`](../src/sanity/schemaTypes/equipment.js) y [`workstation.js`](../src/sanity/schemaTypes/workstation.js). El menú separa la cabecera de los componentes del ordenador. Ambos aparecen en `/equipo`.

- Cada documento `equipment` utiliza `orderRank`, `name`, `category`, `model`, `specs` e `image`.
- El singleton `workstation` utiliza `title`, `subtitle`, `bannerImage` y `components[]` (`componentName`, `value`, `specs`).

No hay campos de estos esquemas sin uso actual.

### Datos compartidos en `settings`

[SharedDocumentInput.jsx](../src/sanity/lib/SharedDocumentInput.jsx) limita los grupos visibles según [editorSections.js](../src/sanity/lib/editorSections.js). El documento conserva los nombres de campo originales. Desde Presentation o fuera de estas vistas se muestra el formulario completo.

| Acceso | Campos |
|---|---|
| Configuración global | `brandName`, `socialLinks`, `footerDescription`, `logoFont`, `headingFont`, `subtitleFont`, `bodyFont`, `backgroundGradient` |
| Contacto → Correo electrónico y pie de página | `contactEmail`. El enlace de correo en Redes sociales se configura por separado. |
| Proyectos → Página principal de proyectos | `portfolioTitle`, `portfolioSubtitle`, `portfolioBanner` |
| Proyectos → Proyectos propios → Cabecera y banner | `propiosTitle`, `propiosSubtitle`, `propiosBanner` |
| Proyectos → Trabajos externos → Cabecera y banner | `externosTitle`, `externosSubtitle`, `externosBanner` |

## 4. Campos ocultos y contenido ausente

| Campo oculto | Motivo |
|---|---|
| `project.slug` | Es opcional. Los proyectos se muestran en listas y carecen de página individual. |
| `project.audioUrl` y `project.tags` | Las tarjetas actuales solo muestran vídeo, fotos y ficha del proyecto. |
| `settings.contactPhone` y `settings.contactLocation` | La disponibilidad se edita en `contact.contactLocation`. |
| `seo` de Inicio, Sobre mí, Contacto, Configuración y Proyectos | La web usa los metadatos definidos en las rutas. Revisar los textos de prueba antes de volver a conectarlos. |
| `locale` de Inicio y Configuración | El sitio solo tiene una versión en español. |

Si no hay destacados, la portada omite ese bloque. La estación de edición solo se muestra con componentes publicados. En los listados de proyectos se distingue una consulta fallida de una categoría vacía. Una lista de redes vacía oculta los iconos.

Las opciones de fuentes y fondos se definen en [theme.js](../src/lib/theme.js). Las categorías de equipo y software se mantienen en [categories.js](../src/lib/categories.js). El panel y la web leen las mismas opciones.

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
