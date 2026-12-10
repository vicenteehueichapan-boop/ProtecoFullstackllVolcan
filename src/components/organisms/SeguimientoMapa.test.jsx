import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SeguimientoMapa from './SeguimientoMapa'
import * as api from '../../services/eftApiService'

vi.mock('../../services/eftApiService')
// Leaflet necesita un navegador real: en la prueba el mapa se reemplaza por su lista de marcadores.
vi.mock('./MapaGasVolcan', () => ({ default: ({ marcadores }) => <ul>{marcadores.map((m) => <li key={m.id}>{m.etiqueta}</li>)}</ul> }))

describe('SeguimientoMapa', () => {
  afterEach(() => vi.useRealTimers())
  it('muestra el punto de entrega y la ubicación del repartidor en camino', async () => {
    api.obtenerSeguimiento.mockResolvedValue({ estado: 'en_camino', destino: { lat: -36.6, lng: -72.1, direccion: 'Calle 1' },
      ubicacionRepartidor: { lat: -36.61, lng: -72.09, actualizadaEn: new Date().toISOString() } })
    render(<SeguimientoMapa pedidoId="p1" />)
    expect(await screen.findByText('Entrega: Calle 1')).toBeInTheDocument()
    expect(screen.getByText(/Repartidor \(hace menos de un minuto\)/)).toBeInTheDocument()
    expect(screen.getByText(/se actualiza cada 15 segundos/)).toBeInTheDocument()
  })
  it('sin reparto en curso no muestra la ubicación del repartidor', async () => {
    api.obtenerSeguimiento.mockResolvedValue({ estado: 'entregado', destino: { lat: -36.6, lng: -72.1, direccion: 'Calle 1' }, ubicacionRepartidor: null })
    render(<SeguimientoMapa pedidoId="p1" />)
    expect(await screen.findByText(/solo mientras el pedido va en camino/)).toBeInTheDocument()
    expect(screen.queryByText(/Repartidor \(/)).not.toBeInTheDocument()
  })
  it('informa el error si la API no responde', async () => {
    api.obtenerSeguimiento.mockRejectedValue(new Error('No fue posible contactar la API. Revisa la conexión.'))
    render(<SeguimientoMapa pedidoId="p1" />)
    expect(await screen.findByText(/No fue posible contactar la API/)).toBeInTheDocument()
  })
})
