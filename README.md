# APD Nikocrow Blocks

Plugin de bloques Gutenberg personalizados para la campaña **"A Pecho Descubierto"** de Fundación Menudos Corazones.

Implementa tres bloques custom (Hero, Estadísticas, CTA) con renderizado server-side en PHP, sin paso de compilación, y datos dinámicos gestionados desde ACF PRO.

---

## Índice

1. [Enfoque técnico](#1-enfoque-técnico)
2. [Requisitos](#2-requisitos)
3. [Instalación y uso](#3-instalación-y-uso)
4. [Ejercicio 3 — Diagnóstico Cover block](#4-ejercicio-3--diagnóstico-cover-block)
5. [Qué haría diferente con más tiempo](#5-qué-haría-diferente-con-más-tiempo)

---

## 1. Enfoque técnico

### Por qué plugin y no `functions.php`

Los bloques se implementan como plugin independiente por tres razones concretas:

- **Portabilidad**: los bloques y sus datos persisten si se cambia el theme. Si los bloques vivieran en `functions.php`, un cambio de theme rompería la landing.
- **Separación de responsabilidades**: el theme controla presentación global; el plugin controla la funcionalidad de bloques. Son capas distintas con ciclos de vida distintos.
- **Activación independiente**: el plugin se puede desactivar, actualizar o reemplazar sin tocar el theme ni el contenido guardado en la base de datos.

### Por qué server-side rendering (`render.php`) y no `save()` en JS

Los bloques usan `"render": "file:./render.php"` en `block.json` y `save: () => null` en el editor. Esto tiene dos ventajas clave:

- **Datos dinámicos en tiempo real**: el bloque de Estadísticas lee el repeater de ACF en cada petición. Con `save()` estático en JS, el HTML quedaría congelado en el momento de guardar el post y no reflejaría cambios posteriores en ACF sin volver a guardar el post.
- **Sin paso de compilación**: al no tener `save()` con JSX, no se necesita `@wordpress/scripts` ni Webpack. El editor usa los globales `window.wp.*` que WordPress ya inyecta, lo que elimina dependencias de Node y simplifica el despliegue.

### Relación con el theme `apd-nikocrow`

El plugin hereda las CSS custom properties del theme (`--apd-primary`, `--apd-secondary`, etc.) sin declararlas él mismo. Si el theme no está activo, los bloques tienen valores de fallback hardcodeados en su propio CSS. Para evitar conflictos de especificidad con reglas del theme que usen `!important`, los colores configurables por el editor se pasan como custom properties por elemento (`--stat-color`, `--cta-bg`) y se consumen desde las clases CSS del plugin.

### Estructura de archivos

```
apd-nikocrow-blocks-theme/
├── apd-nikocrow-blocks.php       ← Bootstrap: constantes y requires
├── includes/
│   ├── block-category.php        ← Categoría "APD Bloques" en el insertor
│   ├── register-blocks.php       ← Registro de los 3 bloques vía register_block_type()
│   └── acf-field-group.php       ← Sincronización JSON del field group de ACF
├── acf-json/
│   └── group_apd_estadisticas.json  ← Fuente de verdad del field group ACF
└── blocks/
    ├── hero/
    │   ├── block.json            ← Metadatos, atributos, soporte (align, anchor)
    │   ├── render.php            ← HTML server-side: imagen/YouTube + overlay + barra
    │   ├── editor.js             ← InspectorControls + vista previa en el editor
    │   ├── editor.asset.php      ← Dependencias de wp.* para el editor
    │   ├── style.css             ← Estilos frontend + editor compartidos
    │   └── editor.css            ← Estilos exclusivos del editor (placeholder)
    ├── stats/
    │   ├── block.json
    │   ├── render.php            ← Lee ACF repeater; fallback hardcodeado si no hay datos
    │   ├── editor.js
    │   ├── editor.asset.php
    │   ├── animation.js          ← Count-up con IntersectionObserver (viewScript)
    │   ├── animation.asset.php
    │   ├── style.css
    │   └── editor.css
    └── cta/
        ├── block.json
        ├── render.php
        ├── editor.js
        ├── editor.asset.php
        ├── style.css
        └── editor.css
```

---

## 2. Requisitos

| Dependencia  | Versión mínima |
|--------------|---------------|
| WordPress    | 6.4            |
| PHP          | 8.0            |
| ACF PRO      | 6.0 *(solo para el bloque Estadísticas con datos dinámicos)* |
| Theme        | `apd-nikocrow` *(opcional, hay valores de fallback)* |

> Sin ACF PRO, el bloque Estadísticas muestra tres cifras de fallback hardcodeadas. Los bloques Hero y CTA funcionan sin ACF.

---

## 3. Instalación y uso

### Activar el plugin

1. Sube la carpeta `apd-nikocrow-blocks-theme` a `wp-content/plugins/`.
2. En el panel de WordPress, ve a **Plugins → Plugins instalados**.
3. Activa **APD Nikocrow Blocks**.
4. Verifica que no aparezcan errores en pantalla. Si ACF PRO no está activo, el bloque Stats funcionará con datos de fallback.

### Crear la landing

1. Ve a **Páginas → Añadir nueva**.
2. Asigna el template **Landing APD** (si el theme lo ofrece) o usa el template por defecto a ancho completo.
3. En el insertor de bloques (icono `+`), busca la categoría **APD Bloques**.

### Insertar los bloques en orden

```
Hero  →  Estadísticas  →  CTA
```

#### Bloque Hero

- En el panel lateral, abre **Fondo del Hero** y elige el tipo:
  - **Imagen**: selecciona desde la librería de medios.
  - **Video YouTube**: pega la URL completa (`youtube.com/watch?v=…` o `youtu.be/…`).
- Ajusta la opacidad del overlay con el slider.
- En **Logo decorativo (PNG)** sube el logo manuscrito "A pecho descubierto".
- En **Botón CTA** escribe el texto, la URL y elige el color de la barra inferior.

#### Bloque Estadísticas

- El texto de la cabecera (título, subtítulo, párrafo) se edita en el panel lateral.
- Los botones (texto y URL) también están en el panel **Botones**.
- Las cifras dinámicas se editan desde el metabox **Estadísticas de Campaña** que aparece debajo del editor (requiere ACF PRO). Cada fila del repeater tiene:
  - **Número**: p.ej. `+4.000` o `Primera`
  - **Descripción**: texto explicativo
  - **Color acento**: color del número (selector visual, por defecto rojo `#D50032`)
- Guarda el post para que los cambios se reflejen en el frontend.

#### Bloque CTA

- Edita título, texto y botón desde el panel lateral.
- En **Diseño** elige el color de fondo con el selector de color.

### Anclas HTML (navegación interna)

Los tres bloques soportan anclas HTML nativas de Gutenberg. Para usarlas:

1. Selecciona el bloque.
2. En el panel lateral, despliega **Avanzado**.
3. Escribe el id en el campo **Ancla HTML** (p.ej. `estadisticas`).
4. Enlaza desde cualquier botón o menú con `#estadisticas`.

---

## 4. Ejercicio 3 — Diagnóstico Cover block

> **Escenario**: el bloque Cover nativo de WordPress muestra correctamente el color de fondo en el editor y en sesión autenticada, pero en el frontend anónimo (producción) el color no aparece. El entorno usa **LiteSpeed Cache** como plugin de caché y **Pressable** como plataforma de hosting.

### a) Hipótesis ordenadas por probabilidad

| # | Hipótesis | Por qué es probable |
|---|-----------|---------------------|
| 1 | **LiteSpeed sirve HTML cacheado** antes de que se guardara el color | La causa más común: la página se cacheó con el bloque sin color y LiteSpeed no detectó el cambio como invalidante |
| 2 | **LiteSpeed CSS Minification/Combination elimina o fusiona mal el inline style** del Cover | LiteSpeed puede procesar inline styles de forma agresiva con ciertas configuraciones |
| 3 | **Critical CSS de LiteSpeed sobreescribe** el `background-color` inline del Cover | La generación automática de Critical CSS puede extraer un valor incorrecto o vacío para ese selector |
| 4 | **CDN de Pressable (Cloudflare/edge cache)** sirve una versión antigua del HTML | Pressable añade su propia capa de caché a nivel de servidor/CDN sobre la caché de LiteSpeed |
| 5 | **Especificidad CSS del theme** sobreescribe el inline style con `!important` | Si el theme define `background-color: transparent !important` en `.wp-block-cover`, gana sobre el inline |

### b) Pasos de verificación

**Paso 1 — Confirmar que es un problema de caché (no de CSS):**

```
1. Abre el frontend en modo incógnito (usuario anónimo).
2. Abre el mismo URL en sesión autenticada (admin logueado).
3. Si el admin ve el color y el anónimo no → es caché, no CSS.
4. Si ninguno ve el color → es CSS o el dato no se guardó.
```

**Paso 2 — Verificar el HTML que recibe el navegador:**

```
En Chrome DevTools → Network → recarga la página (Ctrl+Shift+R para forzar)
→ selecciona el documento HTML
→ busca en la respuesta: style="background-color"

Si el style no está en el HTML: LiteSpeed sirve HTML viejo (sin el color guardado).
Si el style SÍ está pero el color no se ve: el CSS lo sobreescribe.
```

**Paso 3 — Revisar las cabeceras HTTP:**

```bash
curl -I https://tudominio.com/landing-apd/
```

Buscar:
- `X-LiteSpeed-Cache: hit` → LiteSpeed está sirviendo caché
- `X-Cache: HIT` → hay otra capa de caché activa (Pressable CDN)
- `Age: 3600` → la respuesta tiene 1 hora cacheada

### c) Por qué el Cover block usa `inline style` y no clase CSS

El bloque Cover de WordPress escribe el color de fondo como atributo `style` directamente en el HTML:

```html
<div class="wp-block-cover" style="background-color:#D50032">
```

Esto se debe a que el color es un **valor dinámico** elegido por el editor para cada instancia del bloque. WordPress no puede generar una clase CSS estática en un archivo `.css` externo para un valor arbitrario elegido por el usuario, por lo que lo inyecta inline en el HTML del post.

**Consecuencia para LiteSpeed**: cuando LiteSpeed tiene activada la opción *"Remove Inline CSS"* o *"Combine CSS"*, puede eliminar o mover estos inline styles, rompiendo el color. También puede generar una versión de Critical CSS que omite el `background-color` del Cover si el bloque no está above-the-fold en el momento del análisis.

### d) Exclusiones de caché en LiteSpeed recomendadas

En **LiteSpeed Cache → Caché → Exclusiones**:

```
# Excluir páginas con bloques Cover si el problema persiste:
URI: /landing-apd/

# Alternativa menos agresiva: excluir solo CSS inline del procesado:
LiteSpeed Cache → Optimización de página → CSS
→ Desactivar "Minificar CSS inline"
→ Desactivar "Combinar CSS" (o excluir el inline style del proceso)
```

En **LiteSpeed Cache → CSS**:

```
→ Desactivar "Generar CSS Crítico" para las páginas afectadas
  o añadir el selector ".wp-block-cover" a la lista de exclusiones
  de Critical CSS para que no se sobreescriba.
```

### e) Comportamiento específico de Pressable

Pressable usa **dos capas de caché** independientes de LiteSpeed:

1. **Object cache con Memcached** a nivel de base de datos.
2. **Edge cache con Nginx + Varnish** a nivel de servidor: cachea las respuestas HTTP completas para usuarios anónimos. Esta capa es independiente del plugin LiteSpeed y no se purga cuando LiteSpeed purga su propia caché.

Para purgar la caché de Pressable:

```
Panel de Pressable → tu sitio → Clear Cache
o desde wp-admin si el plugin de Pressable está activo:
LiteSpeed Cache → Herramientas → Purgar todo
+ Pressable → Flush Edge Cache
```

Si el problema solo ocurre en producción (no en staging de Pressable), la causa casi segura es el edge cache sirviendo HTML antiguo.

### f) Resolución paso a paso

```
1. Purgar toda la caché:
   - LiteSpeed Cache → Herramientas → Purgar todo
   - Panel Pressable → Clear Cache (purga el edge cache)

2. Verificar el HTML resultante con curl o DevTools Network.
   Si el inline style ya aparece → era caché. Solución: configurar
   purga automática en LiteSpeed al actualizar posts.

3. Si el inline style aparece pero el color sigue sin verse:
   - Abrir DevTools → Elements → seleccionar el .wp-block-cover
   - Ver en la columna "Computed" si background-color está tachado
   - Identificar qué regla CSS lo sobreescribe y con qué especificidad
   - Añadir al theme o al plugin la corrección de especificidad necesaria

4. Si LiteSpeed CSS Minification es la causa:
   - Desactivar "Minificar CSS inline" en LiteSpeed → Optimización
   - Purgar caché y verificar

5. Si Critical CSS es la causa:
   - LiteSpeed → CSS → desactivar CCSS para esa URL
   - O añadir ".wp-block-cover" a exclusiones de CCSS
   - Regenerar Critical CSS y purgar caché

6. Configurar purga automática para evitar la recurrencia:
   - LiteSpeed Cache → Caché → Purga automática
   - Activar: "Purgar al actualizar post" y "Purgar página de inicio"
```

---

## 5. Qué haría diferente con más tiempo

**Build pipeline con `@wordpress/scripts`**
Sin paso de compilación el editor funciona, pero no se puede usar JSX ni TypeScript. Con más tiempo implementaría `@wordpress/scripts` para tener componentes más legibles, autocompletado de tipos y `@wordpress/env` para desarrollo local con Docker sin depender de un entorno MAMP/Local.

**Soporte `InnerBlocks` en Hero y CTA**
El título y el texto de los bloques son atributos de string editados desde el panel lateral. Sería más natural para el editor de contenidos usar `InnerBlocks` con plantillas prefijadas, para poder editar el texto directamente sobre el bloque con la barra de formato nativa de Gutenberg.

**Sincronización ACF con `post_type == any` en lugar de `post_type == page`**
El field group de ACF actualmente solo aparece en páginas. Lo extendería para que funcione en cualquier CPT donde se inserte el bloque Stats, usando la regla de localización por bloque (`Block == apd-nikocrow-blocks/stats`) en lugar de por tipo de post.

**Tests con `@wordpress/jest-console` y Playwright**
Añadiría tests unitarios para las funciones de `animation.js` (`parseNumeric`, `countUp`) y tests E2E con Playwright para verificar que los tres bloques se insertan correctamente y que los atributos se persisten entre sesiones de edición.

**Internacionalización completa**
Los textos de fallback en `render.php` (números y descripciones hardcodeadas) no están envueltos en `__()`. Con más tiempo los haría traducibles y generaría el archivo `.pot` con `wp i18n make-pot`.

---

## Créditos

Desarrollado por **Nikolás Crow** como prueba técnica para Fundación Menudos Corazones.

- Plugin: `apd-nikocrow-blocks` v1.0.0
- Campaña: [A Pecho Descubierto](https://www.apechodescubierto.com/)
- WordPress 6.4+ · PHP 8.0+ · ACF PRO 6.x
# blocks-theme-iberpixel
