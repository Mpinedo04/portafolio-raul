# Informe de cambios — mantenimiento, auditoría y corrección de bugs

**Repositorio:** `Mpinedo04/portafolio-raul`  
**Rama:** `main`  
**Última actualización:** 30 de noviembre de 2026

Este documento resume los commits de mantenimiento del 15 y 17 de noviembre de 2026 y la ronda de corrección de bugs y regresiones aplicada el 30 de noviembre de 2026:

1. `34b3731` (15 nov) — `chore: elimina restos de pruebas y dependencias sin uso`
2. `f0ee808` (15 nov) — `perf: cachea Sanity y mejora SEO, metadatos y carga de video`
3. `2d443e9`, `13fcaeb`, `a353cb2`, `d1aa580` (15 nov) — correo de footer, miniaturas de vídeo y guía de Sanity
4. `9877eb5` (17 nov) — `refactor(studio): reorganiza el Centro de Mando en 7 secciones`
5. **Corrección integral de bugs y regresiones (30 nov 2026)** — véase [Sección 3](#3-auditoría-y-corrección-de-bugs-y-regresiones-30-de-noviembre-de-2026)

---

## 1. Commit de limpieza (`34b3731`, 15 nov)

### Archivos eliminados

| Archivo | Motivo |
| --- | --- |
| `CLEANUP_REPORT.md` | Informe antiguo y desfasado. |
| `test-sanity.mjs` | Script suelto de pruebas, sin uso. |
| `src/sanity/components/FontSelector.jsx` | Componente muerto: no se importaba en ningún sitio. |

### Dependencias

- **Eliminado `@sanity/color-input`:** no se registraba en `sanity.config.js`.
- **Añadido `@sanity/image-url` como dependencia directa:** el proyecto lo usaba a través de una dependencia transitiva de `next-sanity`.

### Restos de depuración y correcciones puntuales

- `equipo/page.js`: eliminada la etiqueta `DEBUG_v4: [...]`.
- `estudios/page.js`: eliminado `data-debug-grouped="true"`.
- `Hero.jsx` y `Footer.jsx`: eliminados atributos muertos `data-sanity`.
- `settings.js`: eliminadas cuatro opciones duplicadas de degradado de fondo.
- `layout.js`: eliminado import `swiper/css/navigation` sin uso.
- `next.config.mjs`: eliminado `remotePatterns` innecesario (no se usa `next/image`).
- `.gitignore`, `.env.example` y `README.md` actualizados.

**Balance:** 15 archivos modificados, 35 líneas añadidas y 280 eliminadas.

---

## 2. Commits de rendimiento/SEO, miniaturas y reorganización del Studio (15–17 nov)

- **`f0ee808` (15 nov):** actualizó Next.js (`16.2.1` → `16.4.6`) para cerrar la vulnerabilidad crítica de DoS en Server Components, centralizó `Header` y `Footer` en `(website)/layout.js`, añadió `revalidate = 300`, `getSiteSettings()` con `cache()`, SEO técnico (`src/lib/seo.js`, `src/lib/site.js`, `robots.js`, `sitemap.js`, `noindex` en `/admin`), fachada *click-to-play* en `VideoEmbed` y mejoras de accesibilidad en `ContactForm`, `Header` y `BtsGallery`.
- **`2d443e9` (15 nov):** actualizó el correo del crédito del footer a `mpinedofaci@gmail.com`.
- **`13fcaeb` (15 nov):** dejó de pasar miniaturas genéricas de Unsplash a `VideoEmbed` en `/portfolio/propios` y `/portfolio/externos` para mostrar las miniaturas reales de YouTube y el reproductor de Vimeo cuando no hay `mainImage`.
- **`a353cb2` y `d1aa580` (15 nov):** crearon [`docs/GUIA-ADMIN-SANITY-Y-CAMPOS.md`](./GUIA-ADMIN-SANITY-Y-CAMPOS.md) y corrigieron el entrecomillado de sus diagramas Mermaid.
- **`9877eb5` (17 nov):** reorganizó el menú del Centro de Mando (`/admin`) en 7 secciones con `2. PROYECTOS` y `4. EQUIPO` anidados, añadió pestañas a `project`, `studies`, `workstation` y dividió `settings` en dos pestañas con `fieldsets`.

---

## 3. Auditoría y corrección de bugs y regresiones (30 de noviembre de 2026)

La auditoría del proyecto completo y de los commits del 15 y 17 de noviembre detectó regresiones en el Studio, caché, navegación cliente y vídeos, además de bugs preexistentes de UI, seguridad y tipografías. A continuación se detalla cada corrección aplicada.

### 3.1. Regresiones resueltas del commit del 17 de noviembre (`9877eb5`)

| Problema detectado | Corrección aplicada | Archivos |
| --- | --- | --- |
| Al cambiar `S.documentTypeList()` por `S.documentList()` desaparecieron los `menuItems` y `menuItemGroups` (menú de ordenación y vistas Compacta/Detallada) en Proyectos y Equipo. | Sustituido `S.documentList()` por `S.documentTypeList('project')` y `S.documentTypeList('equipment')`, manteniendo `.apiVersion('2024-06-01')`, `.filter()` y `.defaultOrdering()`. | `src/sanity/lib/structure.js` |
| `S.documentList()` usa `shallowIntentChecker` (`index <= 1`), por lo que el enrutado de intents (`canHandleIntent`) devolvía siempre `false` en las listas anidadas (`index = 2`), rompiendo la navegación desde búsqueda global y Presentation. | Definidos IDs explícitos y `.canHandleIntent(...)` para que `edit` y `create` resuelvan en `projects-all` y `equipment-all` a profundidad 2. | `src/sanity/lib/structure.js` |
| Crear un proyecto desde "Proyectos propios", "Trabajos externos" o "Destacados en Inicio" no pre-rellenaba `category` ni `featured`. | Registradas tres plantillas en `sanity.config.js` (`project-propio`, `project-externo`, `project-featured`) y asignadas al final de la cadena con `.initialValueTemplates(...)` para que `clone()` en Sanity v5 no las sobrescriba. | `sanity.config.js`, `src/sanity/lib/structure.js` |
| En `settings.js`, el campo `seo` estaba antes que `brandName`, haciendo que el fieldset **SEO global** (sin uso actual) apareciera el primero arriba del todo en la pestaña principal. | Movido `seo` al final de `fields[]` para respetar el orden lógico: Identidad → Pie/Contacto → Tipografía/Fondo → SEO global. Añadidas descripciones aclaratorias en `settings.js` y `project.js`. | `src/sanity/schemaTypes/settings.js`, `src/sanity/schemaTypes/project.js` |
| `docs/GUIA-ADMIN-SANITY-Y-CAMPOS.md` quedó desactualizada al no reflejar el menú en 7 secciones ni las pestañas. | Actualizada íntegramente a la estructura actual de 7 secciones, plantillas, `sanityFetch` y rutas API. | `docs/GUIA-ADMIN-SANITY-Y-CAMPOS.md` |

### 3.2. Regresiones resueltas de los commits del 15 de noviembre (`34b3731`, `f0ee808`, `13fcaeb`)

| Problema detectado | Corrección aplicada | Archivos |
| --- | --- | --- |
| `MouseEffect.jsx` eliminó `MutationObserver` sin depender de `usePathname()`, rompiendo las animaciones `.reveal` al navegar entre rutas con `<Link>`. | Separado el listener de cursor (montaje único con coordenadas más recientes por frame) del `IntersectionObserver`, que ahora se re-ejecuta en cada cambio de `pathname`. Igual en `ScrollProgress.jsx`. | `src/components/MouseEffect.jsx`, `src/components/ScrollProgress.jsx` |
| `useCdn: true` en `client.js` combinado con `/api/revalidate` e ISR de 5 min podía re-cachear datos antiguos del CDN de Sanity recién publicado un cambio; además las etiquetas `tags` no se revalidaban en el webhook y Draft Mode dejó de cambiar de perspectiva. | Cambiado `client.js` a `useCdn: false` y `apiVersion: '2024-06-01'`. Creado `src/sanity/lib/fetch.js` (`sanityFetch`) con soporte de `tags`, `previewDrafts` cuando `SANITY_API_READ_TOKEN` está presente y `try/catch` con `fallback` seguro. Migradas todas las páginas, `settings.js` y `seo.js` a `sanityFetch` con `Promise.all`. | `src/sanity/lib/client.js`, `src/sanity/lib/fetch.js`, `src/sanity/lib/settings.js`, `src/lib/seo.js`, `src/app/(website)/**/page.js` |
| En `VideoEmbed.jsx`, el fallback para enlaces externos (ni YouTube ni Vimeo) no iba envuelto en `.wrapper`; al recibir `thumbnail={null}` (tras `13fcaeb`), sus hijos absolutos colapsaban el contenedor a `0px` de alto. | Envuelto `.fallbackLink` dentro de `.wrapper` (relación 16:9 garantizada) y posicionado absoluto en `VideoEmbed.module.css`. Añadido guard si faltan `url` y `thumbnail`. | `src/components/VideoEmbed.jsx`, `src/components/VideoEmbed.module.css` |
| Al añadir estado `isPlaying` a `VideoEmbed`, `BtsGallery` no pasaba `key` y el estado se filtraba al pasar entre vídeos consecutivos; además exigía doble clic tras elegir un vídeo de la rejilla. | Añadida prop `autoPlayInitial` en `VideoEmbed` y `key={currentItem._key || currentItem.url || safeIndex}` en `BtsGallery`. | `src/components/VideoEmbed.jsx`, `src/components/BtsGallery.jsx` |
| `34b3731` borró `FontSelector.jsx` pero dejó `@sanity/ui` (`^2.11.0`) en `package.json`, sin uso y duplicando v2 junto a la v3 de Sanity 5. | Eliminado `@sanity/ui` de `package.json` y sincronizado `package-lock.json`. | `package.json`, `package-lock.json` |

### 3.3. Bugs críticos, de seguridad, CSS y UX resueltos en el resto del proyecto

- **Lightbox BTS — botón `"Volver a Galería"` no clicable:** `.topBar` tenía `pointer-events: none` y `.counter` no lo restauraba, por lo que pulsar `"Volver a Galería"` cerraba el lightbox. Añadido `pointer-events: auto` en `.counter` y clase `.backToGridBtn` con estilo de foco (`src/components/BtsGallery.module.css`, `src/components/BtsGallery.jsx`).
- **Google Fonts HTTP 400 con 4 fuentes del CMS:** `layout.js` pedía siempre `wght@400;500;600;700;800;900`, lo que devolvía **400 Bad Request** (rompiendo todas las fuentes de la web) al seleccionar `Bebas Neue` (solo `400`), `Oswald` (hasta `700`), `Lato` (sin `500/600/800`) u `Open Sans` (sin `900`). Definido mapa `GOOGLE_FONT_SPECS` con los pesos exactos de cada familia y fallback `serif` para `Playfair Display` (`src/app/(website)/layout.js`).
- **Seguridad en `/api/draft` y `/api/revalidate`:**
  - `/api/draft` ahora usa `defineEnableDraftMode` de `next-sanity/draft-mode` cuando `SANITY_API_READ_TOKEN` está definido, exige secreto validado con `crypto.timingSafeEqual` en activación manual y bloquea cualquier Open Redirect (`//evil.com`, esquemas externos, barras invertidas).
  - Creado `/api/disable-draft` para salir del modo borrador de forma segura.
  - `/api/revalidate` acepta el secreto por cabecera (`x-sanity-revalidate-secret` o `Authorization: Bearer`) manteniendo compatibilidad con `?secret=`, protege contra secretos vacíos con `timingSafeEqual`, tolera cuerpos vacíos o no JSON, llama a `revalidateTag(type, 'max')` además de `revalidatePath('/', 'layout')` y evita filtrar `err.message`.
- **Prevención de crashes (`TypeError`) con datos incompletos en Sanity:**
  - `Header.jsx`: limpia y filtra `socialLinks` sin `platform`/`url` antes de `toLowerCase()`, añade etiqueta y color hover para Vimeo (`Video`), y cierra el menú móvil automáticamente al cambiar de ruta.
  - `BtsGallery.jsx`: filtra ítems sin `url`/`asset` antes de ejecutar `.match(...)` y acota `safeIndex`.
  - `ActionGallery.jsx`: filtra fotos sin `photo?.asset` y elimina estado muerto `isTransitioning` + temporizador sin limpieza.
  - Validaciones reforzadas en esquemas (`settings.js`: `platform` y `url` obligatorios aceptando `mailto:`; `project.js`: `youtubeVideo.url` obligatorio; `studies.js`: `level` validado como entero `1–5` y redondeado en `estudios/page.js`).
- **Sanity Stega:** limpiados caracteres invisibles en `Header.jsx`, `ContactForm.jsx` (URL de Formspree), `Footer.jsx` (`mailto:`), `contacto/page.js` (`mailto:`), `VideoEmbed.jsx` y el truncado de `bio` en `page.js`.
- **CSS Modules, cascada, cabecera y responsive:**
  - `Header.jsx` y `Header.module.css`: corregidos `.icon-fill`, `.icon-stroke` e `.icon-bg` con `:global(...)` y `fill="currentColor"` en los SVGs para que nunca se pinten en negro; cada red social muestra su color y fondo circular al pasar el ratón (YouTube rojo `#FF0000`, Instagram rosa `#E1306C`, Vimeo azul `#1AB7EA`, Gmail amarillo `#FBBC05`). Además, se eliminó el destello/halo blanco del borde inferior al hacer scroll (`border-bottom: 1px solid transparent`, transiciones específicas, `blur(16px)` y línea inferior degradada en turquesa vía `::after`).
  - `globals.css`: eliminada la redeclaración final de `.reveal` que pisaba el `@media (max-width: 768px)`, eliminado CSS muerto sin hash y cambiado `overflow-x: hidden` → `overflow-x: clip` para que `position: sticky` funcione en `/contacto`.
  - `Portfolio.module.css`: eliminado `white-space: nowrap` en `.hubOverlay p` para evitar recortes en móvil.
  - `Studies.module.css`: hechos visibles los detalles de nivel de software en dispositivos táctiles (`@media (hover: none), (pointer: coarse)`).
  - `Contact.module.css`: añadido `overflow-wrap: anywhere` para emails largos y estilo `.submitBtn:disabled`.
- **Vídeos (`VideoEmbed.jsx` y `BtsGallery.jsx`):** añadido soporte para YouTube Shorts (`/shorts/ID`), YouTube Live (`/live/ID`) y enlaces privados de Vimeo con hash (`vimeo.com/ID/HASH` y `?h=HASH`).
- **Formulario de contacto (`ContactForm.jsx`):** botón deshabilitado durante el envío (`isSubmitting`), limpieza de `setTimeout` en desmontaje/reenvío y reinicio automático del aviso de formulario no configurado.
- **Páginas y Studio:**
  - `home.js`: corregido `initialValue` de `heroButtons.primaryUrl` de `/proyectos` (404) a `/portfolio`.
  - `sobre-mi/page.js`: enlace del CV obtenido vía GROQ (`"cvUrl": cvFile.asset->url` + `?dl=`) en vez de manipular `_ref`, y sección `EN ACCIÓN` condicionada a `hasActionPhotos`.
  - `Footer.jsx` y `contacto/page.js`: correos convertidos en enlaces `mailto:` y fallbacks seguros para cadenas vacías/`null`.
  - `src/app/(admin)/admin/[[...index]]/page.jsx`: eliminado `paddingTop: '80px'` sobrante.
  - `src/sanity/presentation/resolve.js`: `project` ahora apunta a `/portfolio/propios`, `/portfolio/externos` y `/` si está destacado.
  - `src/sanity/schemaTypes/*.js`: exportaciones nombradas en los 8 esquemas (elimina 8 avisos de ESLint).

---

## 4. Verificación (30 de noviembre de 2026)

| Comprobación | Resultado |
| --- | --- |
| `npm run lint` | **0 errores, 16 avisos** (bajó de 24 a 16; solo quedan los avisos de `<img>`). |
| `createSchema()` (Sanity v5.18.0) | **0 errores de validación** en los 8 esquemas; orden de `fieldsets` en `settings` verificado (`globalIdentity` primero, `globalSeo` último). |
| Serialización de `myStructure(S)` (Sanity v5.18.0) | `menuItemsCount: 5`, `menuGroupsCount: 3`, plantillas exclusivas por vista (`project`, `project-propio`, `project-externo`, `project-featured`) y `canHandleIntent` activo a profundidad 2 en `projects-all` y `equipment-all`. |
| `npm run build` (Next.js 16.4.6) | **Correcto (`16/16` páginas generadas).** Las 8 rutas públicas se mantienen estáticas (`○`) con `Revalidate: 5m`, y `sanityFetch` degrada con fallbacks si Sanity no responde. |
| Sincronización de dependencias | `@sanity/ui` eliminado de `package.json` y `package-lock.json` sincronizado. |

---

## 5. Pendientes recomendados (infraestructura / contenido en Sanity)

- **Variables de entorno en Vercel:**
  - Definir `SANITY_API_READ_TOKEN` (token de solo lectura) para habilitar la previsualización real de borradores sin publicar en Presentation Tool.
  - Actualizar el webhook de Sanity hacia `/api/revalidate` para enviar el secreto en la cabecera `x-sanity-revalidate-secret` (aunque `?secret=` sigue aceptándose temporalmente por compatibilidad).
  - Confirmar que `NEXT_PUBLIC_SITE_URL` apunta a `https://portafolio-raul-sigma.vercel.app`.
- **Contenido en Sanity:** revisar los textos de prueba en los campos `seo` (si en el futuro se reconectan a `buildMetadata()`) y decidir si retirar los campos sin consumidor (`project.audioUrl`, `project.tags`, `project.slug`, `settings.contactPhone`, `settings.contactLocation`).
- **Imágenes (`<img>` → `next/image`):** quedan 16 avisos de ESLint por `<img>`; migrar a `next/image` (con `remotePatterns` para `cdn.sanity.io` e `i.ytimg.com`) mejoraría aún más el LCP/CLS.
- **Vimeo sin miniatura:** los vídeos de Vimeo sin `mainImage` siguen cargando el `<iframe>` directo para mostrar vista previa; si se quiere fachada *click-to-play* también en ese caso, se puede resolver la miniatura vía oEmbed de Vimeo en servidor.
- **Dependencias / repositorio:** queda 1 vulnerabilidad crítica transitiva (`tar`) y un aviso de peer dependency (`@sanity/telemetry`) internos del árbol de `@sanity/cli`; la rama antigua `vercel/install-vercel-web-analytics-m173le` y el campo *Website* del repo en GitHub siguen pendientes de limpieza manual.

---

## 6. Cómo revertir

```bash
# Revertir solo la reorganización de Studio del 17 nov
git revert 9877eb5

# Revertir solo rendimiento/SEO del 15 nov
git revert f0ee808

# Revertir solo limpieza del 15 nov
git revert 34b3731
```
