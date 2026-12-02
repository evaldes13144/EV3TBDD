// =============================================================================
// EVALUACIÓN PARCIAL N° 3 — TALLER DE BASE DE DATOS (BDY1103)
// Archivo 03: Pruebas completas de operaciones CRUD y consultas de negocio
// =============================================================================

db = db.getSiblingDB("telecom_inventario");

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
