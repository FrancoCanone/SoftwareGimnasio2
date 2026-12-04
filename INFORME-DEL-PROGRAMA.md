# Informe del programa — Imagen Gym

Fecha: 04/12/2026 · Versión instalada: 1.1.3 · Próxima versión: 1.1.4

---

## 1. Qué es y cómo funciona

Imagen Gym es un programa de escritorio para Windows que maneja los clientes, planes, pagos y asistencias del gimnasio, y que abre el molinete de la entrada cuando la cuota del cliente está al día.

Aunque se ve como un programa, por dentro son dos partes:

| Parte | Qué hace | Tecnología |
|---|---|---|
| **El "motor"** (backend) | Guarda y lee los datos, decide si alguien puede entrar, habla con el Arduino del molinete, busca actualizaciones | Java 21 + Spring Boot 4.1 |
| **Las pantallas** (frontend) | Todo lo que se ve y se toca | React 19 + Vite |
| **La base de datos** | Donde quedan guardados los datos | MySQL (XAMPP), base `gimnasio_nuevo` |

Al abrir el programa:
1. Se fija que no haya otro Imagen Gym abierto (si lo hay, solo trae la ventana al frente).
2. Arranca el motor en `http://localhost:8080`.
3. Se conecta al Arduino (lo detecta solo; si no, usa COM8).
4. Abre Edge (o Chrome) en "modo app", sin barra de direcciones, así parece un programa normal.

Desde el celular se entra por Tailscale a la misma dirección. Cerrar la ventana en el celular no apaga nada.

---

## 2. Pantallas

| Pantalla | Para qué sirve |
|---|---|
| **Panel principal** | Clientes activos, asistencias de hoy, ingresos rechazados y cuotas vencidas |
| **Registro de clientes** | Alta de clientes nuevos |
| **Planes** | Crear, editar, activar/desactivar planes y precios |
| **Registro de pagos** | Cobrar una cuota; calcula solo el vencimiento según el plan |
| **Ver clientes** | Lista completa con buscador y filtros (estado, plan, edad, fecha de ingreso, orden), detalle de cada cliente con su historial de pagos, editar/borrar clientes y pagos, descargar y cargar la base completa |
| **Estadísticas** | Ingresos y asistencias por mes, clientes que más vienen |
| **Modo ingreso** | La pantalla del molinete: el cliente escribe su DNI y entra si está al día. En diciembre tiene la decoración navideña |

---

## 3. Funciones importantes del motor

- **Control de ingreso y molinete:** con el DNI busca el último pago. Si no venció, registra la asistencia como ACEPTADA y manda `OPEN` al Arduino, que se cierra solo a los 5 segundos. Si venció o no tiene pagos, queda RECHAZADA y el molinete no se abre. **Esta parte funciona bien y no se tocó.**
- **Conteo de visitas:** una visita es un día distinto con al menos un ingreso aceptado. Es la misma regla en el panel, en el ingreso y en el detalle del cliente.
- **Respaldo:** "Descargar BDD completa" arma un `.zip` con todos los datos y muestra una ventanita con el avance, Cancelar y Listo. "Cargar base completa" lo vuelve a importar sin duplicar nada.
- **Actualizaciones automáticas:** cada una hora se fija en GitHub si hay una versión nueva. Si la hay, la descarga sola y muestra el aviso "Actualización disponible". Al tocarlo, instala y vuelve a abrir el programa.
- **Cierre del programa:** si se cierra la ventana principal con la X, el programa se apaga a los 6 segundos, salvo que la pantalla de ingreso siga abierta (para no dejar el molinete sin funcionar). Recargar con F5 no lo apaga.

---

## 4. Datos que guarda

| Tabla | Datos principales |
|---|---|
| **clientes** | nombre, apellido, DNI (único), celular, dirección, ocupación, actividad previa, observaciones, peso, altura, fecha de nacimiento, fecha de ingreso |
| **planes** | nombre, precio, duración en días, descripción, activo |
| **pagos** | cliente, plan, monto, método de pago, fecha de pago, fecha de vencimiento, observaciones |
| **asistencias** | cliente, fecha y hora, estado (ACEPTADO / RECHAZADO), observación |

Borrar un cliente borra también sus pagos y asistencias (el programa pide confirmación antes).

---

## 5. Revisión de sobreingeniería

**Conclusión: no hay sobreingeniería.** Es un programa chico (unas 7.500 líneas en total) y armado de forma directa. Las partes que parecen complicadas resuelven problemas reales:

- La espera de 6 segundos al cerrar evita que F5 apague el programa.
- El "latido" del modo ingreso evita abrir dos pantallas de ingreso y apagar el molinete por error.
- El bloqueo de una sola instancia evita que dos copias se peleen por el puerto 8080 y por el Arduino.
- Los avisos (toasts) y el diálogo de confirmación son propios y muy cortos (26 y 11 líneas), en vez de librerías pesadas.
- Las pantallas usan solo dos librerías: React y el selector de fechas.

Lo que sí había era **código sin uso** y **algunas cosas repetidas o desordenadas**. Eso se limpió (ver punto 6).

---

## 6. Limpieza y reorganización hecha (04/12/2026)

### Se borró (no lo usaba nadie)
- **Motor, consultas que ninguna pantalla pedía:**
  - `GET /api/clientes/{id}`
  - `GET /api/pagos/{id}` y `GET /api/pagos/cliente/{id}/estado`
  - `GET /api/asistencias`, `/asistencias/total-historico` y `/asistencias/cliente/{id}`
  - `GET /api/planes/{id}` y `/planes/buscar`
  - Las búsquedas a la base que solo usaban esas consultas.
- **Pantallas, funciones sin uso:** `obtenerTotalHistorico`, `obtenerAsistenciasDeCliente`, `notificarInfo` (y su estilo) y `formatearObservacion`.
- **Imágenes sobrantes de la plantilla de Vite:** `hero.png`, `react.svg`, `vite.svg` e `icons.svg`.
- **59 archivos viejos en `static/assets`:** eran compilaciones anteriores que se acumulaban porque se copiaba encima sin borrar. Ahora quedan solo los 6 de la versión actual, y el `.exe` va a pesar un poco menos.
- **Jackson 2:** era una librería duplicada. La pantalla de actualizaciones ahora usa el mismo lector de JSON que trae Spring y que ya usa el respaldo.

### Se reorganizó
- **Fechas en un solo lugar:** `formatearFecha` estaba copiada en 4 pantallas y `calcularEdad` en otra. Ahora las dos están en `lib/fechas.js`, junto con `fechaHoyIso`.
- **`ClientesLista.jsx` pasó de 736 a 503 líneas.** Se separaron dos ventanas en archivos propios:
  - `DetalleCliente.jsx`: datos del cliente e historial de pagos.
  - `EditarPago.jsx`: corregir un pago.
- **Prolijidad:** se acomodó la sangría de `/vencidos` y se sacaron dos avisos del lint.

### Cómo se verificó que no se rompiera nada
- Las pantallas compilan sin errores. El lint quedó con 1 solo aviso, de `Navidad.jsx`, que es inofensivo.
- El motor compila sin errores.
- Con el programa real y la base de copia:
  - Todas las consultas que usan las pantallas responden bien (200).
  - Las que se borraron ya no existen (404/405).
  - Se probó cada pantalla: panel con las cuotas vencidas y sus fechas, filtros de Ver clientes (296 vencidos; 80 entre 30 y 40 años), detalle del cliente, ventana de editar pago con plan, monto y fecha cargados, registro de pagos, estadísticas, planes, registro de clientes (fecha de hoy bien puesta) y pantalla de ingreso.
  - El chequeo de actualizaciones con GitHub sigue funcionando: no da error y detecta que 1.1.3 es la última.
  - La consola del navegador no muestra errores.
- **Sin probar a propósito:**
  - Ingresar un DNI en el modo ingreso, porque registra una asistencia real y abre el molinete.
  - Guardar un pago editado, porque recalcula el vencimiento en la base. Ese código es el mismo de antes; solo cambió de archivo.

---

## 7. Pendientes y recomendaciones (no urgentes)

| # | Tema | Por qué importa | Prioridad |
|---|---|---|---|
| 1 | **Límite de 1 MB al cargar un respaldo** | Spring trae ese límite de fábrica. Si la base crece, "Cargar base completa" podría fallar con un `.zip` grande. Se arregla con 2 líneas en `application.properties` | Media |
| 2 | **Errores genéricos en Pagos, Planes y Asistencias** | Cuando algo no se encuentra devuelven "error 500" en vez de un mensaje claro. En el uso normal no pasa, porque las pantallas siempre mandan datos que existen | Baja |
| 3 | **La lógica de pagos y asistencias está en los Controllers** | Clientes tiene su "Service" y el resto no. Funciona igual; es solo orden. Moverlo toca el flujo del molinete, así que conviene dejarlo como está | Baja |
| 4 | **Casi no hay tests automáticos** | Hay un solo test, el que viene por defecto. Hoy se prueba todo a mano antes de cada versión | Baja |
| 5 | **`POST /api/molinete/abrir` no lo usa ninguna pantalla** | Abre el molinete sin DNI. No se tocó por pedido ("el molinete no se toca"). La red es cerrada (Tailscale), así que no es un riesgo hoy | Info |
| 6 | **Carteles de XAMPP al actualizar** | En el panel de XAMPP, en Config, destildar "Check default ports on startup". Lo ideal es instalar MySQL como servicio de Windows | Hacer en la PC del gimnasio |

---

## 8. Cómo publicar una versión nueva (recordatorio)

1. Cambiar `app.version` en `src/main/resources/application.properties`.
2. Compilar las pantallas: `npm run build` en `frontend`.
3. **Borrar** `src/main/resources/static` y copiar ahí el contenido de `frontend/dist`. Borrar primero evita que se acumulen archivos viejos.
4. `mvnw clean package`, recrear `target\entrada` con el `.jar` y armar el `.exe` con `jpackage` usando `--app-version X.Y.Z` y el mismo `--win-upgrade-uuid`.
5. Commit y push; crear en GitHub la Release `vX.Y.Z` con el `.exe` adjunto. Los gimnasios la reciben solos en menos de una hora.
