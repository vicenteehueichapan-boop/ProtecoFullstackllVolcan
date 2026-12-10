import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ReportesDistribucion from './ReportesDistribucion'
import * as api from '../services/eftApiService'

vi.mock('../services/eftApiService')
const reporte = {
  periodo: { desde: '2026-12-10', hasta: '2026-12-10' },
  pedidosPorEstado: [{ estado: 'entregado', cantidad: 3, monto: 39000 }, { estado: 'pendiente', cantidad: 1, monto: 6500 }],
  entregasPorRepartidor: [{ repartidor: 'Repartidor Uno', entregas: 3, cobrado: 39000 }],
  unidadesPorProducto: [{ codigo: 'CL002', nombre: 'Cilindro GLP 11 kg', unidades: 3, monto: 39000 }],
  cobros: { entregas: 3, total: 39000 }, criticos: [{ codigo: 'CL003', nombre: 'Cilindro GLP 15 kg', categoria: 'Cilindros de Gas', stock: 2 }],
}

describe('ReportesDistribucion', () => {
  it('muestra indicadores, tablas y críticos calculados por la API', async () => {
    api.reporteDistribucion.mockResolvedValue(reporte)
    render(<ReportesDistribucion />)
    expect(await screen.findByText('Repartidor Uno')).toBeInTheDocument()
    expect(screen.getByText('Cilindro GLP 15 kg')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getAllByText(/39\.000/).length).toBeGreaterThan(0)
  })
  it('no consulta un período inválido', async () => {
    api.reporteDistribucion.mockResolvedValue(reporte)
    render(<ReportesDistribucion />)
    await screen.findByText('Repartidor Uno')
    const desde = screen.getByLabelText('Desde')
    await userEvent.clear(desde)
    await userEvent.type(desde, '2026-12-31')
    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))
    expect(screen.getByText(/posterior/)).toBeInTheDocument()
    expect(api.reporteDistribucion).toHaveBeenCalledTimes(1)
  })
})
