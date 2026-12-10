import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MiPerfil from './MiPerfil'
import * as api from '../services/eftApiService'

vi.mock('../services/eftApiService')
const refrescarSesion = vi.fn(() => Promise.resolve())
let cliente
vi.mock('../hooks/useSesionCliente', () => ({ useSesionCliente: () => ({ cliente, refrescarSesion }) }))
vi.mock('../hooks/useSesionPersonal', () => ({ useSesionPersonal: () => ({ personal: null }) }))
vi.mock('../hooks/useProductos', () => ({ useProductos: () => ({ zonas: [{ id: 'centro', nombre: 'Zona Centro' }, { id: 'sur', nombre: 'Zona Sur' }] }) }))

describe('MiPerfil', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    cliente = { nombre: 'Ana', apellidos: 'Pruebas', correo: 'ana@ejemplo.cl', rol: 'cliente', tipoCliente: 'residencial', direccion: 'Calle 1', zonaId: 'centro' }
  })
  it('pide iniciar sesión si no hay cuenta', () => {
    cliente = null
    render(<MiPerfil />)
    expect(screen.getByText(/Inicia sesión/)).toBeInTheDocument()
  })
  it('muestra correo y rol como datos no editables', () => {
    render(<MiPerfil />)
    expect(screen.getByText('ana@ejemplo.cl')).toBeInTheDocument()
    expect(screen.getByText('Cliente')).toBeInTheDocument()
  })
  it('valida el nombre y no llama a la API', async () => {
    render(<MiPerfil />)
    await userEvent.clear(screen.getByLabelText('Nombre'))
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(screen.getByText(/Ingresa tu nombre/)).toBeInTheDocument()
    expect(api.actualizarPerfil).not.toHaveBeenCalled()
  })
  it('guarda la dirección y la zona y refresca la sesión', async () => {
    api.actualizarPerfil.mockResolvedValue({})
    render(<MiPerfil />)
    await userEvent.clear(screen.getByLabelText('Dirección de entrega'))
    await userEvent.type(screen.getByLabelText('Dirección de entrega'), 'Calle Nueva 456')
    await userEvent.selectOptions(screen.getByLabelText('Zona de despacho'), 'sur')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(api.actualizarPerfil).toHaveBeenCalledWith(expect.objectContaining({ direccion: 'Calle Nueva 456', zonaId: 'sur' }))
    expect(await screen.findByText('Perfil actualizado.')).toBeInTheDocument()
    expect(refrescarSesion).toHaveBeenCalled()
  })
  it('muestra los errores por campo que devuelve el servidor', async () => {
    api.actualizarPerfil.mockRejectedValue(Object.assign(new Error('Revisa los datos enviados.'), { detalles: { zonaId: 'La zona de despacho no existe.' } }))
    render(<MiPerfil />)
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText('La zona de despacho no existe.')).toBeInTheDocument()
  })
})
