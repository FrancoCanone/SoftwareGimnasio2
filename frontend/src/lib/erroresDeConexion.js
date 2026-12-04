// Cuando el navegador no puede hablar con el programa (por ejemplo si se esta cerrando o reiniciando),
// fetch tira un error en ingles: "Failed to fetch". Aca lo cambiamos por un mensaje en español
// para todas las pantallas a la vez.
const fetchOriginal = window.fetch.bind(window)

window.fetch = async (...argumentos) => {
  try {
    return await fetchOriginal(...argumentos)
  } catch (err) {
    // Si lo cancelamos nosotros (boton Cancelar), lo dejamos pasar tal cual
    if (err?.name === 'AbortError') throw err
    throw new Error('No se pudo conectar con el programa. Fijate que esté abierto y probá de nuevo.')
  }
}