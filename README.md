# NOVA BISTRO · Proyecto de demostración

Sitio web premium para un restaurante **ficticio** ubicado en Acapulco, Guerrero.
Desarrollado por **VAVYQEN** como proyecto de demostración para portafolio.

> Todos los datos (nombre del restaurante, dirección, historia, platillos, precios, teléfono y correo)
> son ficticios. No corresponden a un negocio real.

---

## Características

- **Diseño** con paleta negro carbón `#111111`, dorado `#C6A66B` y marfil `#F7F3EB`, tipografía serif para títulos.
- **Siete secciones**: Inicio, Nosotros, Menú digital, Galería, Reservaciones, Ubicación y horarios, Contacto.
- **Navegación** fija con menú móvil accesible (`aria-expanded`, cierre con `Esc`, enlace activo según la sección).
- **Menú digital** con filtros por categoría.
- **Galería** con visor a pantalla completa (elemento `<dialog>` nativo), navegación con botones y flechas del teclado.
- **Formulario de reservaciones** con validaciones en tiempo real y al enviar:
  nombre, teléfono de 10 dígitos, fecha (no pasada, no lunes, máximo 90 días), hora de la lista, número de personas (1–12) y notas.
- **WhatsApp**: enlaces prellenados con un número de **demostración** (ficticio).
- **Mapa ilustrativo** con marcador claramente señalado como ubicación ficticia.
- **Animaciones sutiles** que respetan `prefers-reduced-motion`.
- **Responsive** para celular, tablet y computadora.
- **Accesibilidad**: enlace para saltar al contenido, etiquetas asociadas, mensajes de error con `aria-live`, foco visible, texto alternativo en imágenes.

## Tecnologías

- HTML5 semántico
- CSS3 (variables, Grid, Flexbox, `clamp()`, `aspect-ratio`)
- JavaScript vanilla (ES2018+, sin frameworks ni dependencias de compilación)
- SVG para ilustraciones, galería y mapa
- Google Fonts (Cormorant Garamond y Montserrat). Requiere conexión a internet para cargar las fuentes; si no hay conexión, se usan tipografías de respaldo.

## Estructura de archivos

```
nova-bistro/
├── index.html          # Estructura y secciones
├── README.md           # Este archivo
├── assets/
│   ├── favicon.svg     # Ícono del sitio
│   ├── hero.svg        # Imagen principal (ilustración)
│   ├── gallery-1.svg … gallery-6.svg   # Imágenes de la galería
│   └── mapa.svg        # Mapa ilustrativo con ubicación ficticia
├── css/
│   └── styles.css      # Estilos, variables, responsive y animaciones
└── js/
    └── main.js         # Navegación, menú, galería, formulario y WhatsApp
```

## Cómo ejecutar el proyecto

No requiere instalación, compilación ni servidor.

**Opción 1 · Abrir directamente**
1. Descarga o copia la carpeta `nova-bistro/`.
2. Haz doble clic en `index.html`.

**Opción 2 · Servidor local (recomendado)**
Algunos navegadores restringen ciertas funciones al abrir archivos locales. Con Python instalado:

```bash
cd nova-bistro
python3 -m http.server 8080
```

Después abre **http://localhost:8080** en tu navegador.

Con Node.js también puedes usar:

```bash
npx serve nova-bistro
```

## Cómo verificar las funcionalidades

1. **Menú móvil**: reduce la ventana a menos de 880 px y pulsa el ícono de tres líneas.
2. **Filtros del menú**: pulsa cada categoría y verifica que solo aparezcan sus platillos.
3. **Galería**: pulsa una imagen, usa las flechas `←` `→` o los botones, y cierra con `Esc`.
4. **Formulario**:
   - Deja campos vacíos y pulsa *Revisar solicitud*: aparecen los mensajes de error.
   - Elige un lunes en el calendario: el sistema lo rechaza.
   - Escribe un teléfono con letras o con menos de 10 dígitos: se muestra el error.
   - Con todos los datos válidos aparece el resumen y el botón *Enviar por WhatsApp*.
5. **WhatsApp**: los botones abren `wa.me` con el mensaje ya escrito.

## Personalización

| Qué cambiar | Dónde |
|---|---|
| Número de WhatsApp | `js/main.js` → `CONFIG.whatsappNumero` (formato `521` + lada + número, sin `+`, espacios ni guiones) |
| Horario de reservaciones | `js/main.js` → `CONFIG.horaInicio`, `CONFIG.horaFin`, `CONFIG.intervaloMinutos`, `CONFIG.diaCerrado` |
| Máximo de personas | `js/main.js` → `CONFIG.maxPersonas` |
| Colores | `css/styles.css` → variables en `:root` |
| Platillos y precios | `index.html` → sección `#menu` (cada `<li>` lleva `data-category`) |
| Textos e historia | `index.html` → secciones `#nosotros`, `#ubicacion`, `#contacto` |
| Fotos de la galería | Reemplaza `assets/gallery-*.svg` por JPG o WebP con la misma proporción 4:3 y actualiza `alt` |

Para agregar una categoría nueva al menú, añade un botón con `data-filter="nueva"` y pon `data-category="nueva"` a los platillos correspondientes.

## Límites de esta demostración

- **No hay backend**: las reservaciones no se guardan ni se envían a ningún servidor. Al validar, el sistema muestra un resumen y abre WhatsApp con el mensaje escrito; el envío final lo hace la persona usuaria.
- **No hay pagos, cuentas de usuario ni integraciones externas** más allá de los enlaces de WhatsApp y las fuentes de Google.
- **El mapa es ilustrativo**: no usa cartografía real ni servicios de mapas.
- **Imágenes**: son ilustraciones vectoriales creadas para el proyecto.

## Compatibilidad

Probado conceptualmente en versiones recientes de Chrome, Edge, Firefox y Safari. Requiere soporte de `<dialog>`, `IntersectionObserver` y `aspect-ratio`.

## Próximos pasos sugeridos (si se convierte en proyecto real)

- Conectar el formulario a un backend o servicio de reservaciones.
- Reemplazar el número de demostración y los datos ficticios.
- Sustituir las ilustraciones por fotografía profesional optimizada (WebP / AVIF).
- Agregar un mapa real (por ejemplo, con OpenStreetMap) y un *analytics* con consentimiento del usuario.

---

**VAVYQEN** · Desarrollo digital · Proyecto de demostración
