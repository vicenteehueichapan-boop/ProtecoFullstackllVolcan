import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdministrarCategorias from './AdministrarCategorias'
import * as api from '../services/eftApiService'

vi.mock('../services/eftApiService')
const recargarProductos = vi.fn(() => Promise.resolve())
vi.mock('../hooks/useProductos', () => ({ useProductos: () => ({ recargarProductos }) }))

describe('AdministrarCategorias', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.listarCategoriasConConteo.mockResolvedValue([{ id: 1, nombre: 'Cilindros de Gas', productos: 4 }])
  })
  it('lista las categorías con su cantidad de productos', async () => {
    render(<AdministrarCategorias />)
    expect(await screen.findByText('Cilindros de Gas')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
  })
  it('valida en el cliente antes de llamar a la API', async () => {
    render(<AdministrarCategorias />)
    await screen.findByText('Cilindros de Gas')
    await userEvent.type(screen.getByLabelText('Nueva categoría'), 'ab')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }))
    expect(screen.getByText(/al menos 3 caracteres/)).toBeInTheDocument()
    expect(api.crearCategoria).not.toHaveBeenCalled()
  })
  it('crea la categoría, recarga la lista y el catálogo', async () => {
    api.crearCategoria.mockResolvedValue({ id: 2, nombre: 'Repuestos' })
    render(<AdministrarCategorias />)
    await screen.findByText('Cilindros de Gas')
    await userEvent.type(screen.getByLabelText('Nueva categoría'), 'Repuestos')
    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }))
    expect(api.crearCategoria).toHaveBeenCalledWith('Repuestos')
    expect(await screen.findByText('Categoría creada.')).toBeInTheDocument()
    await waitFor(() => expect(api.listarCategoriasConConteo).toHaveBeenCalledTimes(2))
    expect(recargarProductos).toHaveBeenCalled()
  })
  it('muestra el conflicto 409 al eliminar una categoría con productos', async () => {
    api.eliminarCategoria.mockRejectedValue(new Error('La categoría tiene productos y no se puede eliminar.'))
    render(<AdministrarCategorias />)
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Cilindros de Gas' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar eliminación' }))
    expect(await screen.findByText(/tiene productos/)).toBeInTheDocument()
  })
})
