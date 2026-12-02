// =============================================================================
// EVALUACIÓN PARCIAL N° 3 — TALLER DE BASE DE DATOS (BDY1103)
// Archivo 02: Migración y carga inicial de datos reales (desde modelo Oracle EV2)
// =============================================================================

db = db.getSiblingDB("telecom_inventario");

// -----------------------------------------------------------------------------
// 1. USUARIOS CON ROLES Y PERMISOS EMBEBIDOS
// -----------------------------------------------------------------------------
db.usuarios.insertMany([
  {
    username: "admin",
    password_hash: "e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7",
    nombre: "Administrador del Sistema",
    correo: "admin@colegio.cl",
    rol: {
      nombre: "ADMINISTRADOR",
      descripcion: "Acceso general al sistema",
      permisos: [
        "VER_ALUMNOS", "CREAR_ALUMNO", "EDITAR_ALUMNO", "ELIMINAR_ALUMNO",
        "VER_PROFESORES", "CREAR_EQUIPO", "EDITAR_EQUIPO", "ELIMINAR_EQUIPO",
        "VER_INVENTARIO", "PRESTAR_EQUIPO", "RECIBIR_EQUIPO",
        "CREAR_MANTENCION", "EDITAR_MANTENCION", "VER_REPORTES",
        "ADMINISTRAR_USUARIOS", "ADMINISTRAR_ROLES", "ADMINISTRAR_PERMISOS"
      ]
    },
    estado: "ACTIVO",
    fecha_creacion: ISODate("2026-03-02T09:00:00Z")
  },
  {
    username: "encargado_lab",
    password_hash: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
    nombre: "Encargado de Inventario Telecomunicaciones",
    correo: "panol.telecom@colegio.cl",
    rol: {
      nombre: "ENCARGADO_INVENTARIO",
      descripcion: "Administración del inventario",
      permisos: [
        "VER_INVENTARIO", "CREAR_EQUIPO", "EDITAR_EQUIPO", "ELIMINAR_EQUIPO",
        "PRESTAR_EQUIPO", "RECIBIR_EQUIPO", "CREAR_MANTENCION",
        "EDITAR_MANTENCION", "VER_REPORTES"
      ]
    },
    estado: "ACTIVO",
    fecha_creacion: ISODate("2026-03-02T09:15:00Z")
  },
  {
    username: "prof_telecom",
    password_hash: "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3",
    nombre: "Profesor Telecomunicaciones Ejemplo",
    correo: "profesor@colegio.cl",
    rol: {
      nombre: "PROFESOR",
      descripcion: "Gestión de préstamos y consulta",
      permisos: [
        "VER_ALUMNOS", "VER_PROFESORES", "VER_INVENTARIO",
        "PRESTAR_EQUIPO", "RECIBIR_EQUIPO", "VER_REPORTES"
      ]
    },
    estado: "ACTIVO",
    fecha_creacion: ISODate("2026-03-02T09:30:00Z")
  }
]);

// -----------------------------------------------------------------------------
// 2. PERSONAS (PROFESORES Y ALUMNOS CON CURSO EMBEBIDO)
// -----------------------------------------------------------------------------
db.personas.insertMany([
  {
    tipo: "PROFESOR",
    rut: "11111111-1",
    nombre_completo: {
      nombre: "Profesor",
      apellido_paterno: "Telecomunicaciones",
      apellido_materno: "Ejemplo"
    },
    correo: "profesor@colegio.cl",
    telefono: "912345678",
    especialidad: "Técnico en Telecomunicaciones",
    curso: null,
    estado: "ACTIVO"
  },
  {
    tipo: "ALUMNO",
    rut: "22222222-2",
    nombre_completo: {
      nombre: "Juan",
      apellido_paterno: "Pérez",
      apellido_materno: "González"
    },
    correo: "juan.perez@colegio.cl",
    telefono: "987654321",
    especialidad: "Técnico en Telecomunicaciones",
    curso: {
      nivel: "3° MEDIO",
      letra: "A",
      anio: NumberInt(2026),
      profesor_jefe: "Profesor de Especialidad"
    },
    estado: "ACTIVO"
  },
  {
    tipo: "ALUMNO",
    rut: "33333333-3",
    nombre_completo: {
      nombre: "Pedro",
      apellido_paterno: "Soto",
      apellido_materno: "Muñoz"
    },
    correo: "pedro.soto@colegio.cl",
    telefono: "976543210",
    especialidad: "Técnico en Telecomunicaciones",
    curso: {
      nivel: "4° MEDIO",
      letra: "A",
      anio: NumberInt(2026),
      profesor_jefe: "Profesor de Especialidad"
    },
    estado: "ACTIVO"
  }
]);

// -----------------------------------------------------------------------------
// 3. INVENTARIO COMPLETO MIGRADO (5 EQUIPOS BASE + 86 INSTITUCIONALES = 91)
// -----------------------------------------------------------------------------
const equiposIniciales = [
  {
    codigo_inventario: "RED-001",
    nombre: "Router",
    descripcion: "Router para prácticas de configuración Cisco",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "1941",
    numero_serie: "SERIE-ROUTER-001",
    cantidad: NumberInt(1),
    valor_clp: NumberInt(150000),
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2026-03-10T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_gigabit": 2, "ranuras_hwic": 2, "version_ios": "15.1(4)M4", "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2026-06-15T10:00:00Z"),
        fecha_salida: ISODate("2026-06-16T16:30:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Respaldo de configuración base y limpieza de chasis",
        tecnico: "Encargado de Laboratorio",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Equipo base para taller de enrutamiento estático y OSPF"
  },
  {
    codigo_inventario: "RED-002",
    nombre: "Switch",
    descripcion: "Switch administrable para prácticas de VLAN",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Catalyst 1000",
    numero_serie: "SERIE-SWITCH-001",
    cantidad: NumberInt(1),
    valor_clp: NumberInt(250000),
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2026-03-10T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "uplinks_sfp": 4, "soporta_vlan": true, "poe": false, "administrable": true},
    mantenciones: [],
    observaciones: "Configurado para prácticas de STP y troncales 802.1Q"
  },
  {
    codigo_inventario: "PC-001",
    nombre: "PC Laboratorio",
    descripcion: "Computador para prácticas de redes",
    categoria: "COMPUTACIÓN",
    marca: "Dell",
    modelo: "OptiPlex",
    numero_serie: "SERIE-PC-001",
    cantidad: NumberInt(1),
    valor_clp: NumberInt(450000),
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2026-03-10T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop SFF", "procesador": "Intel Core i5-10500", "ram_gb": 16, "almacenamiento": "512 GB NVMe", "sistema_operativo": "Windows 11 Pro / Packet Tracer"},
    mantenciones: [],
    observaciones: "Estación principal con consola serial USB instalada"
  },
  {
    codigo_inventario: "HER-001",
    nombre: "Multímetro Digital",
    descripcion: "Instrumento para medición eléctrica",
    categoria: "ELECTRÓNICA",
    marca: "Fluke",
    modelo: "Multímetro Digital",
    cantidad: NumberInt(5),
    valor_clp: NumberInt(30000),
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2026-03-10T00:00:00Z"),
    espacio: {"nombre": "Taller de Electrónica", "tipo": "TALLER", "ubicacion": "Sector Electrónica", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.1},
    especificaciones: {"tipo_instrumento": "Multímetro True-RMS", "rango_voltaje_max_v": 600, "incluye_puntas": true, "calibracion_vigente": true},
    mantenciones: [],
    observaciones: "Lote de 5 unidades sin número de serie individual"
  },
  {
    codigo_inventario: "HER-002",
    nombre: "Kit de Destornilladores",
    descripcion: "Kit de herramientas para mantenimiento",
    categoria: "HERRAMIENTAS",
    marca: "Genérica",
    modelo: "Kit Precisión 24 piezas",
    cantidad: NumberInt(10),
    valor_clp: NumberInt(15000),
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2026-03-10T00:00:00Z"),
    espacio: {"nombre": "Taller de Electrónica", "tipo": "TALLER", "ubicacion": "Sector Electrónica", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.1},
    especificaciones: {"cantidad_piezas": 24, "aislamiento_electrico": true, "estuche_rigido": true},
    mantenciones: [],
    observaciones: "Herramienta consumible/de pañol sin serie de fábrica"
  },
  {
    codigo_inventario: "INV-50",
    nombre: "AP CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Otros",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "AIR-CAP1602i-A-K9",
    numero_serie: "FGL1713ZCHF",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2024-07-12T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"tipo_dispositivo": "Access Point", "bandas": ["2.4 GHz", "5 GHz"], "alimentacion": "PoE"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2024-09-10T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 10-09-2024"
  },
  {
    codigo_inventario: "INV-54",
    nombre: "Active Directory",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Servidor",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP PROLIANT ML350 G5",
    numero_serie: "MXQ819051M",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2024-02-02T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (RACK)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"rol_servidor": "Controlador de Dominio AD", "formato": "Torre / Rack", "ram_gb": 16, "raid": "RAID 1"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-06-23T00:00:00Z"),
        fecha_salida: ISODate("2025-06-23T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 23-06-2025"
  },
  {
    codigo_inventario: "INV-1",
    nombre: "CONTROL",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Dell",
    modelo: "DELL",
    numero_serie: "00",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-57",
    nombre: "DOKING",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Otros",
    categoria: "EQUIPOS DE RED",
    marca: "Genérica",
    modelo: "WLX-893U3",
    numero_serie: "893U3",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2022-01-05T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"tipo_dispositivo": "Accesorio / Docking", "interfaz": "USB 3.0"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2022-01-05T00:00:00Z"),
        fecha_salida: ISODate("2022-01-05T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 05-01-2022"
  },
  {
    codigo_inventario: "INV-46",
    nombre: "HP",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP EliteDesk 800 G2 SFF",
    numero_serie: "MXL6512RTG",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-07-28T00:00:00Z"),
    espacio: {"nombre": "Taller de Electrónica", "tipo": "TALLER", "ubicacion": "Sector Electrónica", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.1},
    especificaciones: {"formato": "Desktop SFF", "procesador": "Intel Core i5", "ram_gb": 8, "almacenamiento": "500 GB HDD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-28T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 28-07-2025"
  },
  {
    codigo_inventario: "INV-47",
    nombre: "HP",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP Prodesk 400 G1 SFF",
    numero_serie: "MXL4230FS2",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-07-28T00:00:00Z"),
    espacio: {"nombre": "Taller de Electrónica", "tipo": "TALLER", "ubicacion": "Sector Electrónica", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.1},
    especificaciones: {"formato": "Desktop SFF", "procesador": "Intel Core i5", "ram_gb": 8, "almacenamiento": "500 GB HDD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-28T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 28-07-2025"
  },
  {
    codigo_inventario: "INV-48",
    nombre: "HP",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP Compaq Pro 4300",
    numero_serie: "675885-001",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-07-28T00:00:00Z"),
    espacio: {"nombre": "Taller de Electrónica", "tipo": "TALLER", "ubicacion": "Sector Electrónica", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.1},
    especificaciones: {"formato": "Desktop SFF", "procesador": "Intel Core i5", "ram_gb": 8, "almacenamiento": "500 GB HDD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-28T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 28-07-2025"
  },
  {
    codigo_inventario: "INV-49",
    nombre: "HP",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP pro 3000 SFF",
    numero_serie: "MXL0460JHS",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-07-28T00:00:00Z"),
    espacio: {"nombre": "Taller de Electrónica", "tipo": "TALLER", "ubicacion": "Sector Electrónica", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.1},
    especificaciones: {"formato": "Desktop SFF", "procesador": "Intel Core i5", "ram_gb": 8, "almacenamiento": "500 GB HDD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-28T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 28-07-2025"
  },
  {
    codigo_inventario: "INV-75",
    nombre: "ISR CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "CISCO ISR4221",
    numero_serie: "FGL2634L8XT",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_gigabit": 2, "ranuras_nim": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-76",
    nombre: "ISR CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "CISCO ISR4221",
    numero_serie: "FGL2634L8XN",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_gigabit": 2, "ranuras_nim": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-77",
    nombre: "ISR CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "CISCO ISR4221",
    numero_serie: "FGL2634L8XX",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_gigabit": 2, "ranuras_nim": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-78",
    nombre: "ISR CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "CISCO ISR4221",
    numero_serie: "FGL2634L8XJ",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_gigabit": 2, "ranuras_nim": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-86",
    nombre: "Lenovo",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Lenovo",
    modelo: "IdeaPad",
    numero_serie: "81W6",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-08-22T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Notebook", "procesador": "Intel Core i5", "ram_gb": 8, "almacenamiento": "256 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-08-22T00:00:00Z"),
        fecha_salida: ISODate("2025-08-22T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 22-08-2025"
  },
  {
    codigo_inventario: "INV-2",
    nombre: "PC-1",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-7th",
    numero_serie: "01",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 7ma Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-11",
    nombre: "PC-10",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "10",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-12",
    nombre: "PC-11",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "11",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-13",
    nombre: "PC-12",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "12",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-14",
    nombre: "PC-13",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "13",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-15",
    nombre: "PC-14",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "14",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-16",
    nombre: "PC-15",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "15",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-17",
    nombre: "PC-16",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-7th",
    numero_serie: "16",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 7ma Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-62",
    nombre: "PC-17",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "17",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-18",
    nombre: "PC-18",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-7th",
    numero_serie: "18",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 7ma Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-19",
    nombre: "PC-19",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "19",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-3",
    nombre: "PC-2",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-7th",
    numero_serie: "02",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 7ma Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-20",
    nombre: "PC-20",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "20",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-21",
    nombre: "PC-21",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "21",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-22",
    nombre: "PC-22",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "22",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-23",
    nombre: "PC-23",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "23",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-24",
    nombre: "PC-24",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "24",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-26",
    nombre: "PC-26",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "26",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-27",
    nombre: "PC-27",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "27",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-28",
    nombre: "PC-28",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "28",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-29",
    nombre: "PC-29",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "29",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-4",
    nombre: "PC-3",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-7th",
    numero_serie: "03",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 7ma Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-30",
    nombre: "PC-30",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "30",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-31",
    nombre: "PC-31",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "31",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-32",
    nombre: "PC-32",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "32",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-33",
    nombre: "PC-33",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "33",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-34",
    nombre: "PC-34",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "34",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-35",
    nombre: "PC-35",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "35",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-36",
    nombre: "PC-36",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "36",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-37",
    nombre: "PC-37",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "37",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-29T00:00:00Z"),
        fecha_salida: ISODate("2025-07-29T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 29-07-2025"
  },
  {
    codigo_inventario: "INV-38",
    nombre: "PC-38",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "38",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-39",
    nombre: "PC-39",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "39",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-5",
    nombre: "PC-4",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "04",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-40",
    nombre: "PC-40",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "40",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-41",
    nombre: "PC-41",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "41",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-42",
    nombre: "PC-42",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "42",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-43",
    nombre: "PC-43",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "43",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-44",
    nombre: "PC-44",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "44",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-45",
    nombre: "PC-45",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "45",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-6",
    nombre: "PC-5",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "05",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-7",
    nombre: "PC-6",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "06",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-8",
    nombre: "PC-7",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "07",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-9",
    nombre: "PC-8",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-7th",
    numero_serie: "08",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 7ma Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-10",
    nombre: "PC-9",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "09",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-25",
    nombre: "Pc-25",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Computadora",
    categoria: "COMPUTACIÓN",
    marca: "Genérica",
    modelo: "GT770-i5-4th",
    numero_serie: "25",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"formato": "Desktop Laboratorio", "procesador": "Intel Core i5 4ta Gen", "ram_gb": 8, "almacenamiento": "240 GB SSD"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-51",
    nombre: "RPRV1",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 1941/K9",
    numero_serie: "FTX181684XY",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (RACK)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-08-01T00:00:00Z"),
        fecha_salida: ISODate("2025-08-01T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 01-08-2025"
  },
  {
    codigo_inventario: "INV-64",
    nombre: "Router CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 1941/K9",
    numero_serie: "FJC2128L2Z$",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (SHAF)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-05-10T00:00:00Z"),
        fecha_salida: ISODate("2025-05-10T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 10-05-2025"
  },
  {
    codigo_inventario: "INV-66",
    nombre: "Router CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 1941/K9",
    numero_serie: "FJC2127L2UN",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Gabinete", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-05-03T00:00:00Z"),
        fecha_salida: ISODate("2025-05-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-05-2025"
  },
  {
    codigo_inventario: "INV-69",
    nombre: "Router CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 1841 V05",
    numero_serie: "FTX1002Y2KB",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-70",
    nombre: "Router CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 1841 V05",
    numero_serie: "FTX13088YL1",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-71",
    nombre: "Router CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 2801 V06",
    numero_serie: "FTX1416809R",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-56",
    nombre: "Router D-LINK",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "D-Link",
    modelo: "DWR-M921",
    numero_serie: "U401123002424",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2022-05-15T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "conectividad": "4G LTE + Ethernet", "puertos_lan": 4},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-63",
    nombre: "Router MERAKI",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Meraki",
    modelo: "MS120-8LP",
    numero_serie: "600-116020",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (SHAF)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2/Cloud", "puertos_poe": 8, "gestion_nube": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-55",
    nombre: "RouterSwitch",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Router",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "Cisco 1812",
    numero_serie: "FHK12192AV1",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2022-03-12T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L3", "puertos_ethernet": 2, "ranuras_wic": 2, "administrable": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2024-04-18T00:00:00Z"),
        fecha_salida: ISODate("2024-04-18T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 18-04-2024"
  },
  {
    codigo_inventario: "INV-52",
    nombre: "SPRV1",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Genérica",
    modelo: "C1000-24T-4G-L",
    numero_serie: "FOC2638Y6XB",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (RACK)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "uplinks_sfp": 4, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-05-26T00:00:00Z"),
        fecha_salida: ISODate("2025-05-26T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 26-05-2025"
  },
  {
    codigo_inventario: "INV-65",
    nombre: "Server DELL",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Servidor",
    categoria: "COMPUTACIÓN",
    marca: "Dell",
    modelo: "ECM01",
    numero_serie: "299PQH1",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DANADO",
    fecha_adquisicion: ISODate("2022-02-02T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"rol_servidor": "Servidor de Prácticas", "formato": "Rack / Torre", "ram_gb": 16},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-25T00:00:00Z"),
        fecha_salida: ISODate("2025-07-25T00:00:00Z"),
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 25-07-2025"
  },
  {
    codigo_inventario: "INV-81",
    nombre: "Server DELL",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Servidor",
    categoria: "COMPUTACIÓN",
    marca: "Dell",
    modelo: "D09M",
    numero_serie: "54MK7 A01",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-08-07T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"rol_servidor": "Servidor de Prácticas", "formato": "Rack / Torre", "ram_gb": 16},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-08-07T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 07-08-2025"
  },
  {
    codigo_inventario: "INV-53",
    nombre: "Server-N",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Servidor",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP PROLIANT ML350 G5",
    numero_serie: "USM720012U",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2024-02-01T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"rol_servidor": "Servidor de Prácticas", "formato": "Rack / Torre", "ram_gb": 16},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-07-12T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 12-07-2025"
  },
  {
    codigo_inventario: "INV-79",
    nombre: "Servidor BARRACUDA",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Servidor",
    categoria: "COMPUTACIÓN",
    marca: "Barracuda",
    modelo: "SPAM-FIREWALL-600",
    numero_serie: "BAR-FS-73170",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (RACK)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"rol_servidor": "Firewall / Antispam", "formato": "Rack 1U", "doble_fuente": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-80",
    nombre: "Servidor HP",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Servidor",
    categoria: "COMPUTACIÓN",
    marca: "HP",
    modelo: "HP PROLIANT DL360-G5",
    numero_serie: "MXQ73806K5",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (RACK)", "tipo": "LABORATORIO", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"rol_servidor": "Servidor de Prácticas", "formato": "Rack / Torre", "ram_gb": 16},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-68",
    nombre: "Switch",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Genérica",
    modelo: "DES-1024D",
    numero_serie: "F30H6D7000959",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": false, "velocidad": "Fast Ethernet"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-58",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "C1000-24T-4G-L",
    numero_serie: "FOC2638Y6UO",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "uplinks_sfp": 4, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-59",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "WS-CE500-24TT V02",
    numero_serie: "FOC1122U6S9",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-60",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "C1000-24T-4G-L",
    numero_serie: "FOC2622Y7PE",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Gabinete", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "uplinks_sfp": 4, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-61",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "WS-CE500-24TT V02",
    numero_serie: "FOC1312V1NT",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-72",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "CATALYST 1000 SERIES",
    numero_serie: "FOC2638Y6PA",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "DISPONIBLE",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "uplinks_sfp": 4, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-73",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "WS-CE500-24TT V03",
    numero_serie: "FOC1234U45K",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-74",
    nombre: "Switch CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    modelo: "WS-CE500-24TT V03",
    numero_serie: "FOC1232V4Ga",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": true, "soporta_vlan": true},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-83",
    nombre: "Switch D-LINK",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "D-Link",
    modelo: "DES-1024D",
    numero_serie: "F30H49B000428",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-08-12T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": false, "velocidad": "Fast Ethernet"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-01-01T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 01-01-2025"
  },
  {
    codigo_inventario: "INV-84",
    nombre: "Switch D-LINK",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "D-Link",
    modelo: "DES-1024A",
    numero_serie: "QB3T1AB006044",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-08-12T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": false, "velocidad": "Fast Ethernet"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-01-01T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 01-01-2025"
  },
  {
    codigo_inventario: "INV-85",
    nombre: "Switch D-LINK",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "D-Link",
    modelo: "DES-1024A",
    numero_serie: "QB3T1BA005697",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2025-08-12T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 24, "administrable": false, "velocidad": "Fast Ethernet"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-01-01T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 01-01-2025"
  },
  {
    codigo_inventario: "INV-67",
    nombre: "Switch TP-LINK",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Switch",
    categoria: "EQUIPOS DE RED",
    marca: "TP-Link",
    modelo: "TL-SG1016D",
    numero_serie: "2161358001273",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "BAJA",
    fecha_adquisicion: ISODate("2025-03-03T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes (Gabinete)", "tipo": "GABINETE", "ubicacion": "Laboratorio de Redes", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"capa": "L2", "puertos_rj45": 16, "administrable": false, "velocidad": "Gigabit"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2025-03-03T00:00:00Z"),
        fecha_salida: ISODate("2025-03-03T00:00:00Z"),
        tipo: "PREVENTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "FINALIZADA"
      }
    ],
    observaciones: "Última mantención registrada: 03-03-2025"
  },
  {
    codigo_inventario: "INV-82",
    nombre: "Telefono CISCO",
    descripcion: "Equipo importado desde inventario institucional. Tipo: Otros",
    categoria: "TELEFONIA",
    marca: "Cisco",
    modelo: "CP-8851",
    numero_serie: "FCH191889PE",
    cantidad: NumberInt(1),
    valor_clp: null,
    estado: "EN REPARACION",
    fecha_adquisicion: ISODate("2024-08-04T00:00:00Z"),
    espacio: {"nombre": "Laboratorio de Redes", "tipo": "LABORATORIO", "ubicacion": "Sector Telecomunicaciones", "responsable": "Profesor de Especialidad", "tasa_mantencion": 0.15},
    especificaciones: {"tipo_dispositivo": "Teléfono IP VoIP", "protocolo": "SIP", "alimentacion": "PoE"},
    mantenciones: [
      {
        fecha_ingreso: ISODate("2024-08-04T00:00:00Z"),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Registro migrado de última mantención institucional",
        tecnico: "Equipo Técnico Telecomunicaciones",
        costo_clp: NumberInt(0),
        estado: "EN_PROCESO"
      }
    ],
    observaciones: "Última mantención registrada: 04-08-2024"
  }
];

const resEquipos = db.equipos.insertMany(equiposIniciales);

// -----------------------------------------------------------------------------
// 4. REGISTRO DE AUDITORÍA DE CARGA INICIAL
// -----------------------------------------------------------------------------
db.auditoria_eventos.insertOne({
  fecha_evento: new Date(),
  tipo_registro: "AUDITORIA",
  coleccion_afectada: "equipos",
  operacion: "INSERT_MASIVO",
  referencia_codigo: "CARGA-INICIAL-EV3",
  usuario_responsable: "admin",
  descripcion: "Migración inicial del catálogo de inventario desde Oracle hacia MongoDB",
  detalle: {
    equipos_insertados: NumberInt(Object.keys(resEquipos.insertedIds).length),
    origen: "eva2_codigo.sql (5 base + 86 institucionales)"
  }
});

print(">> Carga inicial finalizada:");
print("   - Usuarios          : " + db.usuarios.countDocuments());
print("   - Personas          : " + db.personas.countDocuments());
print("   - Equipos           : " + db.equipos.countDocuments());
print("   - Auditoría inicial : " + db.auditoria_eventos.countDocuments());
