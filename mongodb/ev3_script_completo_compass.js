// =============================================================================
// EVALUACIÓN PARCIAL N° 3 — TALLER DE BASE DE DATOS (BDY1103)
// Proyecto: Sistema de Gestión de Recursos — Área de Telecomunicaciones
// Archivo 01: Creación de base de datos, colecciones ($jsonSchema) e índices
// Motor: MongoDB 7.x (compatible con MongoDB Compass y _MONGOSH)
// =============================================================================

// En MongoDB Compass (_MONGOSH) también se puede ejecutar: use telecom_inventario
db = db.getSiblingDB("telecom_inventario");

print(">> Reiniciando base de datos telecom_inventario para ejecución limpia...");
db.dropDatabase();

// -----------------------------------------------------------------------------
// 1. COLECCIÓN: equipos
// Consolida: INVENTARIO + CATEGORIA_INVENTARIO + MARCA + ESTADO_EQUIPO
//            + ESPACIO (embebido) + MANTENCION (historial acotado embebido)
//            + especificaciones (subdocumento polimórfico según tipo de equipo)
// -----------------------------------------------------------------------------
db.createCollection("equipos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "codigo_inventario",
        "nombre",
        "categoria",
        "marca",
        "cantidad",
        "estado",
        "espacio"
      ],
      properties: {
        codigo_inventario: {
          bsonType: "string",
          minLength: 3,
          description: "Código único institucional del activo (ej. RED-001, INV-54)"
        },
        nombre: {
          bsonType: "string",
          minLength: 2
        },
        descripcion: { bsonType: "string" },
        categoria: {
          enum: [
            "EQUIPOS DE RED",
            "COMPUTACIÓN",
            "ELECTRÓNICA",
            "HERRAMIENTAS",
            "COMPONENTES",
            "FIBRA OPTICA",
            "TELEFONIA",
            "CABLEADO"
          ]
        },
        marca: { bsonType: "string" },
        modelo: { bsonType: ["string", "null"] },
        numero_serie: { bsonType: ["string", "null"] },
        cantidad: {
          bsonType: "int",
          minimum: 0,
          description: "Stock disponible del ítem; no admite negativos"
        },
        valor_clp: {
          bsonType: ["int", "double", "long", "null"],
          minimum: 0,
          description: "Valor unitario en pesos chilenos (null si no está tasado)"
        },
        estado: {
          enum: [
            "DISPONIBLE",
            "PRESTADO",
            "EN REPARACION",
            "DANADO",
            "FUERA DE SERVICIO",
            "BAJA",
            "PERDIDO"
          ]
        },
        fecha_adquisicion: { bsonType: ["date", "null"] },
        espacio: {
          bsonType: "object",
          required: ["nombre", "tipo", "ubicacion", "responsable", "tasa_mantencion"],
          properties: {
            nombre: { bsonType: "string" },
            tipo: { bsonType: "string" },
            ubicacion: { bsonType: "string" },
            responsable: { bsonType: "string" },
            tasa_mantencion: {
              bsonType: ["double", "int"],
              minimum: 0,
              maximum: 1
            }
          }
        },
        especificaciones: {
          bsonType: "object",
          description: "Atributos técnicos variables según categoría del equipo"
        },
        mantenciones: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["fecha_ingreso", "tipo", "estado"],
            properties: {
              fecha_ingreso: { bsonType: "date" },
              fecha_salida: { bsonType: ["date", "null"] },
              tipo: { enum: ["PREVENTIVA", "CORRECTIVA", "CALIBRACION"] },
              descripcion: { bsonType: "string" },
              tecnico: { bsonType: "string" },
              costo_clp: { bsonType: ["int", "double", "long"], minimum: 0 },
              estado: { enum: ["PENDIENTE", "EN_PROCESO", "FINALIZADA", "CANCELADA"] }
            }
          }
        },
        observaciones: { bsonType: "string" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// -----------------------------------------------------------------------------
// 2. COLECCIÓN: personas
// Consolida: ALUMNO + PROFESOR + CURSO (embebido solo en documentos de alumnos)
// -----------------------------------------------------------------------------
db.createCollection("personas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["tipo", "rut", "nombre_completo", "especialidad", "estado"],
      properties: {
        tipo: { enum: ["ALUMNO", "PROFESOR"] },
        rut: {
          bsonType: "string",
          pattern: "^[0-9]{7,9}-[0-9Kk]$",
          description: "RUT chileno con dígito verificador (ej. 22222222-2)"
        },
        nombre_completo: {
          bsonType: "object",
          required: ["nombre", "apellido_paterno"],
          properties: {
            nombre: { bsonType: "string" },
            apellido_paterno: { bsonType: "string" },
            apellido_materno: { bsonType: ["string", "null"] }
          }
        },
        correo: { bsonType: ["string", "null"] },
        telefono: { bsonType: ["string", "null"] },
        especialidad: { bsonType: "string" },
        curso: {
          bsonType: ["object", "null"],
          properties: {
            nivel: { bsonType: "string" },
            letra: { bsonType: "string" },
            anio: { bsonType: "int" },
            profesor_jefe: { bsonType: "string" }
          }
        },
        estado: { enum: ["ACTIVO", "INACTIVO", "EGRESADO"] }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// -----------------------------------------------------------------------------
// 3. COLECCIÓN: prestamos
// Consolida: PRESTAMO + DETALLE_PRESTAMO (arreglo items embebido)
//            + patrón Extended Reference para solicitante y equipos
// -----------------------------------------------------------------------------
db.createCollection("prestamos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "codigo_prestamo",
        "fecha_prestamo",
        "fecha_devolucion_programada",
        "estado",
        "solicitante",
        "items"
      ],
      properties: {
        codigo_prestamo: { bsonType: "string" },
        fecha_prestamo: { bsonType: "date" },
        fecha_devolucion_programada: { bsonType: "date" },
        fecha_devolucion_real: { bsonType: ["date", "null"] },
        estado: {
          enum: ["PRESTADO", "DEVUELTO", "ATRASADO", "PERDIDO", "CANCELADO", "DONADO"]
        },
        solicitante: {
          bsonType: "object",
          required: ["persona_id", "rut", "nombre_completo", "tipo"],
          properties: {
            persona_id: { bsonType: "objectId" },
            rut: { bsonType: "string" },
            nombre_completo: { bsonType: "string" },
            tipo: { enum: ["ALUMNO", "PROFESOR"] },
            curso: { bsonType: ["string", "null"] }
          }
        },
        items: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["equipo_id", "codigo_inventario", "nombre_equipo", "cantidad", "estado_salida"],
            properties: {
              equipo_id: { bsonType: "objectId" },
              codigo_inventario: { bsonType: "string" },
              nombre_equipo: { bsonType: "string" },
              cantidad: { bsonType: "int", minimum: 1 },
              estado_salida: { bsonType: "string" },
              estado_devolucion: { bsonType: ["string", "null"] },
              observacion: { bsonType: ["string", "null"] }
            }
          }
        },
        observacion: { bsonType: ["string", "null"] },
        registrado_por: { bsonType: "string" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// -----------------------------------------------------------------------------
// 4. COLECCIÓN: usuarios
// Consolida: USUARIO + ROL + PERMISO + ROL_PERMISO (embebiendo arreglo permisos)
// -----------------------------------------------------------------------------
db.createCollection("usuarios", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["username", "password_hash", "nombre", "rol", "estado"],
      properties: {
        username: { bsonType: "string", minLength: 3 },
        password_hash: { bsonType: "string", minLength: 16 },
        nombre: { bsonType: "string" },
        correo: { bsonType: ["string", "null"] },
        rol: {
          bsonType: "object",
          required: ["nombre", "permisos"],
          properties: {
            nombre: { enum: ["ADMINISTRADOR", "PROFESOR", "ENCARGADO_INVENTARIO", "CONSULTA"] },
            descripcion: { bsonType: "string" },
            permisos: {
              bsonType: "array",
              items: { bsonType: "string" }
            }
          }
        },
        estado: { enum: ["ACTIVO", "INACTIVO"] },
        fecha_creacion: { bsonType: "date" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// -----------------------------------------------------------------------------
// 5. COLECCIÓN: auditoria_eventos
// Consolida: AUDITORIA + MOVIMIENTO_INVENTARIO en una colección append-only
// separada para evitar crecimiento ilimitado de documentos en equipos.
// -----------------------------------------------------------------------------
db.createCollection("auditoria_eventos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "fecha_evento",
        "tipo_registro",
        "coleccion_afectada",
        "operacion",
        "descripcion"
      ],
      properties: {
        fecha_evento: { bsonType: "date" },
        tipo_registro: { enum: ["AUDITORIA", "MOVIMIENTO", "PRUEBA_TEMPORAL"] },
        coleccion_afectada: { bsonType: "string" },
        operacion: { bsonType: "string" },
        referencia_codigo: { bsonType: ["string", "null"] },
        usuario_responsable: { bsonType: "string" },
        descripcion: { bsonType: "string" },
        detalle: { bsonType: ["object", "null"] }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// -----------------------------------------------------------------------------
// 6. ÍNDICES DE RENDIMIENTO E INTEGRIDAD
// -----------------------------------------------------------------------------

// Equipos: código único y serie única PARCIAL (permite herramientas sin numero_serie)
db.equipos.createIndex({ codigo_inventario: 1 }, { unique: true, name: "uk_equipos_codigo" });
db.equipos.createIndex(
  { numero_serie: 1 },
  {
    unique: true,
    partialFilterExpression: { numero_serie: { $type: "string" } },
    name: "uk_equipos_serie_parcial"
  }
);
db.equipos.createIndex({ categoria: 1, estado: 1 }, { name: "idx_equipos_categoria_estado" });
db.equipos.createIndex({ "espacio.nombre": 1, estado: 1 }, { name: "idx_equipos_espacio_estado" });
db.equipos.createIndex(
  { nombre: "text", modelo: "text", descripcion: "text" },
  { name: "idx_equipos_busqueda_texto", default_language: "spanish" }
);

// Personas
db.personas.createIndex({ rut: 1 }, { unique: true, name: "uk_personas_rut" });
db.personas.createIndex({ tipo: 1, estado: 1 }, { name: "idx_personas_tipo_estado" });

// Préstamos
db.prestamos.createIndex({ codigo_prestamo: 1 }, { unique: true, name: "uk_prestamos_codigo" });
db.prestamos.createIndex(
  { estado: 1, fecha_devolucion_programada: 1 },
  { name: "idx_prestamos_estado_vencimiento" }
);
db.prestamos.createIndex({ "solicitante.rut": 1, fecha_prestamo: -1 }, { name: "idx_prestamos_solicitante" });
db.prestamos.createIndex({ "items.codigo_inventario": 1 }, { name: "idx_prestamos_items_codigo" });

// Usuarios
db.usuarios.createIndex({ username: 1 }, { unique: true, name: "uk_usuarios_username" });
db.usuarios.createIndex({ "rol.nombre": 1 }, { name: "idx_usuarios_rol" });

// Auditoría y movimientos
db.auditoria_eventos.createIndex(
  { coleccion_afectada: 1, fecha_evento: -1 },
  { name: "idx_auditoria_coleccion_fecha" }
);
db.auditoria_eventos.createIndex(
  { tipo_registro: 1, operacion: 1, fecha_evento: -1 },
  { name: "idx_auditoria_tipo_op" }
);
db.auditoria_eventos.createIndex(
  { referencia_codigo: 1, fecha_evento: -1 },
  { name: "idx_auditoria_referencia" }
);

print(">> Colecciones creadas correctamente: " + db.getCollectionNames().join(", "));

// =============================================================================
// EVALUACIÓN PARCIAL N° 3 — TALLER DE BASE DE DATOS (BDY1103)
// Archivo 02: Migración y carga inicial de datos reales (desde modelo Oracle EV2)
// =============================================================================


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

// =============================================================================
// EVALUACIÓN PARCIAL N° 3 — TALLER DE BASE DE DATOS (BDY1103)
// Archivo 03: Pruebas completas de operaciones CRUD y consultas de negocio
// =============================================================================


print("=================================================================");
print("INICIO DE PRUEBAS CRUD — PROYECTO INVENTARIO TELECOMUNICACIONES");
print("=================================================================");

// =============================================================================
// BLOQUE 1: CREATE (insertOne / insertMany + validaciones de integridad)
// =============================================================================
print("\n--- [1. CREATE] Alta de nuevo equipo con esquema polimórfico ---");

const resNuevoEquipo = db.equipos.insertOne({
  codigo_inventario: "RED-099",
  nombre: "Switch PoE Laboratorio",
  descripcion: "Switch administrable PoE+ para prácticas de telefonía IP y APs",
  categoria: "EQUIPOS DE RED",
  marca: "Cisco",
  modelo: "Catalyst 2960-X",
  numero_serie: "FOC2960X-LAB99",
  cantidad: NumberInt(1),
  valor_clp: NumberInt(380000),
  estado: "DISPONIBLE",
  fecha_adquisicion: ISODate("2026-11-15T00:00:00Z"),
  espacio: {
    nombre: "Laboratorio de Redes",
    tipo: "LABORATORIO",
    ubicacion: "Sector Telecomunicaciones",
    responsable: "Profesor de Especialidad",
    tasa_mantencion: 0.15
  },
  especificaciones: {
    capa: "L2+",
    puertos_rj45: 48,
    puertos_poe_plus: 48,
    presupuesto_poe_watts: 370,
    uplinks_sfp: 4,
    administrable: true,
    soporta_vlan: true
  },
  mantenciones: [],
  observaciones: "Ingresado para laboratorio de VoIP y redes inalámbricas"
});
print("Equipo RED-099 insertado con _id: " + resNuevoEquipo.insertedId);

// Prueba de índice único parcial: herramienta SIN numero_serie (debe pasar)
const resHerramienta = db.equipos.insertOne({
  codigo_inventario: "HER-003",
  nombre: "Crimpadora RJ45 / RJ11",
  descripcion: "Pinza crimpadora profesional para cableado estructurado",
  categoria: "HERRAMIENTAS",
  marca: "Genérica",
  modelo: "HT-568R",
  cantidad: NumberInt(8),
  valor_clp: NumberInt(12000),
  estado: "DISPONIBLE",
  fecha_adquisicion: ISODate("2026-11-20T00:00:00Z"),
  espacio: {
    nombre: "Taller de Electrónica",
    tipo: "TALLER",
    ubicacion: "Sector Electrónica",
    responsable: "Profesor de Especialidad",
    tasa_mantencion: 0.10
  },
  especificaciones: {
    conectores_soportados: ["RJ45", "RJ11", "RJ12"],
    incluye_pelacables: true
  },
  mantenciones: [],
  observaciones: "Sin número de serie individual (validación de índice parcial)"
});
print("Herramienta HER-003 (sin numero_serie) insertada con _id: " + resHerramienta.insertedId);

// Prueba negativa de $jsonSchema: intentar insertar equipo con estado inválido y valor negativo
print("\n--- [1.1 CREATE - Validación $jsonSchema] Intento con datos inválidos ---");
try {
  db.equipos.insertOne({
    codigo_inventario: "ERR-001",
    nombre: "Equipo Inválido",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    cantidad: NumberInt(-2),
    valor_clp: NumberInt(-5000),
    estado: "ESTADO_INEXISTENTE",
    espacio: {
      nombre: "Laboratorio de Redes",
      tipo: "LABORATORIO",
      ubicacion: "Sector Telecomunicaciones",
      responsable: "Profesor de Especialidad",
      tasa_mantencion: 0.15
    }
  });
} catch (err) {
  print("Validación $jsonSchema bloqueó la inserción correctamente -> Código " + err.code + ": " + err.message);
}

// Prueba negativa de unicidad: intentar duplicar codigo_inventario
print("\n--- [1.2 CREATE - Índice único] Intento de duplicar codigo_inventario ---");
try {
  db.equipos.insertOne({
    codigo_inventario: "RED-001",
    nombre: "Router Duplicado",
    categoria: "EQUIPOS DE RED",
    marca: "Cisco",
    cantidad: NumberInt(1),
    estado: "DISPONIBLE",
    espacio: {
      nombre: "Laboratorio de Redes",
      tipo: "LABORATORIO",
      ubicacion: "Sector Telecomunicaciones",
      responsable: "Profesor de Especialidad",
      tasa_mantencion: 0.15
    }
  });
} catch (err) {
  print("Índice único uk_equipos_codigo bloqueó duplicado -> Código " + err.code + ": " + err.message.split("\n")[0]);
}

// Registrar 2 préstamos vencidos (equivalente a prueba 2 de EV2 PL/SQL)
print("\n--- [1.3 CREATE - Préstamos] Registro de préstamos con detalle embebido ---");

function registrarPrestamo(codigoPrestamo, rutSolicitante, codigosEquipos, diasRelativosDevolucion, usuarioOp) {
  const persona = db.personas.findOne({ rut: rutSolicitante, estado: "ACTIVO" });
  if (!persona) {
    throw new Error("Solicitante no encontrado o inactivo: " + rutSolicitante);
  }

  const items = [];
  for (const codigo of codigosEquipos) {
    const equipo = db.equipos.findOne({ codigo_inventario: codigo });
    if (!equipo || equipo.estado !== "DISPONIBLE") {
      throw new Error("Equipo " + codigo + " no existe o no está DISPONIBLE (estado actual: " + (equipo ? equipo.estado : "INEXISTENTE") + ")");
    }
    items.push({
      equipo_id: equipo._id,
      codigo_inventario: equipo.codigo_inventario,
      nombre_equipo: equipo.nombre + " " + (equipo.modelo || ""),
      cantidad: NumberInt(1),
      estado_salida: "DISPONIBLE",
      estado_devolucion: null,
      observacion: "Entregado en buenas condiciones"
    });
  }

  const ahora = new Date();
  const fechaProgramada = new Date(ahora.getTime() + diasRelativosDevolucion * 24 * 60 * 60 * 1000);
  const nombreStr = [
    persona.nombre_completo.nombre,
    persona.nombre_completo.apellido_paterno,
    persona.nombre_completo.apellido_materno
  ].filter(Boolean).join(" ");

  const resPrest = db.prestamos.insertOne({
    codigo_prestamo: codigoPrestamo,
    fecha_prestamo: ahora,
    fecha_devolucion_programada: fechaProgramada,
    fecha_devolucion_real: null,
    estado: "PRESTADO",
    solicitante: {
      persona_id: persona._id,
      rut: persona.rut,
      nombre_completo: nombreStr,
      tipo: persona.tipo,
      curso: persona.curso ? (persona.curso.nivel + " " + persona.curso.letra) : null
    },
    items: items,
    observacion: "Préstamo registrado desde operativa de pañol",
    registrado_por: usuarioOp
  });

  // Actualizar estado de los equipos a PRESTADO y registrar auditoría
  db.equipos.updateMany(
    { codigo_inventario: { $in: codigosEquipos } },
    { $set: { estado: "PRESTADO" } }
  );

  db.auditoria_eventos.insertOne({
    fecha_evento: new Date(),
    tipo_registro: "MOVIMIENTO",
    coleccion_afectada: "prestamos",
    operacion: "PRESTAMO",
    referencia_codigo: codigoPrestamo,
    usuario_responsable: usuarioOp,
    descripcion: "Préstamo emitido a " + nombreStr + " (" + codigosEquipos.join(", ") + ")",
    detalle: {
      rut_solicitante: persona.rut,
      equipos: codigosEquipos,
      fecha_devolucion_programada: fechaProgramada
    }
  });

  return resPrest.insertedId;
}

const p1 = registrarPrestamo("PREST-2026-0001", "22222222-2", ["RED-002"], -5, "encargado_lab");
print("Préstamo PREST-2026-0001 registrado (vencido hace 5 días) -> _id: " + p1);

const p2 = registrarPrestamo("PREST-2026-0002", "33333333-3", ["PC-001", "RED-099"], -10, "encargado_lab");
print("Préstamo PREST-2026-0002 registrado con 2 ítems (vencido hace 10 días) -> _id: " + p2);

// Prueba de control de negocio: intentar prestar equipo ya PRESTADO (equivalente a prueba 4 EV2)
print("\n--- [1.4 CREATE - Regla de negocio] Intento de prestar equipo ya prestado ---");
try {
  registrarPrestamo("PREST-2026-0003", "22222222-2", ["RED-002"], 7, "encargado_lab");
} catch (err) {
  print("Control de disponibilidad funcionando -> " + err.message);
}

// =============================================================================
// BLOQUE 2: READ (find, filtros polimórficos, proyecciones y agregaciones)
// =============================================================================
print("\n--- [2.1 READ] Consulta directa de equipos disponibles en Laboratorio de Redes (sin JOIN) ---");
const redDisponibles = db.equipos.find(
  {
    categoria: "EQUIPOS DE RED",
    "espacio.nombre": "Laboratorio de Redes",
    estado: "DISPONIBLE"
  },
  {
    _id: 0,
    codigo_inventario: 1,
    nombre: 1,
    marca: 1,
    modelo: 1,
    "espacio.nombre": 1,
    estado: 1
  }
).sort({ codigo_inventario: 1 }).toArray();
print("Cantidad de equipos de red disponibles en Laboratorio de Redes: " + redDisponibles.length);
printjson(redDisponibles);

print("\n--- [2.2 READ] Consulta sobre atributo polimórfico (equipos con PoE o CPU i5 7ma Gen) ---");
const equiposPolimorficos = db.equipos.find(
  {
    $or: [
      { "especificaciones.puertos_poe_plus": { $gte: 24 } },
      { "especificaciones.procesador": "Intel Core i5 7ma Gen" }
    ]
  },
  {
    _id: 0,
    codigo_inventario: 1,
    nombre: 1,
    modelo: 1,
    especificaciones: 1
  }
).sort({ codigo_inventario: 1 }).toArray();
print("Equipos encontrados por atributos específicos: " + equiposPolimorficos.length);
printjson(equiposPolimorficos);

print("\n--- [2.3 READ] Consulta de préstamos con detalle embebido (reemplaza vista VW_PRESTAMOS sin JOIN) ---");
const prestamosActivos = db.prestamos.find(
  { estado: "PRESTADO" },
  {
    _id: 0,
    codigo_prestamo: 1,
    estado: 1,
    "solicitante.nombre_completo": 1,
    "solicitante.curso": 1,
    "items.codigo_inventario": 1,
    "items.nombre_equipo": 1,
    fecha_devolucion_programada: 1
  }
).toArray();
printjson(prestamosActivos);

print("\n--- [2.4 READ - Agregación 1] Stock disponible y patrimonio por categoría (equiv. PKG_INVENTARIO) ---");
const resumenCategorias = db.equipos.aggregate([
  {
    $group: {
      _id: "$categoria",
      total_registros: { $sum: 1 },
      unidades_totales: { $sum: "$cantidad" },
      disponibles: {
        $sum: { $cond: [{ $eq: ["$estado", "DISPONIBLE"] }, 1, 0] }
      },
      en_reparacion: {
        $sum: { $cond: [{ $eq: ["$estado", "EN REPARACION"] }, 1, 0] }
      },
      valor_patrimonial_activo: {
        $sum: {
          $cond: [
            { $not: { $in: ["$estado", ["BAJA", "PERDIDO"]] } },
            { $multiply: [{ $ifNull: ["$valor_clp", 0] }, "$cantidad"] },
            0
          ]
        }
      }
    }
  },
  { $sort: { total_registros: -1 } }
]).toArray();
printjson(resumenCategorias);

print("\n--- [2.5 READ - Agregación 2] Provisión de mantención por recinto (equiv. RECORD/VARRAY EV1) ---");
const provisionEspacios = db.equipos.aggregate([
  { $match: { estado: { $nin: ["BAJA", "PERDIDO"] } } },
  {
    $group: {
      _id: "$espacio.nombre",
      tasa_mantencion: { $first: "$espacio.tasa_mantencion" },
      total_unidades: { $sum: "$cantidad" },
      valor_total_clp: {
        $sum: { $multiply: [{ $ifNull: ["$valor_clp", 0] }, "$cantidad"] }
      }
    }
  },
  {
    $project: {
      _id: 0,
      espacio: "$_id",
      total_unidades: 1,
      tasa_pct: { $multiply: ["$tasa_mantencion", 100] },
      valor_total_clp: 1,
      provision_mantencion_clp: {
        $round: [{ $multiply: ["$valor_total_clp", "$tasa_mantencion"] }, 0]
      }
    }
  },
  { $sort: { valor_total_clp: -1, total_unidades: -1 } }
]).toArray();
printjson(provisionEspacios);

// =============================================================================
// BLOQUE 3: UPDATE (updateOne, updateMany, $set, $push, operador posicional $)
// =============================================================================
print("\n--- [3.1 UPDATE - Procesamiento masivo] Marcar préstamos vencidos como ATRASADO ---");
const hoy = new Date();
const vencidos = db.prestamos.find({
  estado: "PRESTADO",
  fecha_devolucion_programada: { $lt: hoy }
}).toArray();

const resMora = db.prestamos.updateMany(
  { estado: "PRESTADO", fecha_devolucion_programada: { $lt: hoy } },
  {
    $set: {
      estado: "ATRASADO",
      observacion: "Marcado como atrasado automáticamente por proceso de control"
    }
  }
);
print("Préstamos vencidos actualizados a ATRASADO: " + resMora.modifiedCount);

if (vencidos.length > 0) {
  const logsMora = vencidos.map(p => ({
    fecha_evento: new Date(),
    tipo_registro: "MOVIMIENTO",
    coleccion_afectada: "prestamos",
    operacion: "AJUSTE_MORA",
    referencia_codigo: p.codigo_prestamo,
    usuario_responsable: "sistema_batch",
    descripcion: "Detección automática de préstamo vencido para " + p.solicitante.nombre_completo,
    detalle: {
      equipos_comprometidos: p.items.map(i => i.codigo_inventario),
      fecha_programada: p.fecha_devolucion_programada
    }
  }));
  db.auditoria_eventos.insertMany(logsMora);
  print("Eventos AJUSTE_MORA registrados en auditoria_eventos: " + logsMora.length);
}

print("\n--- [3.2 UPDATE - $push en arreglo embebido] Ingresar mantención correctiva a RED-001 ---");
const resMant = db.equipos.updateOne(
  { codigo_inventario: "RED-001" },
  {
    $set: { estado: "EN REPARACION" },
    $push: {
      mantenciones: {
        fecha_ingreso: new Date(),
        fecha_salida: null,
        tipo: "CORRECTIVA",
        descripcion: "Reemplazo de fuente de poder y revisión de puerto consola",
        tecnico: "Técnico Redes Senior",
        costo_clp: NumberInt(45000),
        estado: "EN_PROCESO"
      }
    }
  }
);
print("Equipo RED-001 actualizado (modifiedCount): " + resMant.modifiedCount);
printjson(
  db.equipos.findOne(
    { codigo_inventario: "RED-001" },
    { _id: 0, codigo_inventario: 1, estado: 1, mantenciones: 1 }
  )
);

print("\n--- [3.3 UPDATE - Devolución con operador posicional $] Devolver equipo RED-002 ---");
const resDev = db.prestamos.updateOne(
  { codigo_prestamo: "PREST-2026-0001", "items.codigo_inventario": "RED-002" },
  {
    $set: {
      estado: "DEVUELTO",
      fecha_devolucion_real: new Date(),
      "items.$.estado_devolucion": "OPERATIVO_CON_OBSERVACION_ATRASO",
      "items.$.observacion": "Devuelto con 5 días de atraso, hardware sin daños"
    }
  }
);
db.equipos.updateOne(
  { codigo_inventario: "RED-002" },
  { $set: { estado: "DISPONIBLE" } }
);
db.auditoria_eventos.insertOne({
  fecha_evento: new Date(),
  tipo_registro: "MOVIMIENTO",
  coleccion_afectada: "prestamos",
  operacion: "DEVOLUCION",
  referencia_codigo: "PREST-2026-0001",
  usuario_responsable: "encargado_lab",
  descripcion: "Devolución registrada para Switch RED-002; equipo vuelve a DISPONIBLE",
  detalle: { codigo_inventario: "RED-002", estado_equipo_nuevo: "DISPONIBLE" }
});
print("Devolución de PREST-2026-0001 confirmada (modifiedCount): " + resDev.modifiedCount);

print("\n--- [3.4 UPDATE - Sincronización de dato embebido] Cambiar responsable de Laboratorio de Redes ---");
const resSync = db.equipos.updateMany(
  { "espacio.nombre": "Laboratorio de Redes" },
  { $set: { "espacio.responsable": "Mitccio Morales — Jefe de Laboratorio" } }
);
print("Documentos sincronizados en Laboratorio de Redes: " + resSync.modifiedCount);

// =============================================================================
// BLOQUE 4: DELETE (deleteOne, deleteMany y criterio de baja lógica)
// =============================================================================
print("\n--- [4.1 DELETE - deleteOne] Inserción y eliminación controlada de equipo temporal ---");
db.equipos.insertOne({
  codigo_inventario: "TEST-DEL-01",
  nombre: "Adaptador de Prueba Temporal",
  descripcion: "Registro temporal para validar eliminación física en pruebas",
  categoria: "CABLEADO",
  marca: "Genérica",
  modelo: "USB-RJ45-TEST",
  cantidad: NumberInt(1),
  valor_clp: NumberInt(9990),
  estado: "DISPONIBLE",
  fecha_adquisicion: new Date(),
  espacio: {
    nombre: "Bodega de Telecomunicaciones",
    tipo: "BODEGA",
    ubicacion: "Sector Telecomunicaciones",
    responsable: "Encargado de Inventario",
    tasa_mantencion: 0.05
  },
  especificaciones: { interfaz: "USB-C a Gigabit" },
  mantenciones: [],
  observaciones: "Documento temporal de prueba"
});

// Registrar traza de auditoría antes de eliminar físicamente
db.auditoria_eventos.insertOne({
  fecha_evento: new Date(),
  tipo_registro: "AUDITORIA",
  coleccion_afectada: "equipos",
  operacion: "DELETE",
  referencia_codigo: "TEST-DEL-01",
  usuario_responsable: "admin",
  descripcion: "Eliminación física de registro temporal de prueba TEST-DEL-01",
  detalle: { motivo: "Validación CRUD operación Delete" }
});

const resDelOne = db.equipos.deleteOne({ codigo_inventario: "TEST-DEL-01" });
print("Resultado deleteOne sobre TEST-DEL-01 (deletedCount): " + resDelOne.deletedCount);

print("\n--- [4.2 DELETE - deleteMany] Limpieza masiva de eventos temporales de prueba ---");
db.auditoria_eventos.insertMany([
  {
    fecha_evento: new Date(),
    tipo_registro: "PRUEBA_TEMPORAL",
    coleccion_afectada: "equipos",
    operacion: "PING_TEST",
    referencia_codigo: "TMP-1",
    usuario_responsable: "admin",
    descripcion: "Evento temporal 1 para prueba deleteMany",
    detalle: null
  },
  {
    fecha_evento: new Date(),
    tipo_registro: "PRUEBA_TEMPORAL",
    coleccion_afectada: "equipos",
    operacion: "PING_TEST",
    referencia_codigo: "TMP-2",
    usuario_responsable: "admin",
    descripcion: "Evento temporal 2 para prueba deleteMany",
    detalle: null
  }
]);
const resDelMany = db.auditoria_eventos.deleteMany({ tipo_registro: "PRUEBA_TEMPORAL" });
print("Eventos temporales eliminados con deleteMany (deletedCount): " + resDelMany.deletedCount);

// =============================================================================
// RESUMEN FINAL DE VERIFICACIÓN
// =============================================================================
print("\n=================================================================");
print("RESUMEN FINAL DE ESTADO EN BASE DE DATOS telecom_inventario");
print("=================================================================");
print("Total equipos registrados : " + db.equipos.countDocuments());
print("Total personas            : " + db.personas.countDocuments());
print("Total préstamos           : " + db.prestamos.countDocuments());
print("Total usuarios            : " + db.usuarios.countDocuments());
print("Total eventos auditoría   : " + db.auditoria_eventos.countDocuments());

print("\nÚltimos 5 eventos registrados en auditoria_eventos:");
printjson(
  db.auditoria_eventos.find(
    {},
    { _id: 0, fecha_evento: 1, tipo_registro: 1, operacion: 1, referencia_codigo: 1, descripcion: 1 }
  ).sort({ fecha_evento: -1 }).limit(5).toArray()
);
