import { useEffect, useState } from 'react'
import { actualizarPago } from '../api/pagos'
import { listarPlanesActivos } from '../api/planes'
import { notificarExito } from '../lib/toasts'
import CampoFecha from './CampoFecha'

// Ventana para corregir un pago ya cargado (desde el detalle del cliente)
function EditarPago({ pago, clienteId, onCerrar, onGuardado }) {
  const [planesActivos, setPlanesActivos] = useState([])
  const [formPago, setFormPago] = useState({
    planId: pago.plan.id,
    monto: pago.monto,
    metodoPago: pago.metodoPago,
    fechaPago: pago.fechaPago,
    observaciones: pago.observaciones || '',
  })
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    listarPlanesActivos()
      .then(setPlanesActivos)
      .catch((err) => setError(err.message))
  }, [])

  async function guardar(evento) {
    evento.preventDefault()
    setGuardando(true)
    setError('')

    try {
      await actualizarPago(pago.id, {
        clienteId,
        planId: Number(formPago.planId),
        monto: Number(formPago.monto),
        metodoPago: formPago.metodoPago,
        fechaPago: formPago.fechaPago,
        observaciones: formPago.observaciones,
      })
      notificarExito('Pago actualizado')
      await onGuardado()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="clientes-lista-overlay" onClick={onCerrar}>
      <div className="clientes-lista-modal" onClick={(e) => e.stopPropagation()}>
        <div className="clientes-lista-modal-header">
          <h2>Editar pago</h2>
          <button onClick={onCerrar} className="clientes-lista-cerrar">
            ✕
          </button>
        </div>

        {error && <p className="planes-alerta">{error}</p>}

        <form className="planes-form" onSubmit={guardar}>
          <label className="planes-campo">
            <span>Plan</span>
            <select
              value={formPago.planId}
              onChange={(e) => setFormPago({ ...formPago, planId: e.target.value })}
              required
            >
              <option value="" disabled>Seleccionar plan...</option>
              {planesActivos.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.nombre} (${plan.precio})
                </option>
              ))}
            </select>
          </label>

          <label className="planes-campo">
            <span>Monto</span>
            <input
              type="number"
              value={formPago.monto}
              onChange={(e) => setFormPago({ ...formPago, monto: e.target.value })}
              required
            />
          </label>

          <label className="planes-campo">
            <span>Método de pago</span>
            <select
              value={formPago.metodoPago}
              onChange={(e) => setFormPago({ ...formPago, metodoPago: e.target.value })}
            >
              <option value="EFECTIVO">Efectivo</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="TARJETA">Tarjeta</option>
            </select>
          </label>

          <CampoFecha
            label="Fecha de pago"
            value={formPago.fechaPago}
            onChange={(valor) => setFormPago({ ...formPago, fechaPago: valor })}
            required
          />

          <label className="planes-campo">
            <span>Observaciones</span>
            <textarea
              value={formPago.observaciones}
              onChange={(e) => setFormPago({ ...formPago, observaciones: e.target.value })}
            />
          </label>

          <button type="submit" className="primary" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditarPago
