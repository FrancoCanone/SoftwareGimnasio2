import { calcularEdad, formatearFecha } from '../lib/fechas'

// Ventana con todos los datos de un cliente y su historial de pagos (desde "Ver" en la base de clientes)
function DetalleCliente({ detalle, cargando, onCerrar, onEditarPago, onEliminarPago }) {
  return (
    <div className="clientes-lista-overlay" onClick={onCerrar}>
      <div className="clientes-lista-modal" onClick={(e) => e.stopPropagation()}>
        {cargando && !detalle ? (
          <p className="panel-cargando">Cargando detalle...</p>
        ) : (
          <>
            <div className="clientes-lista-modal-header">
              <h2>
                {detalle.cliente.nombre} {detalle.cliente.apellido}
              </h2>
              <button onClick={onCerrar} className="clientes-lista-cerrar">
                ✕
              </button>
            </div>

            <div className="clientes-lista-datos">
              <div>
                <span>DNI</span>
                <strong>{detalle.cliente.dni}</strong>
              </div>
              <div>
                <span>Celular</span>
                <strong>{detalle.cliente.celular}</strong>
              </div>
              <div>
                <span>Edad</span>
                <strong>{calcularEdad(detalle.cliente.fechaNacimiento)}</strong>
              </div>
              <div>
                <span>Dirección</span>
                <strong>{detalle.cliente.direccion || '-'}</strong>
              </div>
              <div>
                <span>Ocupación</span>
                <strong>{detalle.cliente.ocupacion || '-'}</strong>
              </div>
              <div>
                <span>Actividad previa</span>
                <strong>{detalle.cliente.actividadPrevia || '-'}</strong>
              </div>
              <div>
                <span>Peso</span>
                <strong>{detalle.cliente.peso ? `${detalle.cliente.peso} kg` : '-'}</strong>
              </div>
              <div>
                <span>Altura</span>
                <strong>{detalle.cliente.altura ? `${detalle.cliente.altura} m` : '-'}</strong>
              </div>
              <div>
                <span>Fecha ingreso</span>
                <strong>{formatearFecha(detalle.cliente.fechaIngreso)}</strong>
              </div>
              <div>
                <span>Visitas totales</span>
                <strong>{detalle.visitasTotales}</strong>
              </div>
            </div>

            {detalle.cliente.observaciones && (
              <p className="clientes-lista-observaciones">
                <span>Observaciones: </span>
                {detalle.cliente.observaciones}
              </p>
            )}

            <h3>Historial de pagos</h3>

            {detalle.pagos.length === 0 ? (
              <p className="panel-vacio">Este cliente todavía no tiene pagos registrados.</p>
            ) : (
              <table className="tabla-panel">
                <thead>
                  <tr>
                    <th>Fecha pago</th>
                    <th>Vence</th>
                    <th>Plan</th>
                    <th>Monto</th>
                    <th>Método</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {detalle.pagos.map((pago) => (
                    <tr key={pago.id}>
                      <td>{formatearFecha(pago.fechaPago)}</td>
                      <td>{formatearFecha(pago.fechaVencimiento)}</td>
                      <td>{pago.plan.nombre}</td>
                      <td>${pago.monto}</td>
                      <td>{pago.metodoPago}</td>
                      <td className="planes-acciones">
                        <button onClick={() => onEditarPago(pago)} className="planes-link">
                          Editar
                        </button>
                        <button onClick={() => onEliminarPago(pago)} className="planes-link planes-link-borrar">
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default DetalleCliente
