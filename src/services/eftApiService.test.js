import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'
import * as servicio from './eftApiService'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

describe('servicios Axios de los módulos finales', () => {
  beforeEach(() => vi.clearAllMocks())
  it('envía las rutas y cuerpos del contrato de categorías', async () => {
    api.post.mockResolvedValue({ data: { id: 1, nombre: 'Repuestos' } })
    await servicio.crearCategoria('  Repuestos ')
    expect(api.post).toHaveBeenCalledWith('/categorias', { nombre: 'Repuestos' })
    api.put.mockResolvedValue({ data: {} })
    await servicio.renombrarCategoria(3, 'Kits')
    expect(api.put).toHaveBeenCalledWith('/categorias/3', { nombre: 'Kits' })
    await servicio.eliminarCategoria(3)
    expect(api.delete).toHaveBeenCalledWith('/categorias/3')
  })
  it('consulta críticos y reportes solo con los parámetros indicados', async () => {
    api.get.mockResolvedValue({ data: [] })
    await servicio.listarCriticos(5)
    expect(api.get).toHaveBeenCalledWith('/productos/criticos', { params: { umbral: 5 }, signal: undefined })
    await servicio.reporteDistribucion({ desde: '2026-12-01', hasta: '' })
    expect(api.get).toHaveBeenLastCalledWith('/reportes/distribucion', { params: { desde: '2026-12-01' }, signal: undefined })
    await servicio.registroCobros()
    expect(api.get).toHaveBeenLastCalledWith('/reportes/cobros', { params: {}, signal: undefined })
  })
  it('el DTO del perfil no envía rol ni correo y limpia los textos', async () => {
    expect(servicio.perfilEntrada({ nombre: ' Ana ', apellidos: 'Pérez ', direccion: ' Calle 1 ', zonaId: '', rol: 'administracion' }))
      .toEqual({ nombre: 'Ana', apellidos: 'Pérez', direccion: 'Calle 1', zonaId: null })
    expect(servicio.perfilEntrada({ nombre: 'Ana', apellidos: 'Pérez' })).toEqual({ nombre: 'Ana', apellidos: 'Pérez' })
    api.patch.mockResolvedValue({ data: { nombre: 'Ana', estado: 'activo', perfil: { zonaId: null } } })
    const respuesta = await servicio.actualizarPerfil({ nombre: 'Ana', apellidos: 'Pérez' })
    expect(respuesta).toMatchObject({ nombre: 'Ana', activo: true, zonaId: null })
  })
  it('usa las rutas de historial, comprobante, seguimiento y ubicación', async () => {
    api.get.mockResolvedValueOnce({ data: { usuario: { id: 'u' }, pedidos: [{ id: 'p', nombre: 'A', apellidos: 'B', lineas: [] }] } })
    const historial = await servicio.historialDeUsuario('u')
    expect(api.get).toHaveBeenCalledWith('/usuarios/u/pedidos', { signal: undefined })
    expect(historial.pedidos[0].cliente.nombre).toBe('A')
    api.get.mockResolvedValue({ data: {} })
    await servicio.obtenerComprobante('p')
    expect(api.get).toHaveBeenLastCalledWith('/pedidos/p/comprobante', { signal: undefined })
    await servicio.obtenerSeguimiento('p')
    expect(api.get).toHaveBeenLastCalledWith('/pedidos/p/seguimiento', { signal: undefined })
    api.put.mockResolvedValue({ data: {} })
    await servicio.informarUbicacion('p', { lat: -36.6, lng: -72.1, extra: 1 })
    expect(api.put).toHaveBeenCalledWith('/pedidos/p/ubicacion', { lat: -36.6, lng: -72.1 })
  })
})
