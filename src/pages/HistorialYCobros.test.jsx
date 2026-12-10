import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import HistorialUsuario from './HistorialUsuario'
import RegistroCobros from './RegistroCobros'
import ProductosCriticos from './ProductosCriticos'
import * as api from '../services/eftApiService'

vi.mock('../services/eftApiService')

describe('HistorialUsuario, RegistroCobros y ProductosCriticos', () => {
  it('muestra el historial del cliente con acceso al comprobante', async () => {
    api.historialDeUsuario.mockResolvedValue({ usuario: { nombre: 'Ana', apellidos: 'Pruebas', correo: 'ana@ejemplo.cl', rol: 'cliente' },
      pedidos: [{ id: 'p1', numero: 5, fechaCreacion: '2026-12-10T15:00:00Z', estado: 'entregado', zona: { nombre: 'Zona Centro' }, total: 6500 }] })
    render(<MemoryRouter initialEntries={['/administracion/usuarios/u1/historial']}><Routes><Route path="/administracion/usuarios/:id/historial" element={<HistorialUsuario />} /></Routes></MemoryRouter>)
    expect(await screen.findByText('Historial de Ana Pruebas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver' })).toHaveAttribute('href', '/comprobante/p1')
  })
  it('indica cuando un usuario no tiene pedidos', async () => {
    api.historialDeUsuario.mockResolvedValue({ usuario: { nombre: 'Rep', apellidos: 'Uno', correo: 'r@ejemplo.cl', rol: 'repartidor' }, pedidos: [] })
    render(<MemoryRouter><HistorialUsuario /></MemoryRouter>)
    expect(await screen.findByText(/no tiene pedidos/)).toBeInTheDocument()
  })
  it('suma los cobros del período', async () => {
    api.registroCobros.mockResolvedValue({ total: 13000, cobros: [
      { id: 'a', numero: 1, cobradoEn: '2026-12-10T15:00:00Z', cliente: 'Ana Pruebas', zona: 'Zona Centro', repartidor: 'Rep Uno', monto: 6500 },
      { id: 'b', numero: 2, cobradoEn: '2026-12-10T16:00:00Z', cliente: 'Ana Pruebas', zona: 'Zona Sur', repartidor: 'Rep Uno', monto: 6500 }] })
    render(<MemoryRouter><RegistroCobros /></MemoryRouter>)
    expect(await screen.findByText(/en 2 entregas/)).toBeInTheDocument()
    expect(screen.getAllByText('Ana Pruebas')).toHaveLength(2)
  })
  it('lista los ítems críticos o informa que el stock está al día', async () => {
    api.listarCriticos.mockResolvedValueOnce([{ codigo: 'CL003', nombre: 'Cilindro GLP 15 kg', categoria: 'Cilindros de Gas', stock: 0 }])
    const { unmount } = render(<ProductosCriticos />)
    expect(await screen.findByText('Cilindro GLP 15 kg')).toBeInTheDocument()
    expect(api.listarCriticos).toHaveBeenCalledWith(10, expect.any(AbortSignal))
    unmount()
    api.listarCriticos.mockResolvedValueOnce([])
    render(<ProductosCriticos />)
    expect(await screen.findByText(/stock está al día/)).toBeInTheDocument()
  })
})
