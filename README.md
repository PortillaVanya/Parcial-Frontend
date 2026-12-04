# SIGEDIN Académico · Clon mejorado (rol Estudiante)

Taller Final – Parte 2 · Programación Frontend · Institución Universitaria del Putumayo.
Prototipo 100 % frontend (HTML, CSS y JavaScript puros) con datos ficticios. No necesita servidor, base de datos ni instalar nada.

## Cómo abrirlo

1. Descomprime la carpeta `sigedin-clon`.
2. Haz doble clic en `index.html` (funciona en Chrome, Edge, Firefox o Safari).
3. Para ver la versión móvil: abre las herramientas de desarrollo (F12) y activa el modo dispositivo, o abre el archivo desde el celular.

> Los datos que cambies (tema, favoritas, solicitudes, inscripciones) se guardan en el navegador. Para empezar de cero: F12 → Aplicación → Almacenamiento local → borrar las claves `sigedin:*`.

## Estructura del proyecto

```
sigedin-clon/
├── index.html                  Esqueleto: barra lateral, cabecera, contenido y elementos flotantes
├── css/styles.css              Estilos, tokens de color, temas claro/oscuro y responsive
└── js/
    ├── data/mock-data.js       Datos ficticios (estudiante, asignaturas, notas, planeación, etc.)
    ├── utils.js                Escape de HTML, memoria local, iconos, insignias, estados vacío/error
    ├── ui.js                   Ventana emergente (modal) y avisos (toast)
    ├── main.js                 Navegación por hash, tema, menú móvil, notificaciones, perfil, ayuda
    └── views/
        ├── shared.js           Detalle de asignatura y paginación (compartidos)
        ├── inicio.js           Inicio: bienvenida + horario (interactividad completa)
        ├── mis-unidades.js     Mis unidades
        ├── cursos.js           Cursos
        ├── planeacion.js       Planeación
        ├── habilitaciones.js   Habilitaciones
        ├── supletorios.js      Supletorios
        ├── curso-intensivo.js  Curso intensivo
        ├── ciecyt.js           Ciecyt
        └── servicios.js        Servicios
```

## Cómo se simula el funcionamiento sin backend

- **Mock data:** `js/data/mock-data.js` guarda los datos inventados de una estudiante (6 asignaturas del periodo 2026-2 y 12 de periodos anteriores). Las vistas leen esos registros y dibujan tarjetas, tablas y listados.
- **Interactividad:** menú lateral, filtros, búsquedas, selector de periodo, pestañas y ventanas de detalle actualizan la pantalla sin recargar.
- **Memoria local:** `localStorage` conserva tema, periodo, favoritas, semanas vistas, solicitudes y inscripciones.

## Funcionalidad por vista (Estudiante)

| Vista | Qué puedes hacer |
|---|---|
| **Inicio** | Saludo y datos del estudiante, próxima clase, cambio de periodo, horario con color por asignatura y estado de la clase de hoy, detalle en ventana emergente, favoritas. En móvil el horario pasa a pestañas por día. |
| **Mis unidades** | Filtrar por periodo, buscar, ver solo favoritas, marcar favoritas, ver avance, paginación y detalle. |
| **Cursos** | Pestañas Activos / Historial, búsqueda, filtro por estado y periodo, consulta de notas en el detalle. |
| **Planeación** | Elegir asignatura, desplegar semanas, marcar semanas como vistas con barra de progreso. |
| **Habilitaciones** | Ver asignaturas habilitables, filtrar, solicitar con confirmación y cancelar. |
| **Supletorios** | Formulario con validación (asignatura, motivo, soporte), tabla de seguimiento, filtro y cancelación. |
| **Curso intensivo** | Buscar, filtrar por área, inscribirse y cancelar con cupos dinámicos. |
| **Ciecyt** | Indicadores, búsqueda y filtro por línea, detalle y guardado de convocatorias. |
| **Servicios** | Tarjetas de acceso, formulario de solicitud simulada e historial de solicitudes. |

Como el taller es solo para el rol Estudiante, el clon no incluye selector de rol: la barra lateral solo muestra «Rol activo: Estudiante».

## Lista de verificación: mejoras del Taller 1 → implementación

| # | Mejora propuesta en el Taller 1 | Dónde está implementada |
|---|---|---|
| 1 | Barra lateral: contraste AA y estado activo evidente | `css/styles.css` → tokens `--side-*` y `.nav-item.active` (fondo, negrita y barra lateral de 4 px); `aria-current="page"` en `main.js` |
| 2 | Selector de rol que comunique el rol activo | `index.html` → `.role-badge` con «Rol activo: Estudiante» (sin cambio de rol, según el alcance de la Parte 2) |
| 3 | Tarjeta de bienvenida sin saturación | `inicio.js` → saludo, 3 chips y 3 accesos rápidos |
| 4 | Horario legible: color por asignatura, jerarquía tipográfica y estados | `inicio.js` + clases `.subj-0…5`, `.class-block`; cada celda solo muestra nombre, salón y estado; leyenda de colores |
| 5 | Horario responsive: lista por día en móvil | `inicio.js` (`.day-tabs`, `#dayList`) + `@media (max-width: 860px)` |
| 6 | Barra lateral responsive como drawer | `main.js` (`openDrawer` / `closeDrawer`) + `@media (max-width: 1024px)`: overlay, cierre con Esc o al tocar fuera |
| 7 | Iconos con etiqueta, tooltip y foco visible | `index.html` (`aria-label`, `data-tip`) + `:focus-visible` y `[data-tip]::after` en CSS; menú de perfil con cierre de sesión |
| 8 | Tablas con estados de carga, vacío y error; insignias de estado; tablas → tarjetas en móvil | `utils.js` (`skeleton`, `emptyState`, `errorState`, `badge`) + `.table-cards` en CSS; el enrutador muestra el esqueleto y el error con «Reintentar» |
| 9 | Sistema de botones Primary / Secondary / Ghost y enlaces con feedback | `css/styles.css` → `.btn-primary`, `.btn-secondary`, `.btn-ghost`, estados `:hover`, `:active`, `:disabled` y foco |
| 10 | Elementos flotantes sin tapar contenido y con feedback | `ui.js` (toasts de 4 s con `role="status"`, modal con Esc y foco atrapado) + botón de ayuda reducido en móvil |

## Requisitos de la rúbrica

- **Cobertura y coherencia con el Taller 1:** las 9 secciones del menú, con la estructura de bloques de los bocetos.
- **Simulación funcional:** datos ficticios dinámicos, Inicio con interactividad completa y una o más acciones operativas en cada vista secundaria.
- **Responsive y organización:** probado a 1366 px y 375 px sin desbordamiento horizontal; proyecto separado en carpetas (estructura, estilos, lógica y datos).
