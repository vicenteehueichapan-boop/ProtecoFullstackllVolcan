import { describe, expect, it } from 'vitest'
import { centroDe, colorPorEstado, dentroDeCobertura, haceCuanto, marcadoresDePedidos, puntoDeEntrega, UBICACION_NEGOCIO } from './mapa'

const zonas = [{ id: 'centro', lat: -36.6066, lng: -72.1034 }, { id: 'sur', lat: -36.742, lng: -72.301 }]

describe('reglas del mapa', () => {
  it('acepta puntos de Ñuble y rechaza los de fuera o inválidos', () => {
    expect(dentroDeCobertura({ lat: -36.6, lng: -72.1 })).toBe(true)
    expect(dentroDeCobertura({ lat: -33.45, lng: -70.66 })).toBe(false)
    expect(dentroDeCobertura({ lat: Number.NaN, lng: -72 })).toBe(false)
    expect(dentroDeCobertura(null)).toBe(false)
  })
  it('asigna un color por estado y uno neutro si el estado es desconocido', () => {
    expect(colorPorEstado('en_camino')).toBe('#b5401a')
    expect(colorPorEstado('otro')).toBe('#5b6b69')
  })
  it('usa el punto elegido por el cliente o, si falta, el centro de su zona', () => {
    expect(puntoDeEntrega({ destinoLat: -36.61, destinoLng: -72.09 }, zonas)).toEqual({ lat: -36.61, lng: -72.09 })
    expect(puntoDeEntrega({ zonaId: 'sur' }, zonas)).toEqual({ lat: -36.742, lng: -72.301 })
    expect(puntoDeEntrega({ zona: { id: 'centro' } }, zonas)).toEqual({ lat: -36.6066, lng: -72.1034 })
    expect(puntoDeEntrega({ zonaId: 'inexistente' }, zonas)).toBeNull()
  })
  it('crea un marcador por pedido ubicable con su estado', () => {
    const marcadores = marcadoresDePedidos([
      { id: 'a', numero: 1, estado: 'pendiente', zonaId: 'centro' },
      { id: 'b', numero: 2, estado: 'en_camino', destinoLat: -36.6, destinoLng: -72.1 },
      { id: 'c', numero: 3, estado: 'asignado', zonaId: 'nada' },
    ], zonas)
    expect(marcadores.map((m) => m.id)).toEqual(['a', 'b'])
    expect(marcadores[1].etiqueta).toBe('Pedido 2 · en camino')
  })
  it('centra el mapa en el promedio de los puntos o en el local', () => {
    const centro = centroDe([{ lat: -36.6, lng: -72.1 }, { lat: -36.7, lng: -72.2 }, { lat: -33.4, lng: -70.6 }])
    expect(centro.lat).toBeCloseTo(-36.65)
    expect(centro.lng).toBeCloseTo(-72.15)
    expect(centroDe([])).toEqual({ lat: UBICACION_NEGOCIO.lat, lng: UBICACION_NEGOCIO.lng })
  })
  it('expresa la antigüedad de la última ubicación', () => {
    const ahora = Date.parse('2026-12-10T12:00:00Z')
    expect(haceCuanto('2026-12-10T11:59:40Z', ahora)).toBe('hace menos de un minuto')
    expect(haceCuanto('2026-12-10T11:50:00Z', ahora)).toBe('hace 10 min')
    expect(haceCuanto('2026-12-10T09:00:00Z', ahora)).toBe('hace 3 h')
    expect(haceCuanto(null)).toBe('')
  })
})
