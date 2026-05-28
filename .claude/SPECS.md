# SPECS.md — apd-nikocrow-blocks

## Plugin: APD Nikocrow Blocks

## Versión: 1.0.0

## Descripción: Plugin de bloques Gutenberg personalizados para la campaña

## "A Pecho Descubierto" — Fundación Menudos Corazones.

## Al activarse, registra tres bloques custom en una categoría

## propia "APD Bloques" dentro del editor de Gutenberg.

## Requiere: WordPress 6.4+, ACF PRO 6.x, PHP 8.0+

## Text Domain: apd-nikocrow-blocks

---

## 1. CONTEXTO DEL EJERCICIO

Este plugin responde a los Ejercicios 1 y 2 de la prueba técnica:

- Ejercicio 1 (40 pts): Landing page con bloques Gutenberg nativos + bloques custom
- Ejercicio 2 (40 pts): Sección de estadísticas editable dinámicamente con ACF PRO

### Decisión técnica: Plugin vs functions.php

Se implementa como plugin independiente (no en functions.php del theme) porque:

1. Separa responsabilidades: el theme controla presentación, el plugin controla funcionalidad
2. Los bloques persisten aunque se cambie el theme (portabilidad)
3. Permite activar/desactivar sin tocar el theme
4. Patrón profesional para bloques reutilizables en proyectos client-side

### Relación con el theme apd-nikocrow

- El plugin hereda los CSS custom properties del theme (--apd-primary, etc.)
- Si el theme no está activo, los bloques tienen estilos inline de fallback
- Los bloques se registran con `render_callback` PHP (server-side rendering)
  para que ACF pueda inyectar datos dinámicos en tiempo real

---

## 2. ESTRUCTURA DE ARCHIVOS

```
apd-nikocrow-blocks/
├── apd-nikocrow-blocks.php      ← Cabecera del plugin, bootstrap, requires
├── README.md                    ← Documentación técnica + respuesta Ejercicio 3
│
├── includes/
│   ├── register-blocks.php      ← Registro de los 3 bloques vía register_block_type()
│   ├── acf-field-group.php      ← Registro del Field Group ACF por código PHP
│   └── block-category.php       ← Categoría "APD Bloques" en el insertor
│
├── blocks/
│   ├── hero/
│   │   ├── block.json           ← Metadata del bloque (nombre, atributos, soporte)
│   │   ├── render.php           ← Template PHP server-side del bloque Hero
│   │   ├── editor.css           ← Estilos exclusivos del editor (admin)
│   │   └── style.css            ← Estilos frontend + editor compartidos
│   │
│   ├── stats/
│   │   ├── block.json
│   │   ├── render.php           ← Lee ACF repeater y renderiza tarjetas
│   │   ├── editor.css
│   │   └── style.css
│   │
│   └── cta/
│       ├── block.json
│       ├── render.php
│       ├── editor.css
│       └── style.css
│
└── SPECS.md                     ← Este archivo
```

---

## 3. BLOQUES A DESARROLLAR

### Bloque 1: APD Hero → `apd-nikocrow-blocks/hero`

### Bloque 2: APD Estadísticas → `apd-nikocrow-blocks/stats`

### Bloque 3: APD CTA → `apd-nikocrow-blocks/cta`

Todos los bloques:

- Se renderizan server-side (render_callback / render.php)
- Aparecen en la categoría "APD Bloques" del insertor de Gutenberg
- Tienen preview en el editor con `example` en block.json
- Heredan CSS custom properties del theme apd-nikocrow
- Son "insertar y funciona" — sin configuración obligatoria

---

## 4. ACF — FIELD GROUP

### Field Group: "Estadísticas de Campaña"

```
Función:       acf_add_local_field_group() en includes/acf-field-group.php
Clave:         group_apd_estadisticas
Título:        Estadísticas de Campaña
Posición:      normal (debajo del editor)
Activo:        true

Regla de visualización:
  Mostrar si: Block == apd-nikocrow-blocks/stats
  (se adjunta al bloque, no a la página)

Campos:
  estadisticas (repeater)
  ├── Key:    field_apd_numero
  │   Label:  Número
  │   Name:   numero
  │   Type:   text
  │   Placeholder: "+4.000 niños/año"
  │
  ├── Key:    field_apd_descripcion
  │   Label:  Descripción
  │   Name:   descripcion
  │   Type:   textarea
  │   Rows:   2
  │
  └── Key:    field_apd_color_acento
      Label:  Color acento (opcional)
      Name:   color_acento
      Type:   color_picker
      Default: #D50032
```

### Renderizado dinámico

```php
// En blocks/stats/render.php
$stats = get_field('estadisticas');  // Lee del bloque via ACF
foreach ($stats as $stat) {
    // Renderiza cada tarjeta con $stat['numero'],
    // $stat['descripcion'], $stat['color_acento']
}
```

---

## 5. TAREAS DE DESARROLLO

---

### TAREA 1 — Bootstrap del plugin + categoría + bloque Hero

**Objetivo:** Plugin funcional y activable con el bloque Hero operativo.

**Archivos a crear:**

```
apd-nikocrow-blocks.php
includes/block-category.php
includes/register-blocks.php      (solo hero por ahora)
blocks/hero/block.json
blocks/hero/render.php
blocks/hero/style.css
blocks/hero/editor.css
```

---

#### DISEÑO DE REFERENCIA — Hero (desde Figma + capturas)

**Desktop:**

- Full-width, ~600px de alto mínimo
- Layout 2 zonas:
  - ZONA IZQUIERDA (55%): texto sobre fondo oscuro con imagen/video de fondo
    - H1 grande en blanco, subtítulo en blanco bold, párrafo en blanco medium
  - ZONA DERECHA (45%): imagen/video de fondo visible + logotipo "A pecho descubierto"
    en tipografía manuscrita amarilla con sticker corazón rojo (PNG estático)
- Barra inferior separada (fondo gris oscuro ~#3a3a3a): botón "Dona Ahora" centrado
- Curva blanca decorativa en la parte inferior de la barra

**Mobile:**

- Layout apilado en 1 columna, fondo oscuro uniforme (~#2a2a2a)
- Orden de arriba a abajo:
  1. Logotipo "A pecho descubierto" + corazón (PNG centrado)
  2. H1 bold centrado
  3. Subtítulo bold 24px centrado
  4. Párrafo medium 16px centrado
  5. Botón "Dona Ahora" (ancho completo, pill rojo)
  6. Imagen de la protagonista (foto recortada abajo)

---

#### TIPOGRAFÍA DEL BLOQUE HERO

| Elemento     | Peso | Tamaño                 | Line-height | Notas                |
| ------------ | ---- | ---------------------- | ----------- | -------------------- |
| H1 / Título  | 700  | clamp(36px, 5vw, 64px) | 100%        | Letter-spacing: 0px  |
| Subtítulo    | 700  | 24px                   | 100%        | Letter-spacing: 0px  |
| Párrafo body | 500  | 16px                   | 100%        | Letter-spacing: 0px  |
| Botón CTA    | 700  | 14px                   | 100%        | (heredado del theme) |

Todos usan: `font-family: Inter, system-ui, sans-serif`

---

#### COLORES DEL BLOQUE HERO

| Elemento             | Color / Valor                        |
| -------------------- | ------------------------------------ |
| Fondo sección texto  | Heredado del bg media (oscuro)       |
| Overlay sobre media  | `rgba(0,0,0, overlayOpacity/100)`    |
| H1                   | `#FFFFFF`                            |
| Subtítulo            | `#FFFFFF`                            |
| Párrafo              | `#FFFFFF` (o rgba(255,255,255,0.90)) |
| Barra inferior fondo | `#3A3A3A`                            |
| Botón CTA primario   | `#D50032` bg / `#FFFFFF` texto       |

---

#### ATRIBUTOS DEL BLOQUE (block.json)

```json
{
  "name": "apd-nikocrow-blocks/hero",
  "title": "APD Hero",
  "description": "Sección hero con imagen o video de fondo, overlay ajustable, título, subtítulo, párrafo, imagen decorativa PNG y botón CTA.",
  "category": "apd-bloques",
  "icon": "cover-image",
  "keywords": ["hero", "portada", "apd", "campaña"],
  "supports": {
    "align": ["full", "wide"],
    "html": false
  },
  "attributes": {
    "titulo": {
      "type": "string",
      "default": "Hay realidades que no se ven. Pero están ahí."
    },
    "subtitulo": {
      "type": "string",
      "default": "Este 14F, visibilizamos las cardiopatías congénitas y movilizamos apoyo real para miles de familias."
    },
    "parrafo": {
      "type": "string",
      "default": "Las cardiopatías congénitas son una realidad invisible. Con esta campaña, damos voz a quienes conviven con ellas y activamos a la sociedad para transformar visibilidad en apoyo."
    },
    "bgMediaUrl": {
      "type": "string",
      "default": "",
      "description": "URL de imagen o video de fondo (mp4 o imagen)"
    },
    "bgMediaType": {
      "type": "string",
      "default": "image",
      "enum": ["image", "video"],
      "description": "Tipo de media de fondo: image o video"
    },
    "overlayOpacity": {
      "type": "number",
      "default": 55,
      "description": "Opacidad del overlay oscuro sobre el fondo (0 = transparente, 100 = negro sólido)"
    },
    "logoDecorativoUrl": {
      "type": "string",
      "default": "",
      "description": "URL del PNG decorativo 'A pecho descubierto' con corazón (esquina derecha desktop)"
    },
    "btnLabel": {
      "type": "string",
      "default": "Dona Ahora"
    },
    "btnUrl": {
      "type": "string",
      "default": "#dona"
    },
    "barraColor": {
      "type": "string",
      "default": "#3A3A3A",
      "description": "Color de fondo de la barra inferior con el botón CTA"
    }
  },
  "example": {
    "attributes": {
      "titulo": "Hay realidades que no se ven. Pero están ahí.",
      "subtitulo": "Este 14F, visibilizamos las cardiopatías congénitas.",
      "bgMediaType": "image"
    }
  },
  "textdomain": "apd-nikocrow-blocks",
  "render": "file:./render.php"
}
```

---

#### ESTRUCTURA HTML — render.php

```
<div class="apd-hero-block">

  <!-- ZONA PRINCIPAL: imagen/video de fondo + contenido -->
  <div class="apd-hero-block__media-wrap">

    <!-- Fondo: imagen O video según bgMediaType -->
    [si bgMediaType == "image"]
      <div class="apd-hero-block__bg"
           style="background-image: url({bgMediaUrl})">
      </div>
    [si bgMediaType == "video"]
      <video class="apd-hero-block__video"
             autoplay muted loop playsinline>
        <source src="{bgMediaUrl}" type="video/mp4">
      </video>

    <!-- Overlay ajustable -->
    <div class="apd-hero-block__overlay"
         style="background: rgba(0,0,0,{overlayOpacity/100})">
    </div>

    <!-- Contenido sobre el fondo -->
    <div class="apd-hero-block__content">

      <!-- Columna izquierda: texto -->
      <div class="apd-hero-block__text">
        <h1 class="apd-hero-block__titulo">{titulo}</h1>
        <p  class="apd-hero-block__subtitulo">{subtitulo}</p>
        <p  class="apd-hero-block__parrafo">{parrafo}</p>
      </div>

      <!-- Columna derecha: PNG decorativo (solo desktop) -->
      [si logoDecorativoUrl]
      <div class="apd-hero-block__deco">
        <img src="{logoDecorativoUrl}"
             alt="A pecho descubierto"
             class="apd-hero-block__deco-img">
      </div>

    </div><!-- /.apd-hero-block__content -->
  </div><!-- /.apd-hero-block__media-wrap -->

  <!-- BARRA INFERIOR: fondo separado + botón CTA -->
  <div class="apd-hero-block__bar"
       style="background-color: {barraColor}">
    <div class="apd-hero-block__bar-inner">
      <a href="{btnUrl}"
         class="apd-btn apd-btn--primary apd-hero-block__btn">
        {btnLabel}
      </a>
    </div>
  </div>

</div><!-- /.apd-hero-block -->
```

---

#### CSS — style.css del bloque Hero

```css
/* ── Wrapper principal ── */
.apd-hero-block {
  display: flex;
  flex-direction: column;
  width: 100%;
}

/* ── Media wrap: posición relativa para overlay y video ── */
.apd-hero-block__media-wrap {
  position: relative;
  min-height: 580px;
  overflow: hidden;
  display: flex;
  align-items: stretch;
}

/* Fondo imagen */
.apd-hero-block__bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center top;
  background-repeat: no-repeat;
}

/* Fondo video */
.apd-hero-block__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
}

/* Overlay oscuro ajustable */
.apd-hero-block__overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

/* Contenido sobre el fondo */
.apd-hero-block__content {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 55% 45%;
  width: 100%;
  max-width: 1440px;
  margin-inline: auto;
  padding: 64px;
  gap: 32px;
  align-items: center;
}

/* Columna izquierda: texto */
.apd-hero-block__text {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.apd-hero-block__titulo {
  font-family: "Inter", system-ui, sans-serif;
  font-weight: 700;
  font-size: clamp(36px, 5vw, 64px);
  line-height: 1;
  letter-spacing: 0;
  color: #ffffff;
  margin: 0;
}

.apd-hero-block__subtitulo {
  font-family: "Inter", system-ui, sans-serif;
  font-weight: 700;
  font-size: 24px;
  line-height: 1;
  letter-spacing: 0;
  color: #ffffff;
  margin: 0;
}

.apd-hero-block__parrafo {
  font-family: "Inter", system-ui, sans-serif;
  font-weight: 500;
  font-size: 16px;
  line-height: 1.5;
  letter-spacing: 0;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  max-width: 520px;
}

/* Columna derecha: PNG decorativo */
.apd-hero-block__deco {
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
}

.apd-hero-block__deco-img {
  max-width: 320px;
  width: 100%;
  height: auto;
}

/* ── Barra inferior con el botón CTA ── */
.apd-hero-block__bar {
  width: 100%;
  padding: 28px 64px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.apd-hero-block__bar-inner {
  display: flex;
  justify-content: center;
}

.apd-hero-block__btn {
  min-width: 200px;
  height: 48px;
  font-size: 16px;
}

/* ── Mobile ── */
@media (max-width: 768px) {
  .apd-hero-block__media-wrap {
    min-height: auto;
  }

  .apd-hero-block__content {
    grid-template-columns: 1fr;
    padding: 40px 16px;
    gap: 24px;
    text-align: center;
  }

  /* En mobile el deco va ARRIBA del texto */
  .apd-hero-block__deco {
    order: -1;
    justify-content: center;
  }

  .apd-hero-block__deco-img {
    max-width: 220px;
  }

  .apd-hero-block__titulo {
    font-size: 36px;
  }

  .apd-hero-block__parrafo {
    max-width: 100%;
  }

  .apd-hero-block__bar {
    padding: 20px 16px;
  }

  .apd-hero-block__btn {
    width: 100%;
    max-width: 320px;
  }
}
```

---

#### INSPECTOR CONTROLS (panel lateral del editor Gutenberg)

```
PanelBody "Contenido"
  ├── TextareaControl  → titulo
  ├── TextareaControl  → subtitulo
  └── TextareaControl  → parrafo

PanelBody "Imagen / Video de fondo"
  ├── SelectControl    → bgMediaType  ["image", "video"]
  ├── TextControl      → bgMediaUrl   (URL de la imagen o el .mp4)
  └── RangeControl     → overlayOpacity (min:0, max:100, step:5)
      Label: "Opacidad del overlay"

PanelBody "Logo decorativo (PNG)"
  └── TextControl      → logoDecorativoUrl
      Help: "URL del PNG 'A pecho descubierto'. Se muestra a la derecha en desktop."

PanelBody "Botón CTA"
  ├── TextControl      → btnLabel
  ├── TextControl      → btnUrl
  └── ColorPicker      → barraColor
      Label: "Color de la barra inferior"
```

> Nota: todos los campos son opcionales. Sin `bgMediaUrl` el bloque muestra
> fondo negro. Sin `logoDecorativoUrl` la columna derecha queda vacía.
> El bloque funciona correctamente con solo título + subtítulo + botón.

---

**Criterio de aceptación Tarea 1:**

- [ ] Plugin aparece en la lista de plugins de WP y se puede activar sin errores
- [ ] Categoría "APD Bloques" aparece en el insertor de Gutenberg
- [ ] Bloque "APD Hero" aparece en la categoría y se puede insertar
- [ ] InspectorControls muestran todos los paneles descritos arriba
- [ ] Con `bgMediaType = "image"` → renderiza `div` con `background-image`
- [ ] Con `bgMediaType = "video"` → renderiza `<video autoplay muted loop>`
- [ ] El slider `overlayOpacity` cambia visualmente el oscurecimiento del fondo
- [ ] El PNG decorativo aparece a la derecha en desktop y arriba en mobile
- [ ] La barra inferior con el botón CTA es una zona separada del fondo media
- [ ] Tipografía: H1 700 clamp, subtítulo 700 24px, párrafo 500 16px
- [ ] Responsive: en mobile todo apilado, deco arriba, texto centrado

---

### TAREA 2 — Bloque Estadísticas + ACF Field Group

**Objetivo:** Bloque de estadísticas con datos editables desde ACF PRO.

**Archivos a crear:**

```
includes/acf-field-group.php
blocks/stats/block.json
blocks/stats/render.php
blocks/stats/style.css
blocks/stats/editor.css
```

**Actualizar:**

```
includes/register-blocks.php     ← añadir registro del bloque stats
```

**Especificaciones del bloque Stats:**

`block.json`:

```json
{
  "name": "apd-nikocrow-blocks/stats",
  "title": "APD Estadísticas",
  "description": "Muestra las estadísticas de campaña editables desde ACF.",
  "category": "apd-bloques",
  "icon": "chart-bar",
  "keywords": ["stats", "estadísticas", "datos", "acf"],
  "supports": {
    "align": ["full", "wide"],
    "html": false
  },
  "attributes": {
    "titulo_seccion": {
      "type": "string",
      "default": "El impacto en cifras"
    }
  },
  "example": {},
  "textdomain": "apd-nikocrow-blocks",
  "render": "file:./render.php"
}
```

`render.php`:

```php
// 1. Leer datos de ACF: get_field('estadisticas')
// 2. Si no hay datos → mostrar fallback hardcodeado (los 3 datos originales)
// 3. Renderizar grid de tarjetas:
//    <section class="apd-stats apd-stats-block">
//      <div class="apd-container">
//        <div class="apd-stats__grid">
//          foreach $stats:
//            <div class="apd-stats__card" style="border-top-color: {color_acento}">
//              <p class="apd-stats__number" style="color: {color_acento}">{numero}</p>
//              <p class="apd-stats__desc">{descripcion}</p>
//            </div>
//        </div>
//      </div>
//    </section>
```

**ACF Field Group (`includes/acf-field-group.php`):**

```php
// acf_add_local_field_group([
//   'key'      => 'group_apd_estadisticas',
//   'title'    => 'Estadísticas de Campaña',
//   'location' => [[ ['param'=>'block', 'operator'=>'==', 'value'=>'acf/apd-stats'] ]],
//   'fields'   => [
//     repeater 'estadisticas' con subcampos:
//       - numero        (text)
//       - descripcion   (textarea)
//       - color_acento  (color_picker, default #D50032)
//   ]
// ])
```

**Criterio de aceptación Tarea 2:**

- [ ] Bloque "APD Estadísticas" aparece en el insertor
- [ ] Al insertar el bloque, aparece el Field Group de ACF en el panel lateral
- [ ] Datos ingresados en ACF se reflejan en el frontend sin recargar el template
- [ ] Si no hay datos ACF → muestra los datos de fallback
- [ ] El color_acento aplica correctamente en border-top y en el número
- [ ] Tres columnas en desktop, una columna en mobile

---

### TAREA 3 — Bloque CTA + README final

**Objetivo:** Bloque CTA secundario y documentación completa de entrega.

**Archivos a crear:**

```
blocks/cta/block.json
blocks/cta/render.php
blocks/cta/style.css
blocks/cta/editor.css
README.md                        ← Entregable final con Ejercicio 3
```

**Actualizar:**

```
includes/register-blocks.php     ← añadir registro del bloque cta
```

**Especificaciones del bloque CTA:**

`block.json`:

```json
{
  "name": "apd-nikocrow-blocks/cta",
  "title": "APD CTA",
  "description": "Sección de cierre con llamada a la acción sobre fondo primario.",
  "category": "apd-bloques",
  "icon": "megaphone",
  "keywords": ["cta", "llamada", "acción", "dona", "apd"],
  "supports": {
    "align": ["full", "wide"],
    "html": false,
    "color": { "background": true }
  },
  "attributes": {
    "titulo": { "type": "string", "default": "Ayúdanos a visibilizar" },
    "texto": {
      "type": "string",
      "default": "Tu donación permite que más familias reciban apoyo, investigación y acompañamiento."
    },
    "btnLabel": { "type": "string", "default": "Dona ahora" },
    "btnUrl": { "type": "string", "default": "#dona" },
    "bgColor": { "type": "string", "default": "#D50032" }
  },
  "example": {
    "attributes": {
      "titulo": "Ayúdanos a visibilizar",
      "texto": "Tu donación marca la diferencia."
    }
  },
  "textdomain": "apd-nikocrow-blocks",
  "render": "file:./render.php"
}
```

`render.php`:

```php
// <section class="apd-cta apd-cta-block" style="background-color: {bgColor}">
//   <div class="apd-container">
//     <div class="apd-cta__inner">
//       <h2 class="apd-cta__title">{titulo}</h2>
//       <p class="apd-cta__text">{texto}</p>
//       <a href="{btnUrl}" class="apd-btn apd-btn--white">{btnLabel}</a>
//     </div>
//   </div>
// </section>
```

**README.md — contenido requerido:**

```
1. Descripción del enfoque técnico
   - Por qué plugin (no functions.php)
   - Por qué server-side rendering (render.php, no JS save)
   - Cómo se relaciona el plugin con el theme

2. Instrucciones de uso
   - Activar plugin
   - Crear página con template Landing APD
   - Insertar bloques en orden: Hero → Stats → CTA
   - Configurar ACF en el bloque Stats

3. Ejercicio 3 — Diagnóstico: Cover block + LiteSpeed Cache + Pressable
   Estructura:
   a) Hipótesis ordenadas por probabilidad
   b) Pasos de verificación (sesión autenticada vs anónima)
   c) CSS inline vs externo: por qué el Cover block usa inline style
   d) Exclusiones de caché en LiteSpeed
   e) Comportamiento específico de Pressable (CDN, edge cache)
   f) Resolución paso a paso

4. Notas: qué haría diferente con más tiempo
```

**Criterio de aceptación Tarea 3:**

- [ ] Bloque "APD CTA" aparece en el insertor y funciona
- [ ] bgColor aplica como fondo de la sección
- [ ] Botón usa clase .apd-btn--white (texto primario sobre fondo blanco)
- [ ] README responde el Ejercicio 3 con los 4 puntos requeridos por el enunciado
- [ ] Los tres bloques juntos en la landing reproducen la estructura de referencia

---

## 6. CONVENCIONES DE CÓDIGO

```
PHP:     PSR-12, definido('ABSPATH') || exit en cada archivo
JS:      ES6+, @wordpress/scripts si se necesita build
CSS:     BEM, variables CSS del theme como fallback con valor propio
Prefijo: apd_ para funciones, apd-nikocrow-blocks/ para slugs de bloques
Nonces:  obligatorio en cualquier operación de guardado
i18n:    __() / _e() con text domain 'apd-nikocrow-blocks'
```

---

## 7. DEPENDENCIAS

```
WordPress:    >= 6.4
PHP:          >= 8.0
ACF PRO:      >= 6.0    (requerido para bloque Stats)
Theme:        apd-nikocrow (opcional, hay fallback de estilos)
```

Verificación en el bootstrap del plugin:

```php
// Si ACF no está activo → aviso admin en el bloque Stats
// Los bloques Hero y CTA funcionan sin ACF
```

---

## 8. ORDEN DE EJECUCIÓN EN CLAUDE CODE

```
TAREA 1:  apd-nikocrow-blocks.php
          includes/block-category.php
          includes/register-blocks.php
          blocks/hero/block.json
          blocks/hero/render.php
          blocks/hero/style.css
          blocks/hero/editor.css

TAREA 2:  includes/acf-field-group.php
          blocks/stats/block.json
          blocks/stats/render.php
          blocks/stats/style.css
          blocks/stats/editor.css
          → actualizar includes/register-blocks.php

TAREA 3:  blocks/cta/block.json
          blocks/cta/render.php
          blocks/cta/style.css
          blocks/cta/editor.css
          README.md
          → actualizar includes/register-blocks.php
```
