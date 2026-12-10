// Fecha y hora en formato chileno; vacío si no hay fecha.
export function formatearFecha(valor) {
  if (!valor) return ''
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Santiago' }).format(new Date(valor))
}

// Fecha de hoy (AAAA-MM-DD) en hora de Chile, para los filtros de reportes.
export function hoyEnChile(ahora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(ahora)
}
