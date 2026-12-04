import { useEffect, useRef, useState } from 'react'
import { fechaHoyIso } from '../lib/fechas'
import './DescargaRespaldo.css'

function formatearTamano(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Ventana que descarga la base completa mostrando el avance, con Cancelar mientras baja y Listo al terminar
function DescargaRespaldo({ onCerrar }) {
  const [estado, setEstado] = useState('descargando') // descargando | listo | error
  const [recibidos, setRecibidos] = useState(0)
  const [total, setTotal] = useState(0)
  const [nombreArchivo, setNombreArchivo] = useState('')
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const controladorRef = useRef(null)

  useEffect(() => {
    const controlador = new AbortController()
    controladorRef.current = controlador
    descargar(controlador.signal)
    return () => controlador.abort()
  }, [intento])

  async function descargar(signal) {
    setEstado('descargando')
    setRecibidos(0)
    setTotal(0)
    setError('')

    try {
      const respuesta = await fetch('/api/respaldo/descargar', { signal })
      if (!respuesta.ok) {
        throw new Error('El programa no pudo armar el respaldo. Probá de nuevo.')
      }

      const encabezado = respuesta.headers.get('Content-Disposition') || ''
      const nombre = encabezado.match(/filename="?([^";]+)"?/)?.[1] || `respaldo-gimnasio-${fechaHoyIso()}.zip`
      setTotal(Number(respuesta.headers.get('Content-Length')) || 0)

      const lector = respuesta.body.getReader()
      const partes = []
      let bytes = 0
      while (true) {
        const { done, value } = await lector.read()
        if (done) break
        partes.push(value)
        bytes += value.length
        setRecibidos(bytes)
      }

      // Se guarda como cualquier descarga del navegador (normalmente en la carpeta Descargas)
      const url = URL.createObjectURL(new Blob(partes, { type: 'application/zip' }))
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = nombre
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10000)

      setNombreArchivo(nombre)
      setRecibidos(bytes)
      setEstado('listo')
    } catch (err) {
      if (signal.aborted) return // se cancelo o se cerro la ventana: no hay nada que mostrar
      setError(err.message)
      setEstado('error')
    }
  }

  function cancelar() {
    controladorRef.current?.abort()
    onCerrar()
  }

  const porcentaje = total > 0 ? Math.min(100, Math.round((recibidos / total) * 100)) : null

  return (
    <div className="descarga-fondo">
      <div className="descarga-ventana" role="dialog" aria-modal="true" aria-labelledby="descarga-titulo">
        <h2 id="descarga-titulo">Descargar base completa</h2>

        {estado === 'descargando' && (
          <>
            <p className="descarga-texto">
              {recibidos === 0 ? 'Armando el respaldo...' : `Descargando... ${formatearTamano(recibidos)}`}
              {porcentaje !== null && recibidos > 0 && ` de ${formatearTamano(total)}`}
            </p>
            <div className="descarga-barra">
              <div
                className={`descarga-barra-relleno${porcentaje === null || recibidos === 0 ? ' indeterminada' : ''}`}
                style={porcentaje !== null && recibidos > 0 ? { width: `${porcentaje}%` } : undefined}
              />
            </div>
            <div className="descarga-botones">
              <button type="button" className="planes-boton-secundario" onClick={cancelar}>
                Cancelar
              </button>
            </div>
          </>
        )}

        {estado === 'listo' && (
          <>
            <div className="descarga-resultado">
              <span className="descarga-icono descarga-icono-ok" aria-hidden="true">✓</span>
              <p className="descarga-texto">
                <strong>Respaldo descargado</strong>
                Se guardó <b>{nombreArchivo}</b> ({formatearTamano(recibidos)}) en la carpeta
                de Descargas. Guardalo en un pendrive o en la nube para tener una copia fuera de la PC.
              </p>
            </div>
            <div className="descarga-botones">
              <button type="button" className="planes-boton" onClick={onCerrar} autoFocus>
                Listo
              </button>
            </div>
          </>
        )}

        {estado === 'error' && (
          <>
            <div className="descarga-resultado">
              <span className="descarga-icono descarga-icono-error" aria-hidden="true">!</span>
              <p className="descarga-texto">
                <strong>No se pudo descargar</strong>
                {error}
              </p>
            </div>
            <div className="descarga-botones">
              <button type="button" className="planes-boton-secundario" onClick={onCerrar}>
                Cerrar
              </button>
              <button type="button" className="planes-boton" onClick={() => setIntento((n) => n + 1)}>
                Reintentar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default DescargaRespaldo