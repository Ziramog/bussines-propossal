# Wolfim Proposal Editor — Architecture

## Overview

El editor permite crear propuestas comerciales personalizadas para diferentes clientes. Usa un archivo de configuración JSON para almacenar los datos y genera HTML completo para cada propuesta.

---

## Files

```
editor.html           → Editor visual con UI, preview y controles
config.json          → Configuración de datos (cliente, precios, features, etc.)
Propuesta_Farias_final.html → HTML generado (ejemplo final)
generate-pdf.js      → Script Puppeteer para exportar PDF
generate-png.js      → Script Puppeteer para screenshot PNG
```

---

## Architecture

### Config Structure (config.json)

```json
{
  "meta": { "nombre", "fecha" },
  "header": { "logo", "tagline" },
  "hero": { "tag", "titulo", "subtitulo", "cliente", "ubicacion", "entrega" },
  "diagnostico": {
    "titulo", "intro",
    "cards": [{ "numero", "problema", "descripcion", "visible" }],
    "highlight": { "texto", "subtexto" }
  },
  "solucion": {
    "titulo", "subtitulo", "numero", "intro", "tech",
    "features": [{ "titulo", "descripcion", "icono", "visible" }]
  },
  "precios": {
    "sitio": { "label", "titulo", "descripcion", "precio", "nota", "items" },
    "mantenimiento": { ... },
    "googleAds": { ... }
  },
  "entrega": { "titulo", "intro", "items" },
  "pasos": { "titulo", "intro", "items" },
  "cta": { "tag", "titulo", "linea1", "linea2", "whatsapp", "boton" },
  "footer": { "logo", "meta" }
}
```

### editor.html Structure

```
┌─────────────────────────────────────────────────────────────┐
│ Sidebar (380px)              │ Preview (iframe)            │
│                              │                            │
│ ┌──────────────────────────┐ │ ┌────────────────────────┐  │
│ │ Cliente                  │ │ │                        │  │
│ │ ┌────────────────────┐  │ │ │  [Live Preview]       │  │
│ │ │ Cliente            │  │ │ │                        │  │
│ │ │ Ubicación          │  │ │ │  Se genera con         │  │
│ │ │ Entrega (dropdown) │  │ │ │  generateHTML(config) │  │
│ │ └────────────────────┘  │ │ │                        │  │
│ └──────────────────────────┘ │ └────────────────────────┘  │
│                              │                            │
│ ┌──────────────────────────┐ │                            │
│ │ Hero                     │ │                            │
│ │ ┌────────────────────┐  │ │                            │
│ │ │ Título (dropdown)  │  │ │                            │
│ │ │ Subtítulo(dropdown)│  │ │                            │
│ │ └────────────────────┘  │ │                            │
│ └──────────────────────────┘ │                            │
│                              │                            │
│ ┌──────────────────────────┐ │                            │
│ │ Diagnóstico (checkboxes) │ │                            │
│ │ ☑ 01 Template genérico   │ │                            │
│ │ ☑ 02 Cero adaptación     │ │                            │
│ │ ☐ 03 Sin fotos...        │ │                            │
│ └──────────────────────────┘ │                            │
│                              │                            │
│ ┌──────────────────────────┐ │                            │
│ │ Features (checkboxes)    │ │                            │
│ │ ☑ Identidad visual       │ │                            │
│ │ ☑ Hero con video        │ │                            │
│ └──────────────────────────┘ │                            │
│                              │                            │
│ ┌──────────────────────────┐ │                            │
│ │ Precios                  │ │                            │
│ │ ┌────────────────────┐  │ │                            │
│ │ │ Precio Sitio       │  │ │                            │
│ │ │ Precio Mantenimiento│  │ │                            │
│ │ │ Google Ads (show/hide)│ │                           │
│ │ └────────────────────┘  │ │                            │
│ └──────────────────────────┘ │                            │
│                              │                            │
│ ┌──────────────────────────┐ │                            │
│ │ CTA Final                │ │                            │
│ │ ┌────────────────────┐  │ │                            │
│ │ │ Título (dropdown)  │  │ │                            │
│ │ │ WhatsApp           │  │ │                            │
│ │ └────────────────────┘  │ │                            │
│ └──────────────────────────┘ │                            │
│                              │                            │
│ [ Ver Preview ]              │                            │
│ [ 💾 Guardar ] [ 📂 Abrir ]  │                            │
│ [ 📄 Export PDF ] [ 🌐 Export HTML ] │                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐
│ config.json │ ←──→ │ editor.js    │ ←──→ │ preview iframe  │
└─────────────┘      │ (browser)    │      │ (srcdoc HTML)   │
                     └──────────────┘      └─────────────────┘
                           │
                           ↓
                     ┌─────────────┐
                     │ generateHTML│
                     │ (template)  │
                     └─────────────┘
```

1. **Load**: `editor.html` carga `config.json` via fetch
2. **Populate**: Los campos del formulario se llenan con los valores del config
3. **Edit**: El usuario modifica campos, dropdowns, checkboxes
4. **Update**: `updateAndPreview()`收集 todos los valores y actualiza `config`
5. **Generate**: `generateHTML(config)` genera el HTML completo de la propuesta
6. **Preview**: El HTML se asigna a `iframe.srcdoc` para visualización inmediata
7. **Export**: El usuario puede guardar JSON, HTML o PDF

---

## Key Functions

### In editor.html (client-side JavaScript)

| Function | Purpose |
|----------|---------|
| `init()` | Carga config al iniciar |
| `populateForm()` | Llena el formulario con valores del config |
| `setVal(id, val)` | Asigna valor a un campo del formulario |
| `getVal(id)` | Obtiene valor de un campo |
| `toggleSection(el)` | Expande/colapsa sección del sidebar |
| `toggleCard(section, i, visible)` | Muestra/oculta card de diagnóstico |
| `toggleFeature(i, visible)` | Muestra/oculta feature |
| `updateAndPreview()` | Recolecta todos los valores y genera preview |
| `generatePreviewOnly()` | Solo genera preview sin recolectar valores |
| `generateHTML(cfg)` | Genera HTML completo de la propuesta |
| `saveConfig()` | Descarga config como JSON |
| `loadConfig()` | Carga config desde archivo |
| `exportHTML()` | Descarga propuesta como HTML |
| `exportPDF()` | Genera PDF (abre diálogo imprimir) |

---

## Dropdown Options

Los dropdowns tienen opciones precargadas para cambios rápidos:

### Hero Título
- "Tu sitio debería cerrar clientes."
- "Tu sitio vende. El actual solo existe."
- "Hacemos que tu sitio venda."
- "Tu sitio es tu mejor vendedor."

### Hero Subtítulo
- "Sin fricción. Sin excusas. Solo resultados."
- "Hoy solo los pierde."
- "Diseñado para cerrar consultas."
- "Resultados que se miden en consultas."

### Entrega
- "1 semana"
- "2 semanas"
- "3 semanas"
- "4 semanas"

### Precios Sitio
- "Desde USD 250" → "Desde USD 500"

### Precios Mantenimiento
- "USD 15/mes" → "USD 40/mes"

### CTA Título
- "El sitio que tenés hoy no está generando resultados."
- "Tu competencia ya tiene un sitio que vende."
- "Es hora de que tu sitio trabaje para vos."

---

## generateHTML(cfg) — Template Structure

```javascript
function generateHTML(cfg) {
  // Filtra solo los items visibles
  const visibleCards = cfg.diagnostico?.cards?.filter(c => c.visible) || [];
  const visibleFeatures = cfg.solucion?.features?.filter(f => f.visible) || [];
  const showGoogleAds = cfg.precios?.googleAds?.visible !== false;

  return `<!DOCTYPE html>
<html lang="es">
<head>...</head>
<body>
  <header>${cfg.header.logo}...</header>
  <div class="hero">${cfg.hero.cliente}...</div>
  <section class="diag">${visibleCards.map(...)}</section>
  <section class="solucion">${visibleFeatures.map(...)}</section>
  <div class="pricing">...${showGoogleAds ? googleAdsCard : ''}</div>
  ...
</body>
</html>`;
}
```

**Nota sobre `</script>`**: El `</script>` del observer script interno se escapa con `String.fromCharCode` para evitar que el parser HTML lo interprete como cierre del script principal.

---

## CSS Architecture

```css
/* Theming via CSS Variables */
:root {
  --ink: #111210;
  --stone: #1f1f1f;
  --mist: #d4d4d4;
  --cream: #b0b0b0;
  --accent: #ffffff;
  --border: #888888;
  --dark: #1a1a1a;
  --mid: #6b6b6b;
  --red: #c0392b;
}

/* Color Palette */
-- Accent verde limón: #c4ff00
-- Verde cards: #a5d6a7
-- Verde oscuro: #2e7d32
-- Rojo diagnóstico: #c0392b
-- Fondo gris: #1a1a1a
-- Sidebar: #2a2a2a
-- Cards: #333
```

---

## How To

### Agregar nuevo dropdown
1. Agregar `<select>` en el HTML del sidebar
2. Agregar `setVal()` y `getVal()` en `populateForm()` y `updateAndPreview()`
3. Agregar opciones en el HTML

### Agregar nuevo campo de texto
1. Agregar `<input>` o `<textarea>` en el sidebar
2. Agregar la key对应的处理 en `populateForm()` y `updateAndPreview()`

### Agregar nueva sección
1. Agregar el HTML de la sección en el sidebar
2. Agregar la key en `defaultConfig`
3. Agregar el renderizado en `generateHTML()`

### Modificar colores
Editar los CSS Variables en `:root` del `generateHTML()` o en el `<style>` del editor.

---

## PDF/PNG Export

```bash
node generate-pdf.js   # Genera PDF mobile (375px width, full height)
node generate-png.js   # Genera screenshot PNG
```

Estos scripts usan Puppeteer para renderizar el HTML y capturar como PDF/PNG.

---

## Server Local (para desarrollo)

```bash
node -e "
const http = require('http');
const fs = require('fs');
const path = require('path');
const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === '/' ? '/editor.html' : req.url);
  const ext = path.extname(filePath);
  const mime = ext === '.html' ? 'text/html' : ext === '.js' ? 'application/javascript' : 'text/plain';
  res.setHeader('Content-Type', mime);
  res.end(fs.readFileSync(filePath));
});
server.listen(3456, () => console.log('http://localhost:3456'));
"
```

---

## Workflow para nueva propuesta

1. Abrir `editor.html` en el navegador (usar server local o直接将文件拖入浏览器)
2. Modificar campos: cliente, ubicación, entrega
3. Elegir título/subtítulo de las opciones pre cargadas
4. Toggle cards de diagnóstico que correspondan al cliente
5. Toggle features que se van a incluir
6. Ajustar precios si es necesario
7. Configurar CTA: título y WhatsApp
8. Click "Ver Preview" para ver el resultado
9. Click "💾 Guardar" para guardar config JSON
10. Click "🌐 Exportar HTML" para descargar el HTML final
