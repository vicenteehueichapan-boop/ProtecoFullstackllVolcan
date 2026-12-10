// Reglas puras del mapa (sin Leaflet): se prueban con Vitest sin navegador.

// Local de la distribuidora en Chillán (punto de referencia, no una persona).
export const UBICACION_NEGOCIO = { lat: -36.6066, lng: -72.1034, nombre: 'Gas El Volcán · Chillán' }

// Cobertura del despacho: región de Ñuble. Coincide con la validación del backend.
export const COBERTURA = { latMin: -37.6, latMax: -36.0, lngMin: -72.9, lngMax: -71.0 }

export function dentroDeCobertura(punto) {
  if (!punto || !Number.isFinite(punto.lat) || !Number.isFinite(punto.lng)) return false
  return punto.lat >= COBERTURA.latMin && punto.lat <= COBERTURA.latMax && punto.lng >= COBERTURA.lngMin && punto.lng <= COBERTURA.lngMax
}

const COLORES = { pendiente: '#b7791f', asignado: '#1f6f78', en_camino: '#b5401a', entregado: '#2e7d4f' }
export function colorPorEstado(estado) { return COLORES[estado] ?? '#5b6b69' }

// Punto de entrega de un pedido: el elegido por el cliente o el centro de su zona.
export function puntoDeEntrega(pedido, zonas = []) {
  if (Number.isFinite(pedido?.destinoLat) && Number.isFinite(pedido?.destinoLng)) return { lat: pedido.destinoLat, lng: pedido.destinoLng }
  const zona = zonas.find((item) => item.id === (pedido?.zonaId ?? pedido?.zona?.id))
  return zona && Number.isFinite(zona.lat) ? { lat: zona.lat, lng: zona.lng } : null
}

// Marcadores para la operadora: un punto por pedido con su color de estado.
export function marcadoresDePedidos(pedidos, zonas = []) {
  return pedidos.flatMap((pedido) => {
    const punto = puntoDeEntrega(pedido, zonas)
    return punto ? [{ id: pedido.id, ...punto, color: colorPorEstado(pedido.estado), etiqueta: `Pedido ${pedido.numero ?? ''} · ${pedido.estado.replace('_', ' ')}` }] : []
  })
}

// Centro que encuadra varios puntos (promedio); sin puntos, el local.
export function centroDe(puntos) {
  const validos = puntos.filter(dentroDeCobertura)
  if (!validos.length) return { lat: UBICACION_NEGOCIO.lat, lng: UBICACION_NEGOCIO.lng }
  const suma = validos.reduce((acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }), { lat: 0, lng: 0 })
  return { lat: suma.lat / validos.length, lng: suma.lng / validos.length }
}

// Antigüedad legible de la última ubicación del repartidor.
export function haceCuanto(fechaIso, ahora = Date.now()) {
  if (!fechaIso) return ''
  const segundos = Math.max(0, Math.round((ahora - new Date(fechaIso).getTime()) / 1000))
  if (segundos < 60) return 'hace menos de un minuto'
  const minutos = Math.round(segundos / 60)
  return minutos < 60 ? `hace ${minutos} min` : `hace ${Math.round(minutos / 60)} h`
}
