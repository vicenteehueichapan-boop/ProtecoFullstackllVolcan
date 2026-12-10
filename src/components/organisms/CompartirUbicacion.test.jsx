import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CompartirUbicacion from './CompartirUbicacion'
import * as api from '../../services/eftApiService'

vi.mock('../../services/eftApiService')
vi.mock('./MapaGasVolcan', () => ({ default: ({ alElegir }) => <button type="button" onClick={() => alElegir({ lat: -36.61, lng: -72.09 })}>Tocar mapa</button> }))
const pedido = { id: 'p1', numero: 7, destinoLat: -36.6, destinoLng: -72.1 }

describe('CompartirUbicacion', () => {
  afterEach(() => { vi.clearAllMocks(); delete navigator.geolocation })
  it('envía la posición del GPS del teléfono', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (ok) => ok({ coords: { latitude: -36.612345678, longitude: -72.098765432 } }) } })
    api.informarUbicacion.mockResolvedValue({})
    render(<CompartirUbicacion pedido={pedido} />)
    await userEvent.click(screen.getByRole('button', { name: 'Compartir mi ubicación' }))
    expect(api.informarUbicacion).toHaveBeenCalledWith('p1', { lat: -36.612346, lng: -72.098765 })
    expect(await screen.findByText(/Ubicación enviada/)).toBeInTheDocument()
  })
  it('si el GPS falla, permite marcar la posición en el mapa', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (_ok, error) => error() } })
    api.informarUbicacion.mockResolvedValue({})
    render(<CompartirUbicacion pedido={pedido} />)
    await userEvent.click(screen.getByRole('button', { name: 'Compartir mi ubicación' }))
    expect(screen.getByText(/Toca tu posición en el mapa/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tocar mapa' }))
    expect(api.informarUbicacion).toHaveBeenCalledWith('p1', { lat: -36.61, lng: -72.09 })
  })
  it('muestra el rechazo del servidor (por ejemplo, 409 si ya no va en camino)', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (ok) => ok({ coords: { latitude: -36.61, longitude: -72.09 } }) } })
    api.informarUbicacion.mockRejectedValue(new Error('La ubicación se informa solo mientras el pedido va en camino.'))
    render(<CompartirUbicacion pedido={pedido} />)
    await userEvent.click(screen.getByRole('button', { name: 'Compartir mi ubicación' }))
    expect(await screen.findByText(/solo mientras el pedido va en camino/)).toBeInTheDocument()
  })
})
