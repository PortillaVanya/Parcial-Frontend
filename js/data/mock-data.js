/* Datos académicos del periodo actual e historial del estudiante. */
window.MOCK = (function () {
  function a(id, periodo, codigo, nombre, cr, docente, grupo, aula, horario, extra) {
    return Object.assign({ id: id, periodo: periodo, codigo: codigo, nombre: nombre, creditos: cr, docente: docente,
      grupo: grupo, aula: aula, horario: horario, notas: null, avance: null, notaFinal: null }, extra || {});
  }
  var asignaturas = [
    // ---- Periodo actual 2026-2 ----
    a('p1', '2026-2', 'SIS-601', 'Programación Frontend', 3, 'Ing. Carlos Ramírez', 'A', 'Sala de Cómputo 2',
      [{ d: 0, f: 5 }, { d: 2, f: 5 }], { notas: { c1: 4.3, c2: 4.6, c3: null }, avance: 72,
      descripcion: 'HTML semántico, CSS moderno, JavaScript y construcción de interfaces responsivas.' }),
    a('p2', '2026-2', 'SIS-602', 'Bases de Datos II', 4, 'Ing. Laura Gómez', 'B', 'Bloque B - 204',
      [{ d: 1, f: 5 }, { d: 4, f: 3 }], { notas: { c1: 3.8, c2: 3.5, c3: null }, avance: 65,
      descripcion: 'Modelado avanzado, SQL, índices, transacciones y optimización de consultas.' }),
    a('p3', '2026-2', 'SIS-603', 'Ingeniería de Software', 3, 'Mg. Andrés Torres', 'A', 'Bloque A - 102',
      [{ d: 3, f: 5 }, { d: 5, f: 0 }], { notas: { c1: 4.0, c2: null, c3: null }, avance: 48,
      descripcion: 'Procesos de desarrollo, requisitos, diseño, pruebas y gestión ágil de proyectos.' }),
    a('p4', '2026-2', 'SIS-604', 'Redes de Computadores', 3, 'Ing. Diana Quintero', 'C', 'Laboratorio de Redes',
      [{ d: 0, f: 3 }, { d: 2, f: 3 }], { notas: { c1: 3.2, c2: 3.9, c3: null }, avance: 70,
      descripcion: 'Modelo OSI y TCP/IP, direccionamiento, enrutamiento y fundamentos de seguridad.' }),
    a('p5', '2026-2', 'SIS-605', 'Sistemas Operativos', 3, 'Mg. Julián Cabrera', 'A', 'Bloque B - 101',
      [{ d: 1, f: 1 }, { d: 3, f: 1 }], { notas: { c1: 4.5, c2: 4.1, c3: null }, avance: 68,
      descripcion: 'Procesos, hilos, memoria, sistemas de archivos y planificación de la CPU.' }),
    a('p6', '2026-2', 'HUM-210', 'Ética Profesional', 2, 'Dra. Marcela Benavides', 'A', 'Auditorio 1',
      [{ d: 4, f: 1 }], { notas: { c1: 4.8, c2: null, c3: null }, avance: 55,
      descripcion: 'Responsabilidad profesional, ética digital y ciudadanía en entornos tecnológicos.' }),
    // ---- Periodo 2026-1 ----
    a('q1', '2026-1', 'SIS-501', 'Programación Orientada a Objetos', 4, 'Ing. Carlos Ramírez', 'A', 'Sala de Cómputo 1',
      [{ d: 0, f: 5 }, { d: 3, f: 5 }], { notaFinal: 4.5, descripcion: 'Clases, herencia, polimorfismo y patrones básicos de diseño.' }),
    a('q2', '2026-1', 'SIS-502', 'Estructuras de Datos', 4, 'Mg. Julián Cabrera', 'B', 'Bloque B - 203',
      [{ d: 1, f: 5 }, { d: 4, f: 5 }], { notaFinal: 4.2, descripcion: 'Listas, pilas, colas, árboles, grafos y análisis de complejidad.' }),
    a('q3', '2026-1', 'MAT-320', 'Estadística y Probabilidad', 3, 'Mg. Paola Chamorro', 'A', 'Bloque A - 201',
      [{ d: 2, f: 3 }, { d: 4, f: 3 }], { notaFinal: 2.6, descripcion: 'Probabilidad, distribuciones, inferencia y pruebas de hipótesis.' }),
    a('q4', '2026-1', 'FIS-310', 'Física Electromagnética', 3, 'Dr. Héctor Mosquera', 'A', 'Bloque A - 305',
      [{ d: 0, f: 1 }, { d: 2, f: 1 }], { notaFinal: 2.8, descripcion: 'Campos eléctricos y magnéticos, circuitos y ondas.' }),
    a('q5', '2026-1', 'SIS-503', 'Arquitectura de Computadores', 3, 'Ing. Diana Quintero', 'A', 'Bloque B - 102',
      [{ d: 3, f: 3 }], { notaFinal: 3.6, descripcion: 'Organización del procesador, memoria y entrada/salida.' }),
    a('q6', '2026-1', 'IDI-204', 'Inglés IV', 2, 'Lic. Sandra Villota', 'C', 'Aula de Idiomas',
      [{ d: 5, f: 1 }], { notaFinal: 3.9, descripcion: 'Comprensión y producción de textos técnicos en inglés.' }),
    // ---- Periodo 2025-2 ----
    a('r1', '2025-2', 'MAT-210', 'Cálculo Multivariado', 4, 'Dr. Fabio Narváez', 'A', 'Bloque A - 301',
      [{ d: 0, f: 1 }, { d: 3, f: 1 }], { notaFinal: 3.4, descripcion: 'Funciones de varias variables, integrales múltiples y campos vectoriales.' }),
    a('r2', '2025-2', 'MAT-220', 'Matemáticas Discretas', 3, 'Mg. Paola Chamorro', 'B', 'Bloque A - 202',
      [{ d: 1, f: 1 }, { d: 4, f: 1 }], { notaFinal: 1.8, descripcion: 'Lógica, conjuntos, relaciones, grafos y combinatoria.' }),
    a('r3', '2025-2', 'SIS-401', 'Algoritmos', 4, 'Ing. Carlos Ramírez', 'A', 'Sala de Cómputo 2',
      [{ d: 2, f: 5 }, { d: 4, f: 5 }], { notaFinal: 4.3, descripcion: 'Diseño y análisis de algoritmos, recursión y estrategias de solución.' }),
    a('r4', '2025-2', 'SIS-402', 'Lógica de Programación', 3, 'Mg. Andrés Torres', 'C', 'Sala de Cómputo 1',
      [{ d: 1, f: 5 }], { notaFinal: 4.6, descripcion: 'Pensamiento computacional y construcción de programas estructurados.' }),
    a('r5', '2025-2', 'FIS-210', 'Física Mecánica', 3, 'Dr. Héctor Mosquera', 'B', 'Bloque A - 304',
      [{ d: 3, f: 3 }], { notaFinal: 3.1, descripcion: 'Cinemática, dinámica, trabajo, energía y rotación.' }),
    a('r6', '2025-2', 'IDI-203', 'Inglés III', 2, 'Lic. Sandra Villota', 'C', 'Aula de Idiomas',
      [{ d: 5, f: 1 }], { notaFinal: 4.0, descripcion: 'Inglés intermedio aplicado a contextos académicos.' })
  ];

  // Planeación semanal de las asignaturas del periodo actual
  function sem(n, tema, est, rec) { return { n: n, tema: tema, estrategia: est, recursos: rec }; }
  var planeacion = {
    p1: [sem(1, 'HTML semántico y accesibilidad', 'Clase magistral y ejercicio guiado', 'Guía MDN, plantilla base'),
         sem(2, 'CSS: Flexbox y Grid', 'Taller práctico en sala', 'Laboratorio 2, repositorio del curso'),
         sem(3, 'Diseño responsivo', 'Aprendizaje basado en retos', 'Figma, inspector del navegador'),
         sem(4, 'JavaScript: DOM y eventos', 'Programación en parejas', 'Guía de ejercicios'),
         sem(5, 'Datos dinámicos y almacenamiento local', 'Proyecto integrador', 'Documentación de Web Storage'),
         sem(6, 'Auditoría UI/UX y rediseño', 'Presentación grupal', 'Rúbrica del taller final')],
    p2: [sem(1, 'Repaso de modelo relacional', 'Clase y estudio de caso', 'Diapositivas, script SQL'),
         sem(2, 'Consultas avanzadas y subconsultas', 'Taller en laboratorio', 'Base de datos de práctica'),
         sem(3, 'Índices y planes de ejecución', 'Demostración en vivo', 'Guía de EXPLAIN'),
         sem(4, 'Transacciones y concurrencia', 'Análisis de casos', 'Artículo de apoyo'),
         sem(5, 'Procedimientos y disparadores', 'Ejercicios guiados', 'Script de ejemplo'),
         sem(6, 'Optimización y respaldo', 'Proyecto final', 'Rúbrica del proyecto')],
    p3: [sem(1, 'Ciclos de vida del software', 'Clase magistral', 'Capítulo 1 del texto guía'),
         sem(2, 'Ingeniería de requisitos', 'Taller de historias de usuario', 'Plantilla de requisitos'),
         sem(3, 'Modelado con UML', 'Ejercicio en equipo', 'Herramienta de diagramas'),
         sem(4, 'Metodologías ágiles', 'Simulación de sprint', 'Tablero Kanban'),
         sem(5, 'Pruebas de software', 'Laboratorio', 'Guía de pruebas unitarias'),
         sem(6, 'Gestión de la calidad', 'Exposición', 'Lista de verificación')],
    p4: [sem(1, 'Modelos OSI y TCP/IP', 'Clase magistral', 'Diapositivas'),
         sem(2, 'Direccionamiento IPv4 e IPv6', 'Ejercicios de subredes', 'Hoja de cálculo de apoyo'),
         sem(3, 'Conmutación y VLAN', 'Práctica en simulador', 'Packet Tracer'),
         sem(4, 'Enrutamiento estático y dinámico', 'Laboratorio', 'Guía de laboratorio 4'),
         sem(5, 'Servicios de red', 'Práctica en equipos', 'Servidor virtual'),
         sem(6, 'Seguridad básica', 'Estudio de caso', 'Lectura complementaria')],
    p5: [sem(1, 'Introducción a los sistemas operativos', 'Clase magistral', 'Texto guía'),
         sem(2, 'Procesos e hilos', 'Ejercicios en C', 'Guía de programación'),
         sem(3, 'Planificación de la CPU', 'Simulación de algoritmos', 'Hoja de ejercicios'),
         sem(4, 'Gestión de memoria', 'Taller', 'Diapositivas'),
         sem(5, 'Sistemas de archivos', 'Laboratorio en Linux', 'Máquina virtual'),
         sem(6, 'Entrada/salida y protección', 'Quiz y repaso', 'Banco de preguntas')],
    p6: [sem(1, 'Ética y profesión', 'Debate dirigido', 'Lectura 1'),
         sem(2, 'Responsabilidad en el entorno digital', 'Análisis de casos', 'Lectura 2'),
         sem(3, 'Propiedad intelectual y datos personales', 'Taller grupal', 'Normativa de referencia'),
         sem(4, 'Ética de la inteligencia artificial', 'Mesa redonda', 'Artículos seleccionados'),
         sem(5, 'Ciudadanía y compromiso social', 'Proyecto comunitario', 'Guía del proyecto'),
         sem(6, 'Sustentación final', 'Exposición', 'Rúbrica')]
  };

  return {
    estudiante: { nombre: 'Valentina Ríos Muñoz', nombreCorto: 'Valentina', codigo: '202210487',
      programa: 'Ingeniería de Sistemas', semestre: 6, sede: 'Mocoa', jornada: 'Nocturna' },
    periodoActual: '2026-2',
    periodos: ['2026-2', '2026-1', '2025-2'],
    dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    franjas: [
      { label: '06:00 - 08:00', ini: 6, fin: 8 }, { label: '08:00 - 10:00', ini: 8, fin: 10 },
      { label: '10:00 - 12:00', ini: 10, fin: 12 }, { label: '14:00 - 16:00', ini: 14, fin: 16 },
      { label: '16:00 - 18:00', ini: 16, fin: 18 }, { label: '18:00 - 20:00', ini: 18, fin: 20 }
    ],
    asignaturas: asignaturas,
    planeacion: planeacion,
    habilitaciones: { desde: '1 de diciembre de 2026', hasta: '5 de diciembre de 2026',
      requisitos: ['Nota definitiva entre 2.0 y 2.9', 'No tener más de 25 % de inasistencia', 'Una habilitación por asignatura'] },
    supletoriosIniciales: [
      { id: 'SUP-2026-014', fecha: '2026-09-18', materiaId: 'p2', motivo: 'Incapacidad médica durante el primer corte.', soporte: 'incapacidad_eps.pdf', estado: 'Aprobado' },
      { id: 'SUP-2026-009', fecha: '2026-05-11', materiaId: 'q3', motivo: 'Calamidad doméstica reportada ante coordinación.', soporte: 'soporte_calamidad.pdf', estado: 'Aprobado' }
    ],
    intensivos: [
      { id: 'i1', nombre: 'Introducción a Python', area: 'Ingeniería', cupos: 12, horario: 'Lun a Vie · 08:00 - 10:00', fechas: '7 al 25 de diciembre', intensidad: '40 horas' },
      { id: 'i2', nombre: 'Cálculo Diferencial (nivelación)', area: 'Ciencias básicas', cupos: 5, horario: 'Lun a Vie · 10:00 - 12:00', fechas: '7 al 25 de diciembre', intensidad: '48 horas' },
      { id: 'i3', nombre: 'Inglés Intensivo B1', area: 'Idiomas', cupos: 0, horario: 'Mar y Jue · 14:00 - 18:00', fechas: '8 de diciembre al 22 de enero', intensidad: '60 horas' },
      { id: 'i4', nombre: 'Gestión de Proyectos', area: 'Administración', cupos: 20, horario: 'Sábados · 08:00 - 12:00', fechas: '12 de diciembre al 30 de enero', intensidad: '32 horas' },
      { id: 'i5', nombre: 'Estadística aplicada', area: 'Ciencias básicas', cupos: 8, horario: 'Lun, Mié y Vie · 14:00 - 17:00', fechas: '9 de diciembre al 15 de enero', intensidad: '45 horas' }
    ],
    ciecyt: {
      kpis: [{ k: 'Proyectos activos', v: 18 }, { k: 'Semilleros', v: 7 }, { k: 'Convocatorias abiertas', v: 4 }],
      convocatorias: [
        { id: 'c1', titulo: 'Convocatoria interna de semilleros 2027', linea: 'Tecnología', cierre: '2026-12-15', tipo: 'Semillero', detalle: 'Apoyo para la formulación de proyectos de investigación formativa con acompañamiento docente.' },
        { id: 'c2', titulo: 'Jóvenes investigadores regionales', linea: 'Ambiente', cierre: '2027-01-20', tipo: 'Beca', detalle: 'Vinculación de estudiantes a proyectos de investigación sobre biodiversidad amazónica.' },
        { id: 'c3', titulo: 'Encuentro de ponencias estudiantiles', linea: 'Educación', cierre: '2026-12-05', tipo: 'Evento', detalle: 'Espacio para presentar resultados de trabajos de grado y proyectos de aula.' },
        { id: 'c4', titulo: 'Reto de innovación digital', linea: 'Tecnología', cierre: '2027-02-10', tipo: 'Concurso', detalle: 'Concurso de prototipos de software con impacto social en el departamento.' },
        { id: 'c5', titulo: 'Publicación en revista institucional', linea: 'Educación', cierre: '2027-03-01', tipo: 'Publicación', detalle: 'Recepción de artículos de estudiantes y egresados para el próximo número.' }
      ]
    },
    servicios: [
      { id: 's1', nombre: 'Certificados y constancias', desc: 'Solicita constancias de estudio y de notas.', form: true, opciones: ['Constancia de estudio', 'Certificado de notas', 'Constancia de matrícula'] },
      { id: 's2', nombre: 'Biblioteca', desc: 'Consulta el catálogo y reserva material.', form: false },
      { id: 's3', nombre: 'Bienestar universitario', desc: 'Actividades, apoyos y orientación.', form: true, opciones: ['Orientación psicológica', 'Apoyo alimentario', 'Actividad deportiva'] },
      { id: 's4', nombre: 'Carné digital', desc: 'Descarga tu carné estudiantil.', form: false },
      { id: 's5', nombre: 'Evaluación docente', desc: 'Califica a tus docentes del periodo.', form: false },
      { id: 's6', nombre: 'Soporte técnico', desc: 'Reporta fallas de acceso o de la plataforma.', form: true, opciones: ['Problema de acceso', 'Error en la plataforma', 'Otro'] }
    ],
    notificaciones: [
      { id: 'n1', titulo: 'Se publicó la nota del segundo corte de Programación Frontend.', cuando: 'Hace 2 horas' },
      { id: 'n2', titulo: 'Las solicitudes de habilitación abren el 1 de diciembre.', cuando: 'Ayer' },
      { id: 'n3', titulo: 'Convocatoria de semilleros: cierra el 15 de diciembre.', cuando: 'Hace 3 días' }
    ]
  };
})();
