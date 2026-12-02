# Guía de ejecución en MongoDB Compass — Proyecto Inventario Telecomunicaciones

Esta carpeta contiene los scripts listos para levantar, poblar y probar la base de datos **`telecom_inventario`** en MongoDB (versión 6 o 7) desde **MongoDB Compass** y su consola integrada **`_MONGOSH`**.

## Archivos incluidos

1. `01_creacion_colecciones_e_indices.js`: crea las 5 colecciones (`equipos`, `personas`, `prestamos`, `usuarios`, `auditoria_eventos`) con sus reglas `$jsonSchema` y los índices de rendimiento e integridad (incluido el índice único parcial para `numero_serie`).
2. `02_carga_datos_iniciales.js`: migra los datos reales del proyecto anterior (3 usuarios con roles/permisos embebidos, 3 personas —profesor y alumnos con curso embebido— y los **91 equipos** del inventario de Telecomunicaciones).
3. `03_pruebas_crud_y_consultas.js`: ejecuta el set completo de pruebas **Create, Read, Update y Delete**, validaciones negativas (`$jsonSchema`, índice único, control de disponibilidad), actualizaciones embebidas y pipelines de agregación equivalentes a los reportes de EV1 y EV2.
4. `ev3_script_completo_compass.js`: reúne los tres pasos anteriores en un único archivo para ejecutar de una sola vez.
5. `resultado_ejecucion_crud.txt`: salida real obtenida al ejecutar los scripts en MongoDB 7.

## Cómo ejecutarlo paso a paso en MongoDB Compass

### Opción A: Usando `load()` en la consola `_MONGOSH` de Compass (recomendada)

1. Abre **MongoDB Compass** y conéctate a tu instancia local (`mongodb://localhost:27017`) o a tu clúster de **MongoDB Atlas**.
2. En la barra inferior de Compass, haz clic en **`>_ MONGOSH`** para abrir la consola interactiva.
3. Ejecuta los scripts en orden usando la ruta donde descargaste la carpeta (en Windows usa barras `/` o doble barra `\\`):

```javascript
load("C:/ruta/a/EV3TBDD/mongodb/01_creacion_colecciones_e_indices.js")
load("C:/ruta/a/EV3TBDD/mongodb/02_carga_datos_iniciales.js")
load("C:/ruta/a/EV3TBDD/mongodb/03_pruebas_crud_y_consultas.js")
```

*(Si prefieres ejecutar todo de una sola vez: `load("C:/ruta/a/EV3TBDD/mongodb/ev3_script_completo_compass.js")`.)*

4. Presiona el botón de **actualizar (Refresh)** en el panel izquierdo de Compass: aparecerá la base de datos **`telecom_inventario`** con las 5 colecciones cargadas.

### Opción B: Desde terminal con `mongosh`

```bash
mongosh "mongodb://localhost:27017" --file 01_creacion_colecciones_e_indices.js
mongosh "mongodb://localhost:27017" --file 02_carga_datos_iniciales.js
mongosh "mongodb://localhost:27017" --file 03_pruebas_crud_y_consultas.js
```

## Cómo revisar visualmente los datos en MongoDB Compass

Una vez cargada la base `telecom_inventario`, puedes recorrer cada pestaña gráfica de Compass para mostrar en vivo durante la presentación:

- **Pestaña Documents (Filtro rápido):** en la colección `equipos`, prueba pegar en la barra `Filter`:
  - `{ "categoria": "EQUIPOS DE RED", "estado": "DISPONIBLE" }`
  - `{ "especificaciones.puertos_poe_plus": { "$gte": 24 } }`
  - `{ "espacio.nombre": "Taller de Electrónica" }`
- **Pestaña Validation:** en cada colección verás activa la regla `$jsonSchema` en modo `strict / error`.
- **Pestaña Indexes:** en `equipos` podrás verificar `uk_equipos_codigo`, `uk_equipos_serie_parcial` (con su `partialFilterExpression`), y los índices compuestos.
- **Pestaña Aggregations:** puedes cargar cualquiera de los pipelines de `03_pruebas_crud_y_consultas.js` (stock y patrimonio por categoría o provisión de mantención por recinto) y ver el resultado etapa por etapa.
- **Colección `prestamos` y `auditoria_eventos`:** muestra los documentos con arreglos embebidos (`items`) y la trazabilidad completa de operaciones sin necesidad de hacer `JOIN`.
