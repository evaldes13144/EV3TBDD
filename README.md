# Evaluación Parcial N° 3 — Taller de Base de Datos (BDY1103)

**Sistema de Gestión de Recursos para el Área de Telecomunicaciones (MongoDB)**  
Duoc UC · Escuela de Ingeniería Informática  
**Integrantes:** Sebastián Salinas, Benjamín Pérez, Eduardo Valdés, Omar Muñoz  
**Docente:** Mitccio Camilo Morales Ruiz

## Estructura del repositorio

- `mongodb/` — Scripts ejecutables en **MongoDB Compass (`_MONGOSH`)** y `mongosh`:
  - `01_creacion_colecciones_e_indices.js`: base `telecom_inventario`, 5 colecciones con `$jsonSchema` estricto y 16 índices (incluye índice único parcial en `numero_serie`).
  - `02_carga_datos_iniciales.js`: migración de los datos reales desde Oracle EV2 (3 usuarios con permisos embebidos, 3 personas y 91 equipos reales).
  - `03_pruebas_crud_y_consultas.js`: pruebas verificadas Create, Read, Update y Delete, controles negativos (`121`, `E11000`), agregaciones de patrimonio/provisión y auditoría.
  - `ev3_script_completo_compass.js`: versión consolidada para ejecutar de una sola vez en Compass.
  - `resultado_ejecucion_crud.txt`: salida real obtenida en MongoDB 7.0.
  - `README_COMPASS.md`: guía paso a paso para ejecutar y revisar todo dentro de MongoDB Compass.
- `diagramas/` — Diagramas en alta resolución del modelo documental, migración desde Oracle (17 tablas → 5 colecciones) y flujo CRUD.
- `documentos/` — Respaldos en PDF del informe de Google Docs y de la presentación de Google Presentaciones.

## Ejecución rápida en MongoDB Compass

Abre la consola **`>_ MONGOSH`** en MongoDB Compass y ejecuta:

```javascript
load("C:/ruta/a/EV3TBDD/mongodb/ev3_script_completo_compass.js")
```

Luego actualiza la lista de bases de datos en Compass para inspeccionar `telecom_inventario` y sus 5 colecciones (`equipos`, `personas`, `prestamos`, `usuarios`, `auditoria_eventos`).
