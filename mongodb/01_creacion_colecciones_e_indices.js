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
