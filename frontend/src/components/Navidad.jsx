import { useMemo } from 'react'
import './Navidad.css'

// La decoracion se prende sola del 1 de diciembre al 6 de enero (Reyes).
// Para verla fuera de fecha: ingreso.html?navidad=1  /  para apagarla: ?navidad=0
export function esTemporadaNavidad(fecha = new Date()) {
  const forzado = new URLSearchParams(window.location.search).get('navidad')
  if (forzado === '1') return true
  if (forzado === '0') return false

  const mes = fecha.getMonth()
  const dia = fecha.getDate()
  return mes === 11 || (mes === 0 && dia <= 6)
}

const COLORES_LUCES = ['#e24b4a', '#f2b632', '#3d8bdf', '#4caf50', '#d4537e']
const CANTIDAD_LUCES = 22

// Guirnalda de luces que cuelga arriba de la pantalla, debajo de la fecha y la hora
export function LucesNavidad() {
  const ancho = 100 / CANTIDAD_LUCES

  let cable = 'M 0 0'
  for (let i = 0; i < CANTIDAD_LUCES; i++) {
    const inicio = i * ancho
    cable += ` Q ${inicio + ancho / 2} 36 ${inicio + ancho} 0`
  }

  return (
    <div className="navidad-luces" aria-hidden="true">
      <svg className="navidad-luces-cable" viewBox="0 0 100 40" preserveAspectRatio="none">
        <path d={cable} vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: CANTIDAD_LUCES }, (_, i) => (
        <span
          key={i}
          className="navidad-lamparita"
          style={{
            left: `${(i + 0.5) * ancho}%`,
            '--color-luz': COLORES_LUCES[i % COLORES_LUCES.length],
            animationDelay: `${((i * 0.37) % 1.8).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  )
}

// Copos de nieve cayendo de fondo (detras del logo y del cuadro del DNI)
export function NieveNavidad({ cantidad = 45 }) {
  const copos = useMemo(
    () =>
      Array.from({ length: cantidad }, () => ({
        izquierda: Math.random() * 100,
        tamano: 4 + Math.random() * 7,
        duracion: 8 + Math.random() * 9,
        retraso: Math.random() * 15,
        deriva: -30 + Math.random() * 60,
      })),
    [cantidad]
  )

  return (
    <div className="navidad-nieve" aria-hidden="true">
      {copos.map((copo, i) => (
        <span
          key={i}
          className="navidad-copo"
          style={{
            left: `${copo.izquierda}%`,
            width: `${copo.tamano}px`,
            height: `${copo.tamano}px`,
            animationDuration: `${copo.duracion}s`,
            animationDelay: `-${copo.retraso}s`,
            '--deriva': `${copo.deriva}px`,
          }}
        />
      ))}
    </div>
  )
}

// Barra de cuenta regresiva a rayas con Papa Noel y su trineo en la punta.
// Arranca al montarse la tarjeta, igual que la cuenta de SEGUNDOS_CIERRE.
export function BarraPapaNoel({ segundos }) {
  return (
    <div className="navidad-pista" style={{ '--duracion-cuenta': `${segundos}s` }} aria-hidden="true">
      <div className="navidad-barra" />
      <div className="navidad-trineo">
        <TrineoPapaNoel />
      </div>
    </div>
  )
}

function TrineoPapaNoel() {
  return (
    <svg viewBox="0 0 220 80" width="190" height="69">
      {/* Reno (va adelante, hacia la izquierda) */}
      <g className="navidad-reno">
        <path d="M30 22 l-6 -12 M27 16 l-8 -2 M34 21 l2 -13 M35 15 l7 -4" stroke="#6b4320" strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx="62" cy="44" rx="24" ry="12" fill="#9a6532" />
        <path d="M44 40 q-8 -10 -10 -16" stroke="#9a6532" strokeWidth="9" strokeLinecap="round" fill="none" />
        <ellipse cx="30" cy="24" rx="10" ry="8" fill="#9a6532" />
        <circle cx="21" cy="26" r="4" fill="#e03b3b" />
        <circle cx="30" cy="21" r="1.8" fill="#2a1a0c" />
        <path d="M46 54 l-4 16 M54 55 l-1 16 M72 55 l2 16 M80 53 l5 15" stroke="#6b4320" strokeWidth="4" strokeLinecap="round" />
        <path d="M84 40 q4 -4 8 0" stroke="#f3e7d3" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>

      {/* Riendas */}
      <path d="M78 42 Q100 46 120 38" stroke="#c9a227" strokeWidth="2" fill="none" />

      {/* Papa Noel */}
      <circle cx="152" cy="22" r="11" fill="#f5c9a8" />
      <path d="M140 24 q12 16 24 0 q-2 12 -12 13 q-10 -1 -12 -13 z" fill="#ffffff" />
      <path d="M141 18 q8 -20 26 -6 l-3 6 z" fill="#d42f2f" />
      <rect x="139" y="15" width="28" height="6" rx="3" fill="#ffffff" />
      <circle cx="170" cy="9" r="4" fill="#ffffff" />
      <circle cx="148" cy="22" r="1.6" fill="#2a1a0c" />
      <path d="M140 34 h26 v14 h-26 z" fill="#d42f2f" />

      {/* Bolsa de regalos */}
      <path d="M172 26 q14 -6 22 6 q4 14 -4 20 h-18 z" fill="#8a5a2b" />
      <rect x="176" y="22" width="9" height="9" fill="#3d8bdf" />
      <rect x="185" y="20" width="8" height="10" fill="#f2b632" />

      {/* Trineo */}
      <path d="M118 40 h74 q8 0 8 10 v6 h-82 q-6 0 -6 -6 z" fill="#c62828" />
      <path d="M118 46 h82" stroke="#f2b632" strokeWidth="2.5" />
      <path d="M112 68 h86 q12 0 14 -10" stroke="#c9a227" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M130 56 v12 M186 56 v12" stroke="#c9a227" strokeWidth="3" />
    </svg>
  )
}
