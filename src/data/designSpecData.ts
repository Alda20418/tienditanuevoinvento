export type MobileScreenId =
  | 'dashboard'
  | 'inventory'
  | 'qr'
  | 'camera-sale'
  | 'calendar'
  | 'settings'
  | 'add-product'
  | 'fiados';

export type PlatformOS = 'ios' | 'android';

export interface FigmaScreenSpec {
  id: MobileScreenId;
  code: string;
  title: string;
  figmaFrameName: string;
  iosSize: string;
  androidSize: string;
  purpose: string;
  primaryTrigger: string;
  keyElements: string[];
  edgeCases: string[];
}

export const SCREEN_SPECS: FigmaScreenSpec[] = [
  {
    id: 'dashboard',
    code: '01',
    title: 'Inicio (Dashboard)',
    figmaFrameName: '01_Dashboard_Principal',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Ofrecer lectura inmediata de la salud del negocio en menos de 3 segundos y disparar el flujo de venta o alta por cámara con un solo toque en la zona natural del pulgar.',
    primaryTrigger: 'CTA flotante o integrado inferior: Vender con cámara',
    keyElements: [
      'Resumen de ventas del día con comparativa porcentual y desglose contado vs. fiado',
      'Lista corta de los 4 productos más vendidos hoy con barra de proporción relativa',
      'Tarjetas de recomendaciones accionables: reposición urgente y recordatorio de cobro',
      'Acceso directo a Cobrar fiado y Escanear libreta sin navegar por menús profundos',
    ],
    edgeCases: [
      'Estado vacío (primer día): muestra guía de 3 pasos para escanear libreta o primer producto',
      'Modo sin conexión: mantiene lectura local y señala sincronización pendiente sin bloquear ventas',
    ],
  },
  {
    id: 'add-product',
    code: '02',
    title: 'Agregar Productos',
    figmaFrameName: '02_Agregar_Camara_Libreta_Manual',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Unificar en una sola pantalla con selector superior de 3 modos el alta visual por cámara, la digitalización masiva desde una libreta de papel y el formulario manual de respaldo.',
    primaryTrigger: 'Selector segmentado: Cámara · Libreta de papel · Manual',
    keyElements: [
      'Modo Cámara: visor a pantalla completa con marco guía, lectura de código/etiqueta y tarjeta emergente editable',
      'Modo Libreta de papel: captura de hoja escrita a mano + tabla editable (Producto, Cantidad, Precio) para validar antes de guardar',
      'Modo Manual: campos mínimos obligatorios (Nombre, Precio venta, Existencia) alcanzables con una mano',
    ],
    edgeCases: [
      'Letra poco legible en libreta: resalta la celda en ámbar con etiqueta "Revisar" para edición rápida',
      'Producto duplicado: propone sumar existencias al registro existente en lugar de crear duplicados',
    ],
  },
  {
    id: 'inventory',
    code: '03',
    title: 'Inventario (Consultas)',
    figmaFrameName: '03_Inventario_Consulta',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Permitir consultar precios, márgenes y existencias en segundos mientras se atiende en mostrador, combinando búsqueda textual, filtros de alerta y consulta instantánea por cámara.',
    primaryTrigger: 'Barra de búsqueda fija + ícono de cámara para consultar precio apuntando al producto',
    keyElements: [
      'Filtros rápidos: Todos, Stock bajo, Sin precio y Más vendidos',
      'Filas táctiles de 64 px de alto con código/categoría, existencias en fuente tabular y precio destacado',
      'Hoja inferior de detalle para ajustar precio o sumar stock sin abandonar la lista',
    ],
    edgeCases: [
      'Búsqueda sin resultados: botón inmediato "Agregar este producto con cámara o manual"',
      'Stock en cero: etiqueta explícita "Agotado" acompañada de acción directa de reposición',
    ],
  },
  {
    id: 'camera-sale',
    code: '04',
    title: 'Finanzas',
    figmaFrameName: '04_Finanzas_Resumen_Ventas',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Mostrar de forma clara cuánto se vendió en efectivo y contado, en transferencia y tarjeta, y en fiado, junto con movimientos y deudores.',
    primaryTrigger: 'Pestaña Finanzas en barra inferior',
    keyElements: [
      'Resumen directo: Efectivo / contado, Transferencia y tarjeta, y Fiado',
      'Lista de movimientos recientes y padrón de fiados',
    ],
    edgeCases: [
      'Filtrado por forma de pago sin movimientos',
    ],
  },
  {
    id: 'fiados',
    code: '05',
    title: 'Fiados',
    figmaFrameName: '05_Fiados_Clientes_Abonos',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Sustituir la libreta física de deudores con un padrón claro de personas, saldos actualizados al instante, abonos parciales y registro de nuevos clientes con foto o teléfono.',
    primaryTrigger: 'Subpestaña Fiados dentro de Ventas o recomendaciones del Inicio',
    keyElements: [
      'Encabezado con cartera total por cobrar y conteo de cuentas vencidas',
      'Formulario modal de alta de persona: Nombre completo, Apodo/Referencia, Teléfono, Límite sugerido y Foto',
    ],
    edgeCases: [
      'Cliente supera límite de crédito: aviso preventivo en ámbar al intentar fiar una nueva venta',
    ],
  },
  {
    id: 'qr',
    code: '06',
    title: 'QR (CoDi)',
    figmaFrameName: '06_QR_CoDi',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Botón central destacado para que el negocio añada y muestre su código QR de CoDi y reciba pagos directos.',
    primaryTrigger: 'Botón central QR elevado en barra inferior',
    keyElements: [
      'Visor del código QR de CoDi del negocio listo para cobrar',
      'Opción para añadir, subir o cambiar el QR de CoDi de la tienda',
    ],
    edgeCases: [
      'Sin QR configurado: muestra invitación directa para añadir el QR de CoDi',
    ],
  },
  {
    id: 'calendar',
    code: '07',
    title: 'Calendario',
    figmaFrameName: '07_Calendario_Eventos',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Organizar citas con proveedores, recordatorios de cobro, días festivos locales y feriados oficiales.',
    primaryTrigger: 'Pestaña Calendario en barra inferior',
    keyElements: [
      'Vista mensual interactiva con filtros por Citas, Recordatorios, Días festivos y Feriados',
      'Botón + Agregar evento con formulario rápido',
    ],
    edgeCases: [
      'Día feriado: resalta aviso de horario especial en la vista del día',
    ],
  },
  {
    id: 'settings',
    code: '08',
    title: 'Configuración',
    figmaFrameName: '08_Configuracion_Tienda',
    iosSize: '390 × 844 pt',
    androidSize: '360 × 800 dp',
    purpose:
      'Administrar datos de la tienda, reglas de escaneo de cámara/libreta y límites predeterminados para fiados.',
    primaryTrigger: 'Burbuja de perfil en cinta superior izquierda',
    keyElements: [
      'Perfil del comercio y moneda',
      'Preferencias de cámara, OCR de libreta y alertas de stock bajo',
    ],
    edgeCases: [
      'Modo sin internet: muestra estado de respaldo local pendiente',
    ],
  },
];

export const COLOR_TOKENS = [
  {
    role: '60% · Lienzo principal',
    token: 'bg/canvas',
    hex: '#F7F7F5',
    usage: 'Fondo base de pantallas de lectura (Dashboard, Inventario, Fiados). Reduce fatiga visual bajo luz de tienda.',
  },
  {
    role: '30% · Superficie tarjeta',
    token: 'bg/surface',
    hex: '#FFFFFF',
    usage: 'Tarjetas de métricas, filas de inventario y hojas inferiores (Bottom Sheets) con borde hairline 1px.',
  },
  {
    role: '30% · Superficie visor oscuro',
    token: 'bg/camera-hud',
    hex: '#111615',
    usage: 'Controles flotantes sobre cámara para garantizar contraste AA ≥ 4.5:1 sobre cualquier envase o mostrador.',
  },
  {
    role: '30% · Texto principal',
    token: 'text/primary',
    hex: '#111827',
    usage: 'Títulos, precios en tabla, nombres de producto y saldos de clientes.',
  },
  {
    role: '30% · Texto secundario',
    token: 'text/muted',
    hex: '#525E6B',
    usage: 'Unidades, fechas de último abono, categorías y subtítulos informativos.',
  },
  {
    role: '10% · Acento primario',
    token: 'accent/brand',
    hex: '#0F766E',
    usage: 'Botón principal de cobro, pestaña activa, confirmaciones de guardado y obturador de cámara.',
  },
  {
    role: 'Semántico · Alerta stock',
    token: 'status/warning',
    hex: '#B45309',
    usage: 'Stock bajo o celda de libreta OCR que requiere revisión humana. Siempre acompañado de texto explícito.',
  },
  {
    role: 'Semántico · Saldo vencido',
    token: 'status/danger',
    hex: '#B91C1C',
    usage: 'Fiados con retraso mayor a 15 días o productos agotados. Acompañado de etiqueta textual.',
  },
];

export const TYPE_SCALE_TOKENS = [
  {
    name: 'Display / Total Caja',
    figmaStyle: 'Display / 28 Bold',
    font: 'Plus Jakarta Sans',
    size: '28 px · LH 34 px',
    tracking: '-0.02em · Tabular',
    usage: 'Total vendido del día, total a cobrar en venta por cámara y monto total de cartera fiada.',
  },
  {
    name: 'Title / Encabezado Pantalla',
    figmaStyle: 'Heading / 20 SemiBold',
    font: 'Plus Jakarta Sans',
    size: '20 px · LH 26 px',
    tracking: '-0.015em',
    usage: 'Títulos de pantalla en iOS Large Title compacto o Top App Bar en Android.',
  },
  {
    name: 'Section / Subtítulo',
    figmaStyle: 'Title / 15 SemiBold',
    font: 'Plus Jakarta Sans',
    size: '15 px · LH 20 px',
    tracking: '-0.01em',
    usage: 'Encabezados de bloques (Productos más vendidos, Recomendaciones, Lista de precios).',
  },
  {
    name: 'Body / Ítem de Lista',
    figmaStyle: 'Body / 15 Regular',
    font: 'DM Sans',
    size: '15 px · LH 21 px',
    tracking: '0em',
    usage: 'Nombre de producto en inventario, cliente fiado y cuerpo de recomendaciones.',
  },
  {
    name: 'Numeric / Precios y Stock',
    figmaStyle: 'Mono / 14 Medium',
    font: 'JetBrains Mono',
    size: '14 px · LH 18 px',
    tracking: '0em · Tabular',
    usage: 'Precios unitarios, subtotales, existencias y conteo de unidades en tabla de libreta OCR.',
  },
  {
    name: 'Caption / Metadatos',
    figmaStyle: 'Caption / 12 Medium',
    font: 'DM Sans',
    size: '12 px · LH 16 px',
    tracking: '0.01em',
    usage: 'Separadores de texto limpio (SKU · Stock · Margen), etiquetas de barra inferior.',
  },
];

export const FIGMA_PAGES_STRUCTURE = [
  {
    page: '00 · Portada y Guía del Proyecto',
    frames: ['Portada_Spec', 'Mapa_Arquitectura_Flujos', 'Reglas_Android_vs_iOS'],
  },
  {
    page: '01 · Design System & Variables',
    frames: ['Tokens_Color_60_30_10', 'Tokens_Tipografia_Tabular', 'Componentes_Base_Botones_Inputs', 'Componentes_BottomSheet_TabBar'],
  },
  {
    page: '02 · Flujos iOS (390 × 844 pt)',
    frames: [
      'iOS_01_Dashboard',
      'iOS_02A_Agregar_Camara',
      'iOS_02B_Agregar_Libreta_OCR',
      'iOS_02C_Agregar_Manual',
      'iOS_03_Inventario_Consulta',
      'iOS_04A_Venta_Foto_Mostrador',
      'iOS_04B_Venta_Lista_Precios',
      'iOS_05A_Fiados_Lista',
      'iOS_05B_Fiados_Agregar_Persona',
    ],
  },
  {
    page: '03 · Flujos Android M3 (360 × 800 dp)',
    frames: [
      'AND_01_Dashboard',
      'AND_02A_Agregar_Camara',
      'AND_02B_Agregar_Libreta_OCR',
      'AND_02C_Agregar_Manual',
      'AND_03_Inventario_Consulta',
      'AND_04A_Venta_Foto_Mostrador',
      'AND_04B_Venta_Lista_Precios',
      'AND_05A_Fiados_Lista',
      'AND_05B_Fiados_Agregar_Persona',
    ],
  },
  {
    page: '04 · Prototipo Interactivo y Casos Límite',
    frames: ['Estado_Vacio_Primer_Uso', 'Estado_Offline_Cola_Local', 'Alerta_Stock_Bajo', 'Confirmacion_Fiado_Limite'],
  },
];

export const FULL_DESIGN_DOC_MARKDOWN = `# Documento de Diseño UI/UX para Figma — TiendaVisión (Android & iOS)

## 1. Propósito y Principio Rector
Aplicación móvil de gestión de inventario, ventas rápidas y control de fiados orientada a comercios de barrio y tiendas minoristas.
**Principio rector:** *"Cámara primero, papel digitalizado y cero fricción en mostrador"*.
El usuario atiende de pie y frecuentemente con una sola mano; por ello, toda acción principal (vender, agregar productos o consultar existencias) se resuelve en un máximo de 2 toques dentro de la zona natural del pulgar (40% inferior de la pantalla).

---

## 2. Arquitectura de Información y Navegación
La navegación principal se ancla en una barra inferior fija (Bottom Navigation) con **4 destinos principales** + acceso inmediato a cámara:

1. **Inicio (Dashboard)** — Ventas del día, productos más vendidos, recomendaciones de reposición/cobranza y botón directo a venta por cámara.
2. **Vender (Cámara POS)** — Captura fotográfica de uno o varios productos en mostrador, generación automática de lista de precios editable y cobro (Contado, Transferencia o Fiado).
3. **Inventario** — Consulta rápida de productos, filtros de stock bajo, ficha editable y botón directo "+ Agregar" (Cámara / Libreta de papel / Manual).
4. **Fiados** — Padrón de personas con saldo pendiente, botón "+ Agregar persona", historial de abonos y recordatorios.

**Regla de ergonomía móvil:** La suma de barra superior + barra inferior fija nunca supera el **15% de la altura total de la pantalla** para dejar ≥ 85% libre al visor de cámara o listas operativas.

---

## 3. Especificación de Pantallas Clave

### 01. Inicio (Dashboard Principal)
- **Bloque 1 · Resumen de Caja del Día:** Total vendido hoy (en tipografía tabular), comparativa frente a ayer, desglose Contado vs. Fiado.
- **Bloque 2 · CTA Principal:** Botón de ancho completo (48–52 px de alto) \`Vender con cámara\` + acceso secundario \`Agregar productos\`.
- **Bloque 3 · Productos más vendidos:** Top 4 artículos del día/semana con barra visual proporcional, unidades vendidas e ingreso generado.
- **Bloque 4 · Recomendaciones accionables:** Tarjetas breves con botón directo (ej. *"Leche Entera tiene 3 unidades restantes → Reponer"* o *"Carlos Mendoza lleva 18 días con saldo → Enviar recordatorio"*).

### 02. Agregar Productos (Cámara · Libreta de Papel · Manual)
Un selector segmentado superior permite alternar sin perder contexto entre los 3 métodos de carga:
- **A) Cámara en vivo:** Visor a pantalla completa con marco guía. Detecta envase, etiqueta de precio o código de barras y despliega una hoja inferior (Bottom Sheet) con Nombre, Precio sugerido y Cantidad detectada para confirmar en 1 toque.
- **B) Digitalizar libreta de papel:** Permite fotografiar una página escrita a mano (inventario previo en cuaderno). Convierte los renglones mediante OCR en una **tabla de revisión editable** (Producto, Cantidad, Precio) resaltando en ámbar los renglones dudosos antes de importar en lote al inventario.
- **C) Ingreso manual:** Formulario compacto optimizado para una mano con campos esenciales (Nombre, Precio de venta, Stock inicial, Costo opcional y Categoría) + buscador para sumar stock a productos ya registrados.

### 03. Inventario (Consultas de Productos)
- Barra de búsqueda persistente arriba con doble disparador: teclado y cámara (apuntar al producto para ver su precio al instante).
- Filtros segmentados: \`Todos\`, \`Stock bajo\`, \`Agotados\`, \`Sin precio\`.
- Lista de filas de 64 px de altura mínima: Nombre del producto, metadatos limpios (\`SKU · Categoría · Existencia\`), y precio de venta alineado a la derecha en fuente monoespaciada tabular.
- Al tocar una fila se abre un Bottom Sheet para editar precio o ajustar stock rápidamente.

### 04. Ventas por Cámara (Foto → Lista de Precios)
- **Paso 1 (Captura):** El tendero toma una foto al conjunto de productos sobre el mostrador (también permite agregar artículos adicionales si alguno quedó oculto).
- **Paso 2 (Lista de precios automática):** La pantalla divide la vista: arriba miniatura de la foto con marcadores numerados; abajo la **Lista de Precios** editable con cada producto detectado, precio unitario, selector \`- 1 +\` y subtotal.
- **Paso 3 (Cobro):** Totales grandes y legibles + 3 botones de cierre: \`Contado\`, \`Transferencia\` y \`Fiado\` (este último abre el selector rápido de persona o permite crear una persona nueva en el momento).

### 05. Fiados (Agregar Personas y Control de Saldos)
- Resumen superior: Total por cobrar hoy y número de clientes con saldo activo.
- Botón prominente \`+ Agregar persona\`: abre hoja modal con Nombre completo, Apodo/Referencia, Teléfono (WhatsApp), Límite de crédito sugerido y Foto opcional de referencia.
- Lista de clientes ordenada por antigüedad o monto: Nombre, último movimiento, saldo pendiente en tabular y acción rápida \`Registrar abono\`.

---

## 4. Adaptación Android (Material 3) vs. iOS (Apple HIG)

| Aspecto | iOS (Apple HIG) | Android (Material Design 3) |
| :--- | :--- | :--- |
| **Artboard base en Figma** | \`390 × 844 pt\` (iPhone 14/15/16) | \`360 × 800 dp\` (Referencia Android) |
| **Safe Areas** | Top \`59 pt\` (Dynamic Island) · Bottom \`34 pt\` | Top \`24–32 dp\` (Status bar) · Bottom \`16–24 dp\` |
| **Tipografía nativa / web** | SF Pro / Plus Jakarta Sans + JetBrains Mono | Roboto / Plus Jakarta Sans + JetBrains Mono |
| **Navegación inferior** | Tab Bar translúcido (\`49 pt\` + safe area), icono + label | Navigation Bar (\`80 dp\`) con indicador cápsula en icono activo |
| **Hojas modales** | Sheet con grabber superior \`36×5 pt\` y radio \`24 pt\` | Modal Bottom Sheet con drag handle \`32×4 dp\` y radio \`28 dp\` |
| **Targets táctiles mínimos** | \`44 × 44 pt\` | \`48 × 48 dp\` |

---

## 5. Tokens de Diseño para Figma (Variables)
- **Paleta 60-30-10:**
  - \`bg/canvas\`: \`#F7F7F5\` (60% fondo neutro cálido de baja fatiga)
  - \`bg/surface\`: \`#FFFFFF\` (30% tarjetas y hojas)
  - \`bg/camera-hud\`: \`#111615\` (30% controles sobre cámara)
  - \`text/primary\`: \`#111827\`
  - \`text/muted\`: \`#525E6B\`
  - \`accent/brand\`: \`#0F766E\` (10% acción principal / cámara / cobro)
  - \`status/warning\`: \`#B45309\` (stock bajo / revisión OCR)
  - \`status/danger\`: \`#B91C1C\` (saldo vencido / agotado)
- **Grid Móvil:** 4 columnas, margen lateral \`16 px\`, medianil (gutter) \`12 px\`, escala base de espaciado \`4 px / 8 px\`.
- **Radios:** Botones \`12 px\`, Tarjetas \`16 px\`, Hojas modales \`24 px\`.
`;
