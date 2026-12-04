// Funciones de fechas que usan varias pantallas. Las fechas vienen del programa como texto aaaa-mm-dd.

// Fecha de hoy en formato aaaa-mm-dd, con la hora de esta PC (Argentina).
// No usar toISOString(): esa da la fecha en hora de Londres y despues de las 21 hs ya es "mañana".
export function fechaHoyIso() {
  const hoy = new Date()
  const año = hoy.getFullYear()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  const dia = String(hoy.getDate()).padStart(2, '0')
  return `${año}-${mes}-${dia}`
}

// aaaa-mm-dd -> dd/mm/aaaa
export function formatearFecha(fechaIso) {
  if (!fechaIso) return '-'
  const [año, mes, dia] = fechaIso.split('-')
  return `${dia}/${mes}/${año}`
}

// Edad en años cumplidos a partir de la fecha de nacimiento (aaaa-mm-dd)
export function calcularEdad(fechaNacimientoIso) {
  if (!fechaNacimientoIso) return '-'
  const [año, mes, dia] = fechaNacimientoIso.split('-').map(Number)
  const nacimiento = new Date(año, mes - 1, dia)
  const hoy = new Date()
  let edad = hoy.getFullYear() - nacimiento.getFullYear()

  const noCumplioAunEsteAño =
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate())

  if (noCumplioAunEsteAño) edad--
  return edad
}
