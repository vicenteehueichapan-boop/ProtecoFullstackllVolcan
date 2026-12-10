import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ComprobantePedido from './ComprobantePedido'
import * as api from '../services/eftApiService'

vi.mock('../services/eftApiService')
const comprobante = {
  folio: 'GV-000012', id: 'p1', numero: 12, fechaPedido: '2026-12-10T15:00:00Z', estado: 'entregado',
  cliente: { nombre: 'Ana Pruebas', tipoCliente: 'residencial' }, entrega: { direccion: 'Calle ficticia 123', zona: 'Zona Centro', tiempoEstimado: '1 a 3 horas' },
  lineas: [{ codigo: 'CL002', nombre: 'Cilindro GLP 11 kg', cantidad: 2, precioUnitario: 13000, subtotal: 26000 }], total: 26000,
  repartidor: 'Repartidor Uno', pago: { medio: 'Efectivo al entregar', cobradoEn: '2026-12-10T16:00:00Z' },
}
const mostrar = () => render(<MemoryRouter initialEntries={['/comprobante/p1']}><Routes><Route path="/comprobante/:id" element={<ComprobantePedido />} /></Routes></MemoryRouter>)

describe('ComprobantePedido', () => {
  it('muestra folio, líneas, total y pago del pedido consultado', async () => {
    api.obtenerComprobante.mockResolvedValue(comprobante)
    mostrar()
    expect(await screen.findByText('GV-000012')).toBeInTheDocument()
    expect(api.obtenerComprobante).toHaveBeenCalledWith('p1', expect.any(AbortSignal))
    expect(screen.getByText('Cilindro GLP 11 kg')).toBeInTheDocument()
    expect(screen.getAllByText(/26\.000/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Efectivo al entregar/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Imprimir o guardar PDF' })).toBeInTheDocument()
  })
  it('informa el rechazo de la API (por ejemplo, un pedido ajeno)', async () => {
    api.obtenerComprobante.mockRejectedValue(new Error('No tienes permiso para acceder a ese pedido.'))
    mostrar()
    expect(await screen.findByText(/No tienes permiso/)).toBeInTheDocument()
  })
})
